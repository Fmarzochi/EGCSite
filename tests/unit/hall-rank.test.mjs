import test from 'node:test';
import assert from 'node:assert/strict';
import { compareByRank, foldAliases, rankMetrics } from '../../lib/hall-rank.ts';

test('a card keeps the commits the API still attributes when they match the record', () => {
  assert.deepEqual(rankMetrics({ apiCommits: 12, apiAdditions: 1435, recordedCommits: 12, recordedAdditions: 1435 }), { commits: 12, additions: 1435 });
});

test('a card never drops below the commits recorded when its pull requests merged', () => {
  // An account that moved: the API now sees 4 commits, the record holds 19.
  assert.deepEqual(rankMetrics({ apiCommits: 4, apiAdditions: 2394, recordedCommits: 19, recordedAdditions: 5618 }), { commits: 19, additions: 5618 });
});

test('a card follows the API when it counts more than the record', () => {
  assert.deepEqual(rankMetrics({ apiCommits: 16, apiAdditions: 3434, recordedCommits: 15, recordedAdditions: 3280 }), { commits: 16, additions: 3434 });
});

test('a missing or broken record counts as nothing', () => {
  assert.deepEqual(rankMetrics({ apiCommits: 1, apiAdditions: 296 }), { commits: 1, additions: 296 });
  assert.deepEqual(rankMetrics({ apiCommits: 1, apiAdditions: 296, recordedCommits: Number.NaN, recordedAdditions: -5 }), { commits: 1, additions: 296 });
});

test('cards rank by commits, then by lines added', () => {
  const cards = [
    { login: 'b', commits: 5, additions: 458 },
    { login: 'a', commits: 19, additions: 5618 },
    { login: 'c', commits: 5, additions: 849 },
    { login: 'd', commits: 0, additions: 0 },
  ];
  assert.deepEqual([...cards].sort(compareByRank).map(c => c.login), ['a', 'c', 'b', 'd']);
});

test('a second account of a contributor folds into the account the person contributes with', () => {
  const stats = [
    { author: { login: 'main' }, total: 15, weeks: [{ w: 1, a: 100, d: 1, c: 15 }] },
    { author: { login: 'other' }, total: 2, weeks: [{ w: 2, a: 50, d: 0, c: 2 }] },
    { author: { login: 'second' }, total: 1, weeks: [{ w: 3, a: 296, d: 3, c: 1 }] },
  ];
  const folded = foldAliases(stats, { second: 'main' });
  assert.deepEqual(folded.map(s => s.author.login), ['main', 'other']);
  assert.equal(folded[0].total, 16);
  assert.deepEqual(folded[0].weeks.map(w => w.w), [1, 3]);
  assert.equal(stats[0].total, 15, 'the input is not mutated');
});

test('an alias that has no entry of its own is simply absent', () => {
  const stats = [{ author: { login: 'main' }, total: 3, weeks: [] }];
  assert.deepEqual(foldAliases(stats, { ghost: 'main' }), stats);
});
