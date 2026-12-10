const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');
afterAll(() => sequelize.close());
let n = 0;
const uniq = (p) => (p + Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 6)).toUpperCase();
const getId = (res) => res.body.id || res.body.question_set?.id || res.body.set?.id || res.body.data?.id;
async function makeUser(role) {
  const sid = uniq('Q');
  const reg = await request(app).post('/api/v1/auth/register').send({ school_id: sid, password: 'Strong123', full_name: 'Host Test', email: `q${sid}@test.com` });
  expect(reg.status).toBe(201);
  if (role && role !== 'PLAYER') await sequelize.query(`UPDATE users SET role = '${role}' WHERE school_id = '${sid}'`);
  const login = await request(app).post('/api/v1/auth/login').send({ school_id: sid, password: 'Strong123' });
  expect(login.status).toBe(200);
  return 'Bearer ' + login.body.token;
}
test('HOST can create then get a question set', async () => {
  const host = await makeUser('HOST');
  const created = await request(app).post('/api/v1/question-sets').set('Authorization', host).send({ title: 'Set ' + uniq(''), category: 'general' });
  expect(created.status).toBe(201);
  const id = getId(created);
  expect(id).toBeTruthy();
  const got = await request(app).get('/api/v1/question-sets/' + id).set('Authorization', host);
  expect(got.status).toBe(200);
});
test('HOST can list question sets', async () => {
  const host = await makeUser('HOST');
  const res = await request(app).get('/api/v1/question-sets').set('Authorization', host);
  expect(res.status).toBe(200);
});
test('create without title is 400 VALIDATION_FAILED', async () => {
  const host = await makeUser('HOST');
  const res = await request(app).post('/api/v1/question-sets').set('Authorization', host).send({ category: 'general' });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_FAILED');
});
test('create without token is 401', async () => {
  const res = await request(app).post('/api/v1/question-sets').send({ title: 'X' + uniq(''), category: 'general' });
  expect(res.status).toBe(401);
  expect(res.body.error.code).toBeTruthy();
});
test('PLAYER creating is 403 FORBIDDEN', async () => {
  const player = await makeUser('PLAYER');
  const res = await request(app).post('/api/v1/question-sets').set('Authorization', player).send({ title: 'Nope ' + uniq(''), category: 'general' });
  expect(res.status).toBe(403);
  expect(res.body.error.code).toBe('FORBIDDEN');
});
test('get unknown id is 404', async () => {
  const host = await makeUser('HOST');
  const res = await request(app).get('/api/v1/question-sets/999999').set('Authorization', host);
  expect(res.status).toBe(404);
  expect(res.body.error.code).toBeTruthy();
});
test('get with non-number id is 400 VALIDATION_FAILED', async () => {
  const host = await makeUser('HOST');
  const res = await request(app).get('/api/v1/question-sets/abc').set('Authorization', host);
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_FAILED');
});