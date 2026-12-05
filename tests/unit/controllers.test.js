jest.mock('../../src/services/session.service', () => ({ list: jest.fn(), getOne: jest.fn(), create: jest.fn(), update: jest.fn(), join: jest.fn(), listPlayers: jest.fn(), start: jest.fn(), close: jest.fn() }));
jest.mock('../../src/services/user.service', () => ({ listUsers: jest.fn(), updateRole: jest.fn(), getUserById: jest.fn(), deleteUser: jest.fn() }));
jest.mock('../../src/services/question-set.service', () => ({ list: jest.fn(), getOne: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn(), addQuestion: jest.fn() }));

const sessionSvc = require('../../src/services/session.service');
const userSvc = require('../../src/services/user.service');
const qsSvc = require('../../src/services/question-set.service');
const sessionCtrl = require('../../src/controllers/session.controller');
const userCtrl = require('../../src/controllers/user.controller');
const qsCtrl = require('../../src/controllers/question-set.controller');
const resultsCtrl = require('../../src/controllers/results.controller');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
}

describe('controllers', () => {
  test('session controller covers all actions + error path', async () => {
    const next = jest.fn();
    sessionSvc.list.mockResolvedValue([{ id: 1 }]);
    sessionSvc.getOne.mockResolvedValue({ id: 1 });
    sessionSvc.create.mockResolvedValue({ id: 2 });
    sessionSvc.update.mockResolvedValue({ id: 1 });
    sessionSvc.join.mockResolvedValue({ created: true });
    sessionSvc.listPlayers.mockResolvedValue([]);
    sessionSvc.start.mockResolvedValue({ status: 'RUNNING' });
    sessionSvc.close.mockResolvedValue({ status: 'CLOSED' });
    await sessionCtrl.list({}, mockRes(), next);
    await sessionCtrl.getOne({ params: { code: '123456' } }, mockRes(), next);
    await sessionCtrl.create({ body: {}, user: {} }, mockRes(), next);
    await sessionCtrl.update({ params: { code: '123456' }, body: {}, user: {} }, mockRes(), next);
    await sessionCtrl.join({ params: { code: '123456' }, body: {}, user: {} }, mockRes(), next);
    await sessionCtrl.listPlayers({ params: { code: '123456' } }, mockRes(), next);
    await sessionCtrl.start({ params: { code: '123456' }, user: {} }, mockRes(), next);
    await sessionCtrl.close({ params: { code: '123456' }, user: {} }, mockRes(), next);
    sessionSvc.list.mockRejectedValueOnce(new Error('boom'));
    await sessionCtrl.list({}, mockRes(), next);
    expect(next).toHaveBeenCalled();
  });

  test('user controller covers all actions', async () => {
    const next = jest.fn();
    userSvc.listUsers.mockResolvedValue([]);
    userSvc.updateRole.mockResolvedValue({ role: 'ADMIN' });
    userSvc.getUserById.mockResolvedValue({ user_id: 1 });
    userSvc.deleteUser.mockResolvedValue({ message: 'User deleted.' });
    await userCtrl.list({}, mockRes(), next);
    await userCtrl.updateRole({ params: { id: '1' }, body: { role: 'ADMIN' }, user: {} }, mockRes(), next);
    await userCtrl.getById({ params: { id: '1' }, user: {} }, mockRes(), next);
    await userCtrl.remove({ params: { id: '1' }, user: {} }, mockRes(), next);
    expect(next).not.toHaveBeenCalled();
  });

  test('question-set controller covers all actions + error path', async () => {
    const next = jest.fn();
    qsSvc.list.mockResolvedValue([]);
    qsSvc.getOne.mockResolvedValue({ id: 1 });
    qsSvc.create.mockResolvedValue({ id: 1 });
    qsSvc.update.mockResolvedValue({ id: 1 });
    qsSvc.delete.mockResolvedValue(true);
    qsSvc.addQuestion.mockResolvedValue({ id: 9 });
    await qsCtrl.list({}, mockRes(), next);
    await qsCtrl.getOne({ params: { id: '1' } }, mockRes(), next);
    await qsCtrl.create({ body: {}, user: {} }, mockRes(), next);
    await qsCtrl.update({ params: { id: '1' }, body: {}, user: {} }, mockRes(), next);
    await qsCtrl.delete({ params: { id: '1' }, user: {} }, mockRes(), next);
    await qsCtrl.addQuestion({ params: { id: '1' }, body: {}, user: {} }, mockRes(), next);
    qsSvc.list.mockRejectedValueOnce(new Error('boom'));
    await qsCtrl.list({}, mockRes(), next);
    expect(next).toHaveBeenCalled();
  });

  test('results controller handles invalid, future, and valid since', async () => {
    let res = mockRes();
    await resultsCtrl.getResults({ query: { since: 'not-a-date' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
    res = mockRes();
    await resultsCtrl.getResults({ query: { since: '2099-01-01' } }, res);
    expect(res.json.mock.calls[0][0].results).toEqual([]);
    res = mockRes();
    await resultsCtrl.getResults({ query: {} }, res);
    expect(res.json.mock.calls[0][0].results.length).toBe(1);
    res = mockRes();
    await resultsCtrl.getResults({ query: { since: '2026-02-30' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });
});
