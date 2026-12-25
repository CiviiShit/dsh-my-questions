import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'client.js'), 'utf8');
let definition;
vm.runInNewContext(source, {
  window: { __ModuleLoader__: { load(input) { definition = input; } } },
  console,
  setTimeout,
  clearTimeout,
  AbortController,
}, { filename: 'client.js' });

const react = { createElement() { return null; } };
const plugin = definition.factory((name) => {
  assert.equal(name, 'react');
  return react;
});
const api = plugin.__testing;
assert.ok(api, 'client exposes its pure bookmark/grouping logic for tests');
const plain = (value) => JSON.parse(JSON.stringify(value));

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    values,
  };
}

const questions = Array.from({ length: 9 }, (_, index) => ({
  id: `m${index + 1}`,
  seq: index + 1,
  text: `question ${index + 1}`,
}));

test('module registers under the package name and exported testing API is read-only', () => {
  assert.equal(definition.id, 'dsh-my-questions');
  assert.equal(Object.isFrozen(api), true);
});

test('a bookmarked root begins a group and all later questions become its follow-ups', () => {
  const grouped = api.groupQuestionsByRoot(questions, ['m6']);
  assert.equal(grouped.rootCount, 1);
  assert.equal(grouped.followupCount, 3);
  for (const entry of grouped.entries.slice(0, 5)) {
    assert.equal(entry.isRoot, false);
    assert.equal(entry.isFollowup, false);
    assert.equal(entry.rootId, null);
    assert.equal(entry.rootIndex, null);
  }
  assert.equal(grouped.entries[5].isRoot, true);
  assert.equal(grouped.entries[5].rootId, 'm6');
  assert.equal(grouped.entries[5].rootIndex, 5);
  for (const entry of grouped.entries.slice(6)) {
    assert.equal(entry.isRoot, false);
    assert.equal(entry.isFollowup, true);
    assert.equal(entry.rootId, 'm6');
    assert.equal(entry.rootIndex, 5);
  }
});

test('multiple roots split the conversation into chronological groups', () => {
  const grouped = api.groupQuestionsByRoot(questions.slice(0, 7), ['m1', 'm5']);
  assert.equal(grouped.rootCount, 2);
  assert.equal(grouped.followupCount, 5);
  assert.deepEqual(plain(grouped.entries.map((entry) => entry.isRoot)), [true, false, false, false, true, false, false]);
  assert.deepEqual(plain(grouped.entries.map((entry) => entry.rootId)), ['m1', 'm1', 'm1', 'm1', 'm5', 'm5', 'm5']);
  assert.deepEqual(plain(grouped.entries.map((entry) => entry.rootIndex)), [0, 0, 0, 0, 4, 4, 4]);
});

test('toggling a bookmark only adds or removes that question id', () => {
  const initial = api.toggleRootId([], 'm1');
  assert.deepEqual(plain(initial), ['m1']);
  const both = api.toggleRootId(initial, 'm5');
  assert.deepEqual(plain(both), ['m1', 'm5']);
  const removed = api.toggleRootId(both, 'm1');
  assert.deepEqual(plain(removed), ['m5']);
  assert.deepEqual(plain(initial), ['m1'], 'toggling returns a new array');
  assert.equal(api.toggleRootId(both, ''), both);
});

test('removing a middle root merges its children into the preceding group', () => {
  const remaining = api.toggleRootId(['m1', 'm4', 'm7'], 'm4');
  const grouped = api.groupQuestionsByRoot(questions, remaining);
  assert.deepEqual(plain(grouped.entries.map((entry) => entry.rootId)), ['m1', 'm1', 'm1', 'm1', 'm1', 'm1', 'm7', 'm7', 'm7']);
  assert.equal(grouped.rootCount, 2);
  assert.equal(grouped.followupCount, 7);
});

test('stale, duplicate and missing root ids are harmless', () => {
  const none = api.groupQuestionsByRoot(questions, []);
  assert.equal(none.rootCount, 0);
  assert.equal(none.followupCount, 0);
  assert.equal(none.entries.every((entry) => entry.rootId === null), true);
  const stale = api.groupQuestionsByRoot(questions.slice(0, 2), ['m99', 'm99', 42, null]);
  assert.equal(stale.rootCount, 0);
  assert.equal(stale.followupCount, 0);
  const duplicate = api.groupQuestionsByRoot(questions.slice(0, 3), ['m3', 'm3']);
  assert.deepEqual(plain(duplicate.entries.map((entry) => entry.rootId)), [null, null, 'm3']);
  assert.equal(duplicate.rootCount, 1);
});

test('bookmarks persist per session with a versioned local-storage value', () => {
  const store = memoryStorage();
  assert.deepEqual(plain(api.readRootBookmarks('session-a', store)), []);
  const saved = api.writeRootBookmarks('session-a', ['m6', 'm6', 'm8', '', 7], store);
  assert.deepEqual(plain(saved), ['m6', 'm8'], 'writes are normalized and deduplicated');
  assert.deepEqual([...store.values.keys()], ['dsh-my-questions:problem-roots:v1:session-a']);
  assert.deepEqual(JSON.parse(store.getItem('dsh-my-questions:problem-roots:v1:session-a')), { version: 1, ids: ['m6', 'm8'] });
  assert.deepEqual(plain(api.readRootBookmarks('session-a', store)), ['m6', 'm8']);
  assert.deepEqual(plain(api.readRootBookmarks('session-b', store)), [], 'another session cannot read these roots');
  // An ids-only object and legacy array are readable, but unknown formats are ignored.
  store.setItem('dsh-my-questions:problem-roots:v1:session-c', JSON.stringify({ version: 1, ids: ['m2'] }));
  assert.deepEqual(plain(api.readRootBookmarks('session-c', store)), ['m2']);
  store.setItem('dsh-my-questions:problem-roots:v1:session-d', JSON.stringify(['m3']));
  assert.deepEqual(plain(api.readRootBookmarks('session-d', store)), ['m3']);
  store.setItem('dsh-my-questions:problem-roots:v1:session-e', JSON.stringify({ version: 9, ids: ['m4'] }));
  assert.deepEqual(plain(api.readRootBookmarks('session-e', store)), []);
});

test('corrupt or unavailable storage degrades to an empty in-memory bookmark set', () => {
  const corrupt = memoryStorage();
  corrupt.setItem('dsh-my-questions:problem-roots:v1:s', '{broken');
  assert.deepEqual(plain(api.readRootBookmarks('s', corrupt)), []);
  const denied = {
    getItem() { throw new Error('denied'); },
    setItem() { throw new Error('denied'); },
  };
  assert.deepEqual(plain(api.readRootBookmarks('s', denied)), []);
  assert.deepEqual(plain(api.writeRootBookmarks('s', ['m1'], denied)), ['m1']);
  assert.deepEqual(plain(api.readRootBookmarks('s', null)), []);
  assert.deepEqual(plain(api.writeRootBookmarks('s', ['m1'], null)), ['m1']);
});
