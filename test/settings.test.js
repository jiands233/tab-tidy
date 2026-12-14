import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_DEDUPLICATE_TABS,
  DEFAULT_GROUPING_DETAIL,
  DEFAULT_GROUPING_LANGUAGE,
  DEFAULT_GROUPING_STYLE,
  normalizeDeduplicateTabs,
  normalizeGroupingSettings,
} from '../src/settings.js';

test('uses detailed automatic naming for existing users without preferences', () => {
  assert.deepEqual(normalizeGroupingSettings(), {
    groupingLanguage: DEFAULT_GROUPING_LANGUAGE,
    groupingDetail: DEFAULT_GROUPING_DETAIL,
    groupingStyle: DEFAULT_GROUPING_STYLE,
    groupingPalette: 'minimal',
    groupingColor: 'blue',
  });
});

test('rejects unknown preference values instead of sending them to the model', () => {
  assert.deepEqual(normalizeGroupingSettings({ groupingLanguage: 'pirate', groupingDetail: 'random' }), {
    groupingLanguage: 'auto',
    groupingDetail: 'detailed',
    groupingStyle: 'icon',
    groupingPalette: 'minimal',
    groupingColor: 'blue',
  });
});

test('preserves supported language, detail and naming style selections', () => {
  const selected = { groupingLanguage: 'zh-TW', groupingDetail: 'balanced', groupingStyle: 'icon', groupingPalette: 'single', groupingColor: 'purple' };
  assert.deepEqual(normalizeGroupingSettings(selected), selected);
});

test('normalizes deduplicateTabs with true as default and rejects non-boolean values', () => {
  assert.equal(DEFAULT_DEDUPLICATE_TABS, true);
  assert.equal(normalizeDeduplicateTabs(undefined), true);
  assert.equal(normalizeDeduplicateTabs(null), true);
  assert.equal(normalizeDeduplicateTabs('false'), true);
  assert.equal(normalizeDeduplicateTabs(false), false);
  assert.equal(normalizeDeduplicateTabs(true), true);
});
