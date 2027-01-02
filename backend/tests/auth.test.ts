import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';

import { setupApp, signUp } from './helpers';

const ctx = setupApp('auth');

test('a registered user can log in and read their own account, without the password', async () => {
  const u = await signUp(ctx.app);
  const login = await request(ctx.app).post('/api/auth/login').send({ email: u.email, password: u.password });
  expect(login.status).toBe(200);
  const me = await request(ctx.app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.data.token}`);
  expect(me.status).toBe(200);
  expect(me.body.data.email).toBe(u.email);
  expect(me.body.data.password).toBeUndefined();
});

test('a wrong password is refused', async () => {
  const u = await signUp(ctx.app);
  const res = await request(ctx.app).post('/api/auth/login').send({ email: u.email, password: 'wrong-password' });
  expect(res.status).toBe(401);
});

test('a token signed with the old fallback secret is refused', async () => {
  const u = await signUp(ctx.app);
  const res = await request(ctx.app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${jwt.sign({ id: u.id }, 'secret')}`);
  expect(res.status).toBe(401);
});

test('login refuses a database query in place of an email', async () => {
  const u = await signUp(ctx.app);
  const res = await request(ctx.app)
    .post('/api/auth/login')
    .send({ email: { $gt: '' }, password: u.password });
  expect(res.status).toBe(400);
});

test('bad sign-up details give 400, not a server error', async () => {
  const res = await request(ctx.app).post('/api/auth/register').send({ username: 'ab', email: 'nope', password: 'x' });
  expect(res.status).toBe(400);
});

test('a taken email gives 409', async () => {
  const u = await signUp(ctx.app);
  const res = await request(ctx.app)
    .post('/api/auth/register')
    .send({ username: 'someone-else', email: u.email, password: u.password });
  expect(res.status).toBe(409);
});

test("one user cannot read another user's profile or email", async () => {
  const [a, b] = [await signUp(ctx.app), await signUp(ctx.app)];
  const res = await request(ctx.app).get(`/api/users/${b.id}`).set('Authorization', a.auth);
  expect(res.status).toBe(403);
  expect(res.text).not.toContain(b.email);
});

test('changing a username leaves the email alone', async () => {
  const u = await signUp(ctx.app);
  const res = await request(ctx.app)
    .put(`/api/users/${u.id}`)
    .set('Authorization', u.auth)
    .send({ username: `${u.username}-new` });
  expect(res.status).toBe(200);
  expect(res.body.data).toMatchObject({ username: `${u.username}-new`, email: u.email });
});

test('an unknown address gives 404 without a stack trace', async () => {
  const res = await request(ctx.app).get('/nope');
  expect(res.status).toBe(404);
  expect(res.body.stack).toBeUndefined();
});

test('broken JSON gives 400', async () => {
  const res = await request(ctx.app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":');
  expect(res.status).toBe(400);
});

test("one user cannot change another user's profile", async () => {
  const [a, b] = [await signUp(ctx.app), await signUp(ctx.app)];
  const res = await request(ctx.app).put(`/api/users/${b.id}`).set('Authorization', a.auth).send({ username: 'taken' });
  expect(res.status).toBe(403);
  const me = await request(ctx.app).get('/api/auth/me').set('Authorization', b.auth);
  expect(me.body.data.username).toBe(b.username);
});

test.each([
  ['repeated @.', `${'@.'.repeat(2000)} x`],
  ['a long run of dots', `a@${'.'.repeat(95_000)}@`],
])('a hostile email (%s) is refused at once instead of blocking the server', async (_name, email) => {
  const started = Date.now();
  const res = await request(ctx.app)
    .post('/api/auth/register')
    .send({ username: 'hostile', email, password: 'correct-horse' });
  expect(res.status).toBe(400);
  expect(Date.now() - started).toBeLessThan(1000);
});

const signOut = (auth: string) => request(ctx.app).post('/api/auth/logout').set('Authorization', auth);
const me = async (auth: string) => (await request(ctx.app).get('/api/auth/me').set('Authorization', auth)).status;

test('signing out cancels that login, and only that one', async () => {
  const u = await signUp(ctx.app);
  const again = await request(ctx.app).post('/api/auth/login').send({ email: u.email, password: u.password });
  const other = `Bearer ${again.body.data.token}`;
  expect((await signOut(u.auth)).status).toBe(200);
  expect(await me(u.auth)).toBe(401);
  expect((await request(ctx.app).get('/api/audio').set('Authorization', u.auth)).status).toBe(401);
  expect(await me(other)).toBe(200);
});

test('someone who signed out can sign in again', async () => {
  const u = await signUp(ctx.app);
  await signOut(u.auth);
  const again = await request(ctx.app).post('/api/auth/login').send({ email: u.email, password: u.password });
  expect(await me(`Bearer ${again.body.data.token}`)).toBe(200);
});

test('signing out twice at once works; signing out without a login is refused', async () => {
  const u = await signUp(ctx.app);
  const both = await Promise.all([signOut(u.auth), signOut(u.auth)]);
  expect(both.every((r) => r.status === 200 || r.status === 401)).toBe(true);
  expect(await me(u.auth)).toBe(401);
  expect((await request(ctx.app).post('/api/auth/logout')).status).toBe(401);
});

test('a cancelled login is remembered only until it would have run out', async () => {
  const u = await signUp(ctx.app);
  await signOut(u.auth);
  const { exp, jti } = jwt.decode(u.auth.slice(7)) as jwt.JwtPayload;
  const kept = await mongoose.connection.collection('endedlogins').findOne({ _id: jti as never });
  expect(kept?.expiresAt).toEqual(new Date(exp! * 1000));
  const indexes = await mongoose.connection.collection('endedlogins').indexes();
  expect(indexes.find((i) => i.key.expiresAt)?.expireAfterSeconds).toBe(0);
});

test('a login that could not be cancelled is refused', async () => {
  const u = await signUp(ctx.app);
  const unnamed = jwt.sign({ id: u.id }, process.env.JWT_SECRET!, { expiresIn: '7d' });
  const endless = jwt.sign({ id: u.id }, process.env.JWT_SECRET!, { jwtid: 'x' });
  expect(await me(`Bearer ${unnamed}`)).toBe(401);
  expect(await me(`Bearer ${endless}`)).toBe(401);
});
