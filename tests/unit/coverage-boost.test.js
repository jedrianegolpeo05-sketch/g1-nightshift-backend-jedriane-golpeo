jest.mock('../../src/models', () => ({
  sequelize: { models: {}, query: jest.fn() },
}), { virtual: false });

const { validationResult } = require('express-validator');
const gameInfo = require('../../src/services/game-info.service');
const listValidator = require('../../src/validators/list.validator');
const qsValidator = require('../../src/validators/question-set.validator');

async function run(rules, req) {
  for (const r of rules) await r(req, {}, () => {});
  return validationResult(req);
}

describe('coverage boost', () => {
  test('game-info returns expected shape', () => {
    const info = gameInfo.getGameInfo();
    expect(info.slug).toContain('nightshift');
    expect(info.name).toBe('G1 Nightshift Backend');
  });

  test('list validator accepts valid page/limit and rejects bad sort', async () => {
    let errors = await run(listValidator.pageRules, { query: { page: '2', limit: '10' } });
    expect(errors.isEmpty()).toBe(true);
    errors = await run(listValidator.sortRules(['title', 'created_at']), { query: { sort: 'password_hash', order: 'sideways' } });
    expect(errors.isEmpty()).toBe(false);
  });

  test('question-set validator rejects bad create and accepts good create', async () => {
    let errors = await run(qsValidator.create, { body: { title: 'ab', category: '', difficulty_level: 'insane' } });
    expect(errors.isEmpty()).toBe(false);
    errors = await run(qsValidator.create, { body: { title: 'Valid Title', category: 'General', difficulty_level: 'easy' } });
    expect(errors.isEmpty()).toBe(true);
    expect(qsValidator.update.length).toBeGreaterThan(0);
    expect(qsValidator.addQuestion.length).toBeGreaterThan(0);
  });

  test('results repository maps finished game players', async () => {
    const db = require('../../src/models');
    db.sequelize.query.mockResolvedValue([{ player_id: 1, score: 50, ended_at: '2026-01-01' }]);
    const resultsRepo = require('../../src/repositories/results.repository');
    const rows = await resultsRepo.findFinishedGamePlayers('2025-01-01');
    expect(rows[0].player_id).toBe(1);
    expect(db.sequelize.query).toHaveBeenCalled();
  });
});
