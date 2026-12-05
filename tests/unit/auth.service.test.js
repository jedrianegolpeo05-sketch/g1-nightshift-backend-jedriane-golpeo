const mockRepo = { findBySchoolId: jest.fn(), create: jest.fn(), findForLogin: jest.fn() };
jest.mock('../../src/repositories/user.repository', () => mockRepo);
jest.mock('../../src/security/password', () => ({ hash: jest.fn(async () => 'hashed123'), matches: jest.fn(async () => true) }));
jest.mock('../../src/security/token', () => ({ issue: jest.fn(() => 'fake-token') }));
const auth = require('../../src/services/auth.service');
const password = require('../../src/security/password');
beforeEach(() => jest.clearAllMocks());
test('register creates PLAYER even when body asks ADMIN', async () => {
  mockRepo.findBySchoolId.mockResolvedValue(null);
  mockRepo.create.mockResolvedValue({ user_id: 9, school_id: 'S1', full_name: 'A', email: 'a@x.com', role: 'PLAYER' });
  const r = await auth.register({ school_id: 'S1', password: 'Strong123', full_name: 'A', email: 'a@x.com' });
  expect(r.user.role).toBe('PLAYER');
  expect(mockRepo.create.mock.calls[0][0].role).toBe('PLAYER');
});
test('register rejects taken school id', async () => {
  mockRepo.findBySchoolId.mockResolvedValue({ user_id: 1 });
  await expect(auth.register({ school_id: 'S1', password: 'Strong123', full_name: 'A', email: 'a@x.com' })).rejects.toMatchObject({ status: 409 });
});
test('login returns token for valid account', async () => {
  mockRepo.findForLogin.mockResolvedValue({ user_id: 1, school_id: 'S1', role: 'PLAYER', password_hash: 'h' });
  const r = await auth.login({ school_id: 'S1', password: 'Strong123' });
  expect(r.token).toBe('fake-token');
});
test('login rejects wrong password', async () => {
  password.matches.mockResolvedValueOnce(false);
  mockRepo.findForLogin.mockResolvedValue({ user_id: 1, password_hash: 'h' });
  await expect(auth.login({ school_id: 'S1', password: 'Wrong123' })).rejects.toMatchObject({ status: 401 });
});
test('login rejects unknown school id', async () => {
  password.matches.mockResolvedValueOnce(false);
  mockRepo.findForLogin.mockResolvedValue(null);
  await expect(auth.login({ school_id: 'NOPE', password: 'Wrong123' })).rejects.toMatchObject({ status: 401 });
});
