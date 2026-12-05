const mockQsRepo = { list: jest.fn(), getById: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn(), addQuestion: jest.fn() };
const mockSessRepo = { list: jest.fn(), getByCode: jest.fn(), create: jest.fn(), updateById: jest.fn(), listPlayers: jest.fn(), addPlayer: jest.fn() };
const mockUserRepo = { findAll: jest.fn(), findById: jest.fn(), update: jest.fn(), destroy: jest.fn() };
jest.mock('../../src/repositories/question-set.repository', () => mockQsRepo);
jest.mock('../../src/repositories/session.repository', () => mockSessRepo);
jest.mock('../../src/repositories/user.repository', () => mockUserRepo);
const qs = require('../../src/services/question-set.service');
const sess = require('../../src/services/session.service');
const users = require('../../src/services/user.service');
beforeEach(() => jest.clearAllMocks());
test('qs getOne invalid id', async () => { await expect(qs.getOne('abc')).rejects.toMatchObject({ status: 400 }); });
test('qs getOne not found', async () => { mockQsRepo.getById.mockResolvedValue(null); await expect(qs.getOne(1)).rejects.toMatchObject({ status: 404 }); });
test('qs getOne ok + list + create', async () => { mockQsRepo.getById.mockResolvedValue({ id: 1 }); expect(await qs.getOne(1)).toEqual({ id: 1 }); mockQsRepo.list.mockResolvedValue([1]); expect(await qs.list()).toEqual([1]); mockQsRepo.create.mockResolvedValue({ id: 2 }); expect(await qs.create({}, {})).toEqual({ id: 2 }); });
test('qs update forbidden + empty + ok', async () => {
  mockQsRepo.getById.mockResolvedValue({ created_by: 99 });
  await expect(qs.update(1, { title: 'x' }, { user_id: 1 })).rejects.toMatchObject({ status: 403 });
  mockQsRepo.getById.mockResolvedValue({ created_by: 1 });
  await expect(qs.update(1, {}, { user_id: 1 })).rejects.toMatchObject({ status: 400 });
  mockQsRepo.update.mockResolvedValue({ id: 1 });
  expect(await qs.update(1, { title: 'x' }, { user_id: 1 })).toEqual({ id: 1 });
});
test('qs delete + addQuestion', async () => {
  mockQsRepo.getById.mockResolvedValue({ id: 1 }); mockQsRepo.delete.mockResolvedValue(true);
  expect(await qs.delete(1, {})).toBe(true);
  mockQsRepo.getById.mockResolvedValue(null);
  await expect(qs.addQuestion(1, {}, {})).rejects.toMatchObject({ status: 404 });
  mockQsRepo.getById.mockResolvedValue({ id: 1 }); mockQsRepo.addQuestion.mockResolvedValue({ id: 5 });
  expect(await qs.addQuestion(1, {}, {})).toEqual({ id: 5 });
});
test('session create validates', async () => {
  await expect(sess.create({}, { user_id: 1 })).rejects.toMatchObject({ status: 400 });
  mockQsRepo.getById.mockResolvedValue(null);
  await expect(sess.create({ set_id: 99 }, { user_id: 1 })).rejects.toMatchObject({ status: 404 });
  mockQsRepo.getById.mockResolvedValue({ created_by: 99 });
  await expect(sess.create({ set_id: 1 }, { user_id: 1, role: 'HOST' })).rejects.toMatchObject({ status: 403 });
});
test('session create ok + getOne + list', async () => {
  mockQsRepo.getById.mockResolvedValue({ created_by: 1 }); mockSessRepo.create.mockResolvedValue({ id: 1 });
  expect(await sess.create({ set_id: 1 }, { user_id: 1 })).toEqual({ id: 1 });
  mockSessRepo.getByCode.mockResolvedValue({ id: 1 });
  expect(await sess.getOne('123456')).toEqual({ id: 1 });
  mockSessRepo.getByCode.mockResolvedValue(null);
  await expect(sess.getOne('000000')).rejects.toMatchObject({ status: 404 });
  await expect(sess.getOne('')).rejects.toMatchObject({ status: 400 });
  mockSessRepo.list.mockResolvedValue([1]); expect(await sess.list()).toEqual([1]);
});
test('session join validates', async () => {
  await expect(sess.join('123', {}, null)).rejects.toMatchObject({ status: 401 });
  mockSessRepo.getByCode.mockResolvedValue(null);
  await expect(sess.join('123', { nickname: 'Ab' }, { user_id: 1 })).rejects.toMatchObject({ status: 404 });
  mockSessRepo.getByCode.mockResolvedValue({ id: 1, status: 'LOBBY', max_players: 10 }); mockSessRepo.listPlayers.mockResolvedValue([]);
  await expect(sess.join('123', { nickname: 'A' }, { user_id: 1 })).rejects.toMatchObject({ status: 400 });
});
test('session join ok + already joined', async () => {
  mockSessRepo.getByCode.mockResolvedValue({ id: 1, status: 'LOBBY', max_players: 1 }); mockSessRepo.listPlayers.mockResolvedValue([{ user_id: 1 }]);
  await expect(sess.join('123', { nickname: 'Bob' }, { user_id: 1 })).rejects.toMatchObject({ status: 409 });
  mockSessRepo.listPlayers.mockResolvedValue([]); mockSessRepo.addPlayer.mockResolvedValue({ id: 9 });
  const r = await sess.join('123', { nickname: 'Bob' }, { user_id: 2 });
  expect(r.created).toBe(true);
});
test('session start invalid transition', async () => {
  mockSessRepo.getByCode.mockResolvedValue({ id: 1, host_id: 1, status: 'CLOSED' });
  await expect(sess.start('123', { user_id: 1 })).rejects.toMatchObject({ status: 409 });
  await expect(sess.start('123', { user_id: 2, role: 'HOST' })).rejects.toMatchObject({ status: 403 });
});
test('users list + updateRole + get + delete', async () => {
  mockUserRepo.findAll.mockResolvedValue([{ user_id: 1, school_id: 'S1', full_name: 'A', email: 'a@x', role: 'PLAYER' }]);
  expect((await users.listUsers())[0].school_id).toBe('S1');
  mockUserRepo.findById.mockResolvedValue(null);
  await expect(users.updateRole(1, 'ADMIN', { user_id: 2 })).rejects.toMatchObject({ status: 404 });
  mockUserRepo.findById.mockResolvedValue({ user_id: 2 });
  await expect(users.updateRole(2, 'ADMIN', { user_id: 2 })).rejects.toMatchObject({ status: 409 });
  mockUserRepo.findById.mockResolvedValue({ user_id: 1, school_id: 'S1', full_name: 'A', email: 'a@x', role: 'PLAYER' });
  mockUserRepo.update.mockResolvedValue(true);
  expect((await users.updateRole(1, 'ADMIN', { user_id: 2 })).role).toBe('ADMIN');
  await expect(users.getUserById(1, { user_id: 2, role: 'PLAYER' })).rejects.toMatchObject({ status: 403 });
  expect((await users.getUserById(1, { user_id: 1, role: 'PLAYER' })).user_id).toBe(1);
  mockUserRepo.findById.mockResolvedValue({ user_id: 2 });
  await expect(users.deleteUser(2, { user_id: 2 })).rejects.toMatchObject({ status: 409 });
  mockUserRepo.destroy.mockResolvedValue(true);
  mockUserRepo.findById.mockResolvedValue({ user_id: 1 });
  expect((await users.deleteUser(1, { user_id: 2 })).message).toBe('User deleted.');
});
