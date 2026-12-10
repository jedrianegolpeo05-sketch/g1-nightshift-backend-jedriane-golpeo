const { pointsFor } = require('../../src/utils/points');

describe('scoring', () => {
  const q = { points: 1000, time_limit_ms: 30000 };
  test('0ms gives full points', () => {
    expect(pointsFor(q, true, 0)).toBe(1000);
  });
  test('at the limit gives 0', () => {
    expect(pointsFor(q, true, 30000)).toBe(0);
  });
  test('half-way gives half points', () => {
    expect(pointsFor(q, true, 15000)).toBe(500);
  });
  test('wrong gives 0', () => {
    expect(pointsFor(q, false, 0)).toBe(0);
    expect(pointsFor(q, false, 1000)).toBe(0);
  });
  test('1ms late gives 0', () => {
    expect(pointsFor(q, true, 30001)).toBe(0);
  });
});

describe('login failures throw same error', () => {
  test('unknown id and wrong password throw identical error', async () => {
    jest.resetModules();
    const mockRepo = { findBySchoolId: jest.fn(), create: jest.fn(), findForLogin: jest.fn() };
    jest.doMock('../../src/repositories/user.repository', () => mockRepo);
    jest.doMock('../../src/security/password', () => ({ hash: jest.fn(), matches: jest.fn(async () => false) }));
    jest.doMock('../../src/security/token', () => ({ issue: jest.fn(() => 't') }));
    const auth = require('../../src/services/auth.service');
    mockRepo.findForLogin.mockResolvedValueOnce(null);
    const err1 = await auth.login({ school_id: 'NOPE', password: 'Wrong123' }).catch((e) => e);
    mockRepo.findForLogin.mockResolvedValueOnce({ user_id: 1, school_id: 'S1', password_hash: 'h', role: 'PLAYER' });
    const err2 = await auth.login({ school_id: 'S1', password: 'Wrong123' }).catch((e) => e);
    expect(err1.status).toBe(401);
    expect(err2.status).toBe(401);
    expect(err1.message).toBe(err2.message);
    expect(err1.code).toBe(err2.code);
  });
});

describe('two correct choices -> 400', () => {
  test('addQuestion rejects two is_correct', async () => {
    jest.resetModules();
    const mockRepo = { getById: jest.fn(async () => ({ id: 1 })), addQuestion: jest.fn() };
    jest.doMock('../../src/repositories/question-set.repository', () => mockRepo);
    const qs = require('../../src/services/question-set.service');
    await expect(qs.addQuestion(1, { options: [{ text: 'A', is_correct: true }, { text: 'B', is_correct: true }] }, {})).rejects.toMatchObject({ status: 400 });
    expect(mockRepo.addQuestion).not.toHaveBeenCalled();
  });
});

describe('answer refused when not seated', () => {
  test('submitAnswer throws NOT_SEATED and does not record', async () => {
    jest.resetModules();
    const mockSessRepo = { getByCode: jest.fn(async () => ({ id: 1, status: 'RUNNING', current_position: 1, set_id: 1 })), listPlayers: jest.fn(async () => []) };
    const mockQsRepo = { getById: jest.fn() };
    const mockAnswerCreate = jest.fn();
    jest.doMock('../../src/repositories/session.repository', () => mockSessRepo);
    jest.doMock('../../src/repositories/question-set.repository', () => mockQsRepo);
    jest.doMock('../../src/models', () => ({
      Question: { findAll: jest.fn(), count: jest.fn() },
      Player: { increment: jest.fn(), findByPk: jest.fn() },
      Answer: { findOne: jest.fn(), create: mockAnswerCreate, findAll: jest.fn() },
      sequelize: { transaction: jest.fn() },
    }));
    const sess = require('../../src/services/session.service');
    await expect(sess.submitAnswer('123456', { question_id: 1, choice_id: 0 }, { user_id: 99 })).rejects.toMatchObject({ status: 403, code: 'NOT_SEATED' });
    expect(mockAnswerCreate).not.toHaveBeenCalled();
  });
});