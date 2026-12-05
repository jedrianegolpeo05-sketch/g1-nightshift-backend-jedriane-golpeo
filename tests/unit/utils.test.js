const { toOffset, envelope } = require('../../src/utils/paginate');
const { hash, matches } = require('../../src/security/password');
const { rankPlayers, getResults } = require('../../src/services/results.service');
test('paginate toOffset skips first page', () => { expect(toOffset({ page: 2, limit: 10 })).toEqual({ limit: 10, offset: 10 }); });
test('paginate envelope builds meta', () => { expect(envelope([1,2], 23, { page: 2, limit: 10 }).meta.pages).toBe(3); });
test('password hash then matches', async () => { const h = await hash('Strong123'); expect(await matches('Strong123', h)).toBe(true); expect(await matches('Wrong123', h)).toBe(false); });
test('password matches rejects null hash', async () => { expect(await matches('x', null)).toBe(false); });
test('rankPlayers ties share rank', () => {
  const r = rankPlayers([{ nickname: 'A', score: 10, completed: true }, { nickname: 'B', score: 10, completed: true }, { nickname: 'C', score: 5, completed: true }]);
  expect(r.map(x => x.rank)).toEqual([1, 1, 3]);
});
test('getResults filters by since', async () => {
  expect(await getResults({ since: '2030-01-01T00:00:00.000Z' })).toEqual([]);
  const all = await getResults({});
  expect(all.length).toBeGreaterThan(0);
});
