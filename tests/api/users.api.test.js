const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');
afterAll(() => sequelize.close());
let n = 0;
const uniq = (p) => (p + Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 6)).toUpperCase();
async function makeUser(role) {
  const sid = uniq('U');
  const reg = await request(app).post('/api/v1/auth/register').send({ school_id: sid, password: 'Strong123', full_name: 'User Test', email: `u${sid}@test.com` });
  expect(reg.status).toBe(201);
  const id = reg.body.user?.user_id || reg.body.user?.id || reg.body.id;
  expect(id).toBeTruthy();
  if (role && role !== 'PLAYER') await sequelize.query(`UPDATE users SET role = '${role}' WHERE school_id = '${sid}'`);
  const login = await request(app).post('/api/v1/auth/login').send({ school_id: sid, password: 'Strong123' });
  expect(login.status).toBe(200);
  return { sid, id, token: 'Bearer ' + login.body.token };
}
test('ADMIN can list users', async () => {
  const admin = await makeUser('ADMIN');
  const res = await request(app).get('/api/v1/users').set('Authorization', admin.token);
  expect(res.status).toBe(200);
});
test('ADMIN can get a user by id', async () => {
  const admin = await makeUser('ADMIN');
  const other = await makeUser('PLAYER');
  const res = await request(app).get('/api/v1/users/' + other.id).set('Authorization', admin.token);
  expect(res.status).toBe(200);
});
test('list without token is 401', async () => {
  const res = await request(app).get('/api/v1/users');
  expect(res.status).toBe(401);
  expect(res.body.error.code).toBeTruthy();
});
test('PLAYER listing users is 403 FORBIDDEN', async () => {
  const player = await makeUser('PLAYER');
  const res = await request(app).get('/api/v1/users').set('Authorization', player.token);
  expect(res.status).toBe(403);
  expect(res.body.error.code).toBe('FORBIDDEN');
});
test('PLAYER can view self but not others', async () => {
  const player = await makeUser('PLAYER');
  const other = await makeUser('PLAYER');
  const self = await request(app).get('/api/v1/users/' + player.id).set('Authorization', player.token);
  expect(self.status).toBe(200);
  const forbidden = await request(app).get('/api/v1/users/' + other.id).set('Authorization', player.token);
  expect(forbidden.status).toBe(403);
  expect(forbidden.body.error.code).toBe('FORBIDDEN');
});
test('get unknown user is 404', async () => {
  const admin = await makeUser('ADMIN');
  const res = await request(app).get('/api/v1/users/999999').set('Authorization', admin.token);
  expect(res.status).toBe(404);
  expect(res.body.error.code).toBeTruthy();
});
test('ADMIN updating role with invalid role is 400 VALIDATION_FAILED', async () => {
  const admin = await makeUser('ADMIN');
  const other = await makeUser('PLAYER');
  const res = await request(app).patch(`/api/v1/users/${other.id}/role`).set('Authorization', admin.token).send({ role: 'SUPERUSER' });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_FAILED');
});
test('PLAYER updating a role is 403 FORBIDDEN', async () => {
  const player = await makeUser('PLAYER');
  const other = await makeUser('PLAYER');
  const res = await request(app).patch(`/api/v1/users/${other.id}/role`).set('Authorization', player.token).send({ role: 'HOST' });
  expect(res.status).toBe(403);
  expect(res.body.error.code).toBe('FORBIDDEN');
});