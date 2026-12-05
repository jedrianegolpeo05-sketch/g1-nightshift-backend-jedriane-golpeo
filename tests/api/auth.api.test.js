const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');
afterAll(() => sequelize.close());
const sid = 'T' + Date.now().toString().slice(-6);
test('register then login then me', async () => {
  const reg = await request(app).post('/api/v1/auth/register').send({ school_id: sid, password: 'Strong123', full_name: 'Test User', email: 't@test.com' });
  expect(reg.status).toBe(201);
  expect(reg.body.user.password_hash).toBeUndefined();
  const login = await request(app).post('/api/v1/auth/login').send({ school_id: sid, password: 'Strong123' });
  expect(login.status).toBe(200);
  expect(login.body.token).toBeTruthy();
  const me = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer ' + login.body.token);
  expect(me.status).toBe(200);
});
test('register duplicate is 409', async () => {
  const body = { school_id: sid, password: 'Strong123', full_name: 'Dup', email: 'd@test.com' };
  expect((await request(app).post('/api/v1/auth/register').send(body)).status).toBe(409);
});
test('register weak password is 400', async () => {
  expect((await request(app).post('/api/v1/auth/register').send({ school_id: 'W' + sid, password: 'weak', full_name: 'W', email: 'w@test.com' })).status).toBe(400);
});
test('login wrong password is 401', async () => {
  expect((await request(app).post('/api/v1/auth/login').send({ school_id: sid, password: 'Wrong123' })).status).toBe(401);
});
test('me without token is 401', async () => { expect((await request(app).get('/api/v1/auth/me')).status).toBe(401); });
test('game-info answers 200', async () => { expect((await request(app).get('/api/v1/game-info')).status).toBe(200); });
test('results without hub key is 401', async () => { expect((await request(app).get('/api/v1/results')).status).toBe(401); });
test('results with hub key is 200', async () => {
  const res = await request(app).get('/api/v1/results').set('X-Hub-Key', process.env.HUB_API_KEY);
  expect(res.status).toBe(200);
});
