const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');
afterAll(() => sequelize.close());
const uniq = (p) => p + Date.now().toString().slice(-6) + Math.floor(Math.random() * 1000);
const pw = 'Strong123';

test('register -> login -> me succeeds', async () => {
  const sid = uniq('T');
  const reg = await request(app).post('/api/v1/auth/register').send({ school_id: sid, password: pw, full_name: 'Test User', email: `t${sid}@test.com` });
  expect(reg.status).toBe(201);
  expect(reg.body.user.password_hash).toBeUndefined();
  const login = await request(app).post('/api/v1/auth/login').send({ school_id: sid, password: pw });
  expect(login.status).toBe(200);
  expect(login.body.token).toBeTruthy();
  const me = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer ' + login.body.token);
  expect(me.status).toBe(200);
});

test('register duplicate is 409 with code', async () => {
  const sid = uniq('D');
  const body = { school_id: sid, password: pw, full_name: 'Dup', email: `d${sid}@test.com` };
  expect((await request(app).post('/api/v1/auth/register').send(body)).status).toBe(201);
  const res = await request(app).post('/api/v1/auth/register').send(body);
  expect(res.status).toBe(409);
  expect(res.body.error.code).toBe('SCHOOL_ID_TAKEN');
});

test('register weak password is 400 with code', async () => {
  const sid = uniq('W');
  const res = await request(app).post('/api/v1/auth/register').send({ school_id: sid, password: 'weak', full_name: 'W', email: `w${sid}@test.com` });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_FAILED');
});

test('login wrong password is 401 with code', async () => {
  const sid = uniq('L');
  await request(app).post('/api/v1/auth/register').send({ school_id: sid, password: pw, full_name: 'L', email: `l${sid}@test.com` });
  const res = await request(app).post('/api/v1/auth/login').send({ school_id: sid, password: 'Wrong123' });
  expect(res.status).toBe(401);
  expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
});

test('login unknown id is 401 with same code', async () => {
  const res = await request(app).post('/api/v1/auth/login').send({ school_id: uniq('NOPE'), password: 'Wrong123' });
  expect(res.status).toBe(401);
  expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
});

test('me without token is 401 with code', async () => {
  const res = await request(app).get('/api/v1/auth/me');
  expect(res.status).toBe(401);
  expect(res.body.error.code).toBeTruthy();
});