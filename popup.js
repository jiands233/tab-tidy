import { buildOrganizePlan } from './src/core.js';
import { API_PROVIDERS } from './src/ai-config.js';

const $ = selector => document.querySelector(selector);
const setup = $('#setup');
const ready = $('#ready');
const feedback = $('#feedback');
const result = $('#result');
const organizeButton = $('#organize');
const keyForm = $('#keyForm');
const includeGrouped = $('#includeGrouped');
const deduplicateTabs = $('#deduplicateTabs');
// Errors the user can only fix in the settings page get a direct link there.
const SETTINGS_ERRORS = new Set(['AI_AUTH', 'API_PERMISSION', 'AI_REQUEST_FAILED']);
let status = null;
let pending = false;
let renderSequence = 0;
let resultSignature = '';
let deduplicateWriteSeq = 0;
let pendingDeduplicateWrites = 0;

async function request(message) {
  const response = await chrome.runtime.sendMessage(message);
  if (!response?.ok) {
    const error = new Error(response?.error || '操作失败，请重试。');
    error.code = response?.code;
    throw error;
  }
  return response.data;
}

const openSettings = () => chrome.runtime.openOptionsPage();

function setFeedback(message = '', tone = 'error', { settingsLink = false } = {}) {
  feedback.replaceChildren();
  feedback.hidden = !message;
  feedback.dataset.tone = tone;
  if (!message) return;
  feedback.append(message);
  if (settingsLink) {
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'link';
    link.textContent = '去设置';
    link.addEventListener('click', openSettings);
    feedback.append(link);
  }
}

function showError(error) {
  if (error.code === 'BUSY') return setFeedback('正在整理，请稍候。', 'neutral');
  setFeedback(error.message, 'error', { settingsLink: SETTINGS_ERRORS.has(error.code) });
}

function summary(lastResult) {
  const parts = [];
  if (lastResult.groupCount) parts.push(`${lastResult.groupCount} 组`);
  if (lastResult.groupedTabCount) parts.push(`${lastResult.groupedTabCount} 个标签`);
  if (lastResult.duplicateCount) parts.push(`关闭 ${lastResult.duplicateCount} 个重复`);
  return parts.length ? `已整理：${parts.join(' · ')}` : (lastResult.message || '最近一次整理');
}

function renderResult(lastResult, undoAvailable, disabled, undoExpiresAt) {
  const remaining = Math.max(1, Math.ceil((undoExpiresAt - Date.now()) / 60000));
  const signature = JSON.stringify([lastResult, undoAvailable, disabled, undoAvailable ? remaining : null]);
  if (signature === resultSignature) return;
  resultSignature = signature;
  result.replaceChildren();
  result.hidden = !lastResult;
  if (!lastResult) return;
  const text = document.createElement('p');
  text.textContent = summary(lastResult);
  result.append(text);
  if (undoAvailable) {
    const undo = document.createElement('button');
    undo.className = 'secondary';
    undo.type = 'button';
    undo.textContent = '撤销';
    undo.title = `${remaining} 分钟内可撤销`;
    undo.disabled = disabled;
    undo.addEventListener('click', undoLastOperation);
    result.append(undo);
  }
}

async function render() {
  const sequence = ++renderSequence;
  const writeSeq = deduplicateWriteSeq;
  const [nextStatus, tabs] = await Promise.all([
    request({ type: 'getStatus' }), chrome.tabs.query({ lastFocusedWindow: true }),
  ]);
  if (sequence !== renderSequence) return;
  status = nextStatus;
  if (pendingDeduplicateWrites === 0 && writeSeq === deduplicateWriteSeq) {
    deduplicateTabs.checked = status.deduplicateTabs ?? true;
  }
  const runtimeReady = status.runtimeVersion === chrome.runtime.getManifest().version;
  const busy = pending || status.isOrganizing;
  const provider = API_PROVIDERS.find(entry => entry.value === status.apiConfig?.provider) || API_PROVIDERS[0];
  const isConfigured = status.isConfigured ?? status.hasApiKey;
  const plan = buildOrganizePlan(tabs, { includeGrouped: includeGrouped.checked, deduplicateTabs: deduplicateTabs.checked });
  const count = plan.aiTabs.length + plan.duplicateTabIds.length;

  $('.panel').setAttribute('aria-busy', String(busy));
  $('#loading').hidden = true;
  setup.hidden = isConfigured;
  ready.hidden = !isConfigured;
  $('#service').hidden = !isConfigured;

  // Quick setup only makes sense when the provider has a default model (DeepSeek).
  const quickSetup = Boolean(status.apiConfig?.model || provider.model);
  keyForm.hidden = !quickSetup;
  $('#apiKeyLabel').textContent = `${provider.label} API Key`;
  $('#keyRejected').hidden = !status.keyRejected;
  keyForm.querySelector('button').disabled = busy || !runtimeReady;
  $('#configureApi').textContent = quickSetup ? '使用其他 AI 服务' : '配置 AI 服务';

  $('#tabCount').textContent = String(count);
  $('#scopeHint').textContent = count === 0
    ? (includeGrouped.checked ? '个可整理的网页' : '个未分组的网页')
    : '个标签可整理';
  includeGrouped.disabled = busy || !runtimeReady;
  deduplicateTabs.disabled = busy || !runtimeReady;
  organizeButton.disabled = busy || !runtimeReady || count === 0;
  organizeButton.textContent = status.isOrganizing || pending ? '整理中…' : '整理';

  $('#serviceName').textContent = provider.label;
  $('#serviceModel').textContent = status.apiConfig?.model || '';

  renderResult(status.lastResult, status.undoAvailable, busy || !runtimeReady, status.undoExpiresAt);
  if (!runtimeReady) setFeedback('扩展已更新，请在扩展管理页重新加载。');
}

async function run(message, onDone, onError = showError) {
  if (pending || status?.isOrganizing) return;
  pending = true;
  setFeedback();
  organizeButton.disabled = true;
  includeGrouped.disabled = true;
  deduplicateTabs.disabled = true;
  result.querySelector('button')?.setAttribute('disabled', '');
  if (message.type === 'organize') organizeButton.textContent = '整理中…';
  try {
    onDone(await request(message));
  } catch (error) {
    onError(error);
  } finally {
    pending = false;
    await render().catch(showError);
  }
}

function organize() {
  return run({ type: 'organize', includeGrouped: includeGrouped.checked, deduplicateTabs: deduplicateTabs.checked }, operation => {
    if (operation.groupCount === 0 && operation.duplicateCount === 0) setFeedback(operation.message, 'neutral');
    else if (operation.undoUnavailable) setFeedback(operation.message);
  }, error => {
    // The background marks the key as rejected; the popup switches to key entry, which explains it.
    if (error.code === 'AI_AUTH') setFeedback();
    else showError(error);
  });
}

function undoLastOperation() {
  return run({ type: 'undo' }, operation => {
    const detailed = [operation.restoredTabs, operation.reopenedTabs, operation.skippedTabs].every(Number.isInteger);
    setFeedback(detailed
      ? `已撤销：恢复 ${operation.restoredTabs} 个，重开 ${operation.reopenedTabs} 个，跳过 ${operation.skippedTabs} 个`
      : operation.message || '已撤销。', 'success');
  });
}

keyForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (pending) return;
  pending = true;
  setFeedback();
  keyForm.querySelector('button').disabled = true;
  try {
    await request({ type: 'saveApiKey', apiKey: $('#apiKey').value });
    $('#apiKey').value = '';
  } catch (error) { showError(error); }
  finally { pending = false; await render().catch(showError); }
});

organizeButton.addEventListener('click', organize);
includeGrouped.addEventListener('change', () => { setFeedback(); render().catch(showError); });
deduplicateTabs.addEventListener('change', async () => {
  setFeedback();
  const checked = deduplicateTabs.checked;
  const seq = ++deduplicateWriteSeq;
  pendingDeduplicateWrites += 1;
  try {
    await request({ type: 'setDeduplicateTabs', deduplicateTabs: checked });
  } catch (error) {
    if (seq === deduplicateWriteSeq) deduplicateTabs.checked = !checked;
    showError(error);
  } finally {
    pendingDeduplicateWrites -= 1;
    if (seq === deduplicateWriteSeq) render().catch(showError);
  }
});
for (const id of ['openSettings', 'configureApi', 'configureReady']) $(`#${id}`).addEventListener('click', openSettings);

// Tab events fire in bursts (e.g. while a page loads); coalesce them into one refresh.
let refreshTimer = 0;
const scheduleRender = () => {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => render().catch(() => {}), 150);
};
chrome.storage.onChanged.addListener((_changes, areaName) => {
  if (areaName === 'local' || areaName === 'session') scheduleRender();
});
for (const event of [chrome.tabs.onCreated, chrome.tabs.onRemoved, chrome.tabs.onUpdated, chrome.tabs.onActivated, chrome.tabs.onAttached, chrome.tabs.onDetached]) {
  event.addListener(scheduleRender);
}
setInterval(scheduleRender, 30000);
render().catch(error => { $('#loading').hidden = true; showError(error); });
