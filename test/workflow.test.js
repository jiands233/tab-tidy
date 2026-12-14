import test from 'node:test';
import assert from 'node:assert/strict';

import { runOrganizeWorkflow } from '../src/workflow.js';

const tabs = [
  { id: 1, index: 0, windowId: 5, url: 'https://example.com/a', title: 'A', active: true, pinned: false, groupId: -1 },
  { id: 2, index: 1, windowId: 5, url: 'https://example.com/b', title: 'B', active: false, pinned: false, groupId: -1 },
];

test('existing groups are excluded by default but can explicitly participate in regrouping', async () => {
  const initialTabs = tabs.map(tab => ({ ...tab, groupId: 100 }));
  let requests = 0;
  let applied = 0;
  const input = { apiKey: 'key', initialTabs, getLiveTabs: async () => initialTabs,
    requestGroups: async ({ tabs: candidates }) => {
      requests++;
      assert.deepEqual(candidates.map(tab => tab.tabId), [1, 2]);
      return { groups: [{ title: 'New topic', tabIds: [1, 2] }] };
    }, apply: async () => { applied++; return {}; } };
  await runOrganizeWorkflow(input);
  assert.equal(requests, 0);
  assert.equal(applied, 0);
  await runOrganizeWorkflow({ ...input, includeGrouped: true });
  assert.equal(requests, 1);
  assert.equal(applied, 1);
  await assert.rejects(runOrganizeWorkflow({ ...input, includeGrouped: true,
    getLiveTabs: async () => initialTabs.map(tab => ({ ...tab, groupId: 200 })),
  }), error => error.code === 'TAB_STATE_CHANGED');
  assert.equal(applied, 1);
});

test('does not call the browser executor when the AI request fails', async () => {
  let applied = false;

  await assert.rejects(
    runOrganizeWorkflow({
      apiKey: 'key',
      initialTabs: tabs,
      getLiveTabs: async () => tabs,
      requestGroups: async () => { throw new Error('network down'); },
      apply: async () => { applied = true; },
    }),
    /network down/,
  );

  assert.equal(applied, false);
});

test('does not call the browser executor when a candidate becomes pinned before apply', async () => {
  let applied = false;
  const changedTabs = [{ ...tabs[0], pinned: true }, tabs[1]];

  await assert.rejects(
    runOrganizeWorkflow({
      apiKey: 'key',
      initialTabs: tabs,
      getLiveTabs: async () => changedTabs,
      requestGroups: async () => ({ groups: [{ title: 'Work', tabIds: [1, 2] }] }),
      apply: async () => { applied = true; },
    }),
    (error) => error.code === 'TAB_STATE_CHANGED',
  );

  assert.equal(applied, false);
});

test('applies with live tabs when targets only move or the active tab changes', async () => {
  const changedTabsList = [
    [{ ...tabs[0], index: 1 }, { ...tabs[1], index: 0 }],
    [{ ...tabs[0], active: false }, { ...tabs[1], active: true }],
    [{ id: 9, index: 0, windowId: 5, url: 'https://example.com/new', active: true, pinned: false, groupId: -1 },
      { ...tabs[0], index: 1, active: false }, { ...tabs[1], index: 2 }],
  ];

  for (const changedTabs of changedTabsList) {
    let appliedTabs = null;
    await runOrganizeWorkflow({
      apiKey: 'key',
      initialTabs: tabs,
      getLiveTabs: async () => changedTabs,
      requestGroups: async () => ({ groups: [{ title: 'Work', tabIds: [1, 2] }] }),
      apply: async ({ tabs: liveTabs }) => { appliedTabs = liveTabs; return {}; },
    });
    assert.equal(appliedTabs, changedTabs);
  }
});

test('does not apply when a target changes its exact URL or window', async () => {
  const changedTabsList = [
    [{ ...tabs[0], url: 'https://example.com/a#changed' }, tabs[1]],
    [{ ...tabs[0], windowId: 6 }, tabs[1]],
  ];

  for (const changedTabs of changedTabsList) {
    let applied = false;
    await assert.rejects(
      runOrganizeWorkflow({
        apiKey: 'key',
        initialTabs: tabs,
        getLiveTabs: async () => changedTabs,
        requestGroups: async () => ({ groups: [{ title: 'Work', tabIds: [1, 2] }] }),
        apply: async () => { applied = true; },
      }),
      (error) => error.code === 'TAB_STATE_CHANGED',
    );
    assert.equal(applied, false);
  }
});

test('does not close a duplicate that the user switched to while waiting', async () => {
  const withDuplicate = [...tabs,
    { id: 3, index: 2, windowId: 5, url: 'https://example.com/a?utm_source=x', title: 'A', active: false, pinned: false, groupId: -1 }];
  let applied = false;
  await assert.rejects(
    runOrganizeWorkflow({
      apiKey: 'key',
      initialTabs: withDuplicate,
      getLiveTabs: async () => [{ ...withDuplicate[0], active: false }, withDuplicate[1], { ...withDuplicate[2], active: true }],
      requestGroups: async () => ({ groups: [{ title: 'Work', tabIds: [1, 2] }] }),
      apply: async () => { applied = true; },
    }),
    (error) => error.code === 'TAB_STATE_CHANGED',
  );
  assert.equal(applied, false);
});

test('keeps duplicate tabs for AI grouping and allows switching to them when deduplicateTabs is false', async () => {
  const withDuplicate = [...tabs,
    { id: 3, index: 2, windowId: 5, url: 'https://example.com/a?utm_source=x', title: 'A', active: false, pinned: false, groupId: -1 }];
  let requestedTabIds = null;
  let appliedPlan = null;
  await runOrganizeWorkflow({
    apiKey: 'key',
    initialTabs: withDuplicate,
    deduplicateTabs: false,
    getLiveTabs: async () => [{ ...withDuplicate[0], active: false }, withDuplicate[1], { ...withDuplicate[2], active: true }],
    requestGroups: async ({ tabs: candidates }) => {
      requestedTabIds = candidates.map(tab => tab.tabId);
      return { groups: [{ title: 'Work', tabIds: [1, 2, 3] }] };
    },
    apply: async ({ plan }) => { appliedPlan = plan; return {}; },
  });
  assert.deepEqual(requestedTabIds, [1, 2, 3]);
  assert.deepEqual(appliedPlan.duplicateTabIds, []);
});

test('does not apply when model output contains an unknown tab ID', async () => {
  let applied = false;
  await assert.rejects(
    runOrganizeWorkflow({
      apiKey: 'key',
      initialTabs: tabs,
      getLiveTabs: async () => tabs,
      requestGroups: async () => ({ groups: [{ title: 'Work', tabIds: [1, 99] }] }),
      apply: async () => { applied = true; },
    }),
    (error) => error.code === 'AI_INVALID_RESPONSE',
  );
  assert.equal(applied, false);
});
