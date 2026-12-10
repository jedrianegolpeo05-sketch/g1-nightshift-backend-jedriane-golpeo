const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');
afterAll(() => sequelize.close());
beforeAll(async () => {
  await sequelize.query('ALTER TABLE game_players ADD COLUMN IF NOT EXISTS "score" INTEGER NOT NULL DEFAULT 0');
  await sequelize.query(`SELECT setval(pg_get_serial_sequence('game_players','id'), COALESCE((SELECT MAX(id) FROM game_players), 1), true)`);
  await sequelize.query(`SELECT setval(pg_get_serial_sequence('question_sets','id'), COALESCE((SELECT MAX(id) FROM question_sets), 1), true)`);
});
let n = 0;
const uniq = (p) => (p + Math.random().toString(36).slice(2, 8) + (n++).toString(36) + Date.now().toString(36).split('').reverse().join('')).toUpperCase();
const getCode = (res) => res.body.code || res.body.join_code || res.body.join_pin || res.body.session?.code || res.body.session?.join_code || res.body.data?.code;
const getId = (res) => res.body.id || res.body.question_set?.id || res.body.set?.id || res.body.data?.id;
async function makeUser(role) {
  const sid = uniq('S');
  const reg = await request(app).post('/api/v1/auth/register').send({ school_id: sid, password: 'Strong123', full_name: 'Host Test', email: `s${sid}@test.com` });
  expect(reg.status).toBe(201);
  if (role && role !== 'PLAYER') await sequelize.query(`UPDATE users SET role = '${role}' WHERE school_id = '${sid}'`);
  const login = await request(app).post('/api/v1/auth/login').send({ school_id: sid, password: 'Strong123' });
  expect(login.status).toBe(200);
  return 'Bearer ' + login.body.token;
}
async function createSet(host) {
  for (let i = 0; i < 10; i++) {
    const set = await request(app).post('/api/v1/question-sets').set('Authorization', host).send({ title: 'Set ' + uniq(''), category: 'general' });
    if (set.status === 201) return getId(set);
    expect(set.status).toBe(409);
  }
  throw new Error('could not create set after retries');
}
async function createSession(host) {
  const setId = await createSet(host);
  expect(setId).toBeTruthy();
  const res = await request(app).post('/api/v1/sessions').set('Authorization', host).send({ set_id: setId });
  expect(res.status).toBe(201);
  const code = getCode(res);
  expect(code).toBeTruthy();
  return code;
}
async function createOwnSet(host) {
  return createSet(host);
}
test('HOST can create a session', async () => {
  const host = await makeUser('HOST');
  const code = await createSession(host);
  const got = await request(app).get('/api/v1/sessions/' + code).set('Authorization', host);
  expect(got.status).toBe(200);
});
test('HOST can list sessions', async () => {
  const host = await makeUser('HOST');
  const res = await request(app).get('/api/v1/sessions').set('Authorization', host);
  expect(res.status).toBe(200);
});
test('create without set_id is 400 VALIDATION_FAILED', async () => {
  const host = await makeUser('HOST');
  const res = await request(app).post('/api/v1/sessions').set('Authorization', host).send({});
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_FAILED');
});
test('create without token is 401', async () => {
  const res = await request(app).post('/api/v1/sessions').send({ set_id: 1 });
  expect(res.status).toBe(401);
  expect(res.body.error.code).toBeTruthy();
});
test('PLAYER creating is 403 FORBIDDEN', async () => {
  const player = await makeUser('PLAYER');
  const own = await createOwnSet(await makeUser('HOST'));
  const res = await request(app).post('/api/v1/sessions').set('Authorization', player).send({ set_id: own });
  expect(res.status).toBe(403);
  expect(res.body.error.code).toBe('FORBIDDEN');
});
test('create with unknown set_id is 404', async () => {
  const host = await makeUser('HOST');
  const res = await request(app).post('/api/v1/sessions').set('Authorization', host).send({ set_id: 999999 });
  expect(res.status).toBe(404);
  expect(res.body.error.code).toBeTruthy();
});
test('join succeeds with fresh display_name', async () => {
  const host = await makeUser('HOST');
  const player = await makeUser('PLAYER');
  const code = await createSession(host);
  const res = await request(app).post(`/api/v1/sessions/${code}/players`).set('Authorization', player).send({ display_name: 'P' + uniq('') });
  expect([200, 201]).toContain(res.status);
});
test('join with short display_name is 400 VALIDATION_FAILED', async () => {
  const host = await makeUser('HOST');
  const player = await makeUser('PLAYER');
  const code = await createSession(host);
  const res = await request(app).post(`/api/v1/sessions/${code}/players`).set('Authorization', player).send({ display_name: 'A' });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_FAILED');
});
test('join with unknown code is 404', async () => {
  const player = await makeUser('PLAYER');
  const res = await request(app).post('/api/v1/sessions/999999/players').set('Authorization', player).send({ display_name: 'Ghost' + uniq('') });
  expect(res.status).toBe(404);
  expect(res.body.error.code).toBeTruthy();
});
test('get unknown code is 404', async () => {
  const host = await makeUser('HOST');
  const res = await request(app).get('/api/v1/sessions/999999').set('Authorization', host);
  expect(res.status).toBe(404);
  expect(res.body.error.code).toBeTruthy();
});