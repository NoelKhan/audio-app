import fs from 'fs';
import http from 'http';
import type { AddressInfo } from 'net';

import jwt from 'jsonwebtoken';
import request from 'supertest';

import { setupApp, signUp, upload, wav } from './helpers';

const BIG = 10_000_000; // Samples. Bigger than the system's own buffers, so a download can be stopped part way.
const ctx = setupApp('play-link', { MAX_FILE_SIZE: '30000000' });

const get = (url: string, auth?: string) => {
  const req = request(ctx.app).get(url);
  return auth ? req.set('Authorization', auth) : req;
};
const addTrack = async (auth: string): Promise<string> => (await upload(ctx.app, auth)).body.data._id;
const linkTo = async (id: string, auth: string): Promise<string> =>
  (await get(`/api/audio/${id}/link`, auth).expect(200)).body.data.url;
const ticketIn = (url: string): string => new URL(url, 'http://x').searchParams.get('ticket')!;
/** The app as it runs for real: it logs requests, and Express reports errors that nothing else handled. */
const startForReal = async (): Promise<{ server: http.Server; port: number }> => {
  const { createApp } = await import('../src/app');
  process.env.NODE_ENV = 'production';
  try {
    const server = http.createServer(createApp()).listen(0);
    return { server, port: (server.address() as AddressInfo).port };
  } finally {
    process.env.NODE_ENV = 'test';
  }
};
/** Signs a ticket with the server's own key, so only what is in it can be wrong. */
const sign = (claims: object, options: jwt.SignOptions = {}) => jwt.sign(claims, process.env.JWT_SECRET!, options);

test('a play link works without the login, whole or in part', async () => {
  const a = await signUp(ctx.app);
  const url = await linkTo(await addTrack(a.auth), a.auth);
  const whole = await get(url).buffer(true).responseType('blob');
  expect(whole.status).toBe(200);
  expect(whole.headers['content-type']).toBe('audio/wav');
  expect(whole.headers['cache-control']).toBe('private, no-store'); // Or it could still be played after signing out.
  expect(Buffer.compare(whole.body, wav())).toBe(0);
  const part = await get(url).set('Range', 'bytes=8-11').responseType('blob');
  expect(part.status).toBe(206);
  expect(part.headers['content-range']).toBe(`bytes 8-11/${wav().length}`);
  expect(part.body.toString()).toBe('WAVE');
});

test("only a track's owner is given a link to it", async () => {
  const [a, b] = [await signUp(ctx.app), await signUp(ctx.app)];
  const id = await addTrack(a.auth);
  expect((await get(`/api/audio/${id}/link`)).status).toBe(401);
  expect((await get(`/api/audio/${id}/link`, b.auth)).status).toBe(404);
});

test('an answer holding a link is not stored by anything on the way', async () => {
  const a = await signUp(ctx.app);
  const res = await get(`/api/audio/${await addTrack(a.auth)}/link`, a.auth);
  expect(res.headers['cache-control']).toContain('no-store');
});

test('every link is different, so a player given a new one always loads it', async () => {
  const a = await signUp(ctx.app);
  const id = await addTrack(a.auth);
  const links = [await linkTo(id, a.auth), await linkTo(id, a.auth), await linkTo(id, a.auth)];
  expect(new Set(links).size).toBe(3);
});

test('a link plays its own track and no other', async () => {
  const a = await signUp(ctx.app);
  const [one, two] = [await addTrack(a.auth), await addTrack(a.auth)];
  const ticket = ticketIn(await linkTo(one, a.auth));
  expect((await get(`/api/audio/${two}/play?ticket=${ticket}`)).status).toBe(401);
});

test('a ticket is not a login, and a login is not a ticket', async () => {
  const a = await signUp(ctx.app);
  const id = await addTrack(a.auth);
  const ticket = ticketIn(await linkTo(id, a.auth));
  for (const url of ['/api/auth/me', '/api/audio', `/api/audio/${id}/stream`, `/api/audio/${id}/link`]) {
    expect((await get(url, `Bearer ${ticket}`)).status).toBe(401);
  }
  expect((await get(`/api/audio/${id}/play?ticket=${a.auth.slice(7)}`)).status).toBe(401);
});

test('signing out ends the links made with that login, and only those', async () => {
  const a = await signUp(ctx.app);
  const id = await addTrack(a.auth);
  const again = await request(ctx.app).post('/api/auth/login').send({ email: a.email, password: a.password });
  const [mine, other] = [await linkTo(id, a.auth), await linkTo(id, `Bearer ${again.body.data.token}`)];
  await request(ctx.app).post('/api/auth/logout').set('Authorization', a.auth).expect(200);
  expect((await get(mine)).status).toBe(401);
  expect((await get(other)).status).toBe(200);
});

test('a link stops working after 12 hours, or with the login if that is sooner', async () => {
  const a = await signUp(ctx.app);
  const id = await addTrack(a.auth);
  const now = Date.now() / 1000;
  const life = jwt.decode(ticketIn(await linkTo(id, a.auth))) as jwt.JwtPayload;
  expect(Math.abs(life.exp! - now - 12 * 3600)).toBeLessThan(10);

  const login = jwt.decode(a.auth.slice(7)) as jwt.JwtPayload;
  const exp = Math.floor(now) + 60;
  const nearlyOver = `Bearer ${sign({ id: login.id, jti: login.jti, exp })}`;
  expect((jwt.decode(ticketIn(await linkTo(id, nearlyOver))) as jwt.JwtPayload).exp).toBe(exp);

  const { exp: _exp, ...claims } = life;
  const play = (ticket: string) => get(`/api/audio/${id}/play?ticket=${ticket}`);
  expect((await play(sign({ ...claims, exp: Math.floor(now) + 60 }))).status).toBe(200);
  expect((await play(sign({ ...claims, exp: Math.floor(now) - 1 }))).status).toBe(401);
});

test.each(['', '?ticket=', '?ticket=nonsense', '?ticket=a&ticket=b', '?ticket[a]=b'])(
  'a play address with a missing or senseless ticket is refused (%s)',
  async (query) => {
    const a = await signUp(ctx.app);
    const id = await addTrack(a.auth);
    expect((await get(`/api/audio/${id}/play${query}`)).status).toBe(401);
    expect((await get(`/api/audio/${id}/play${query}`, a.auth)).status).toBe(401);
  }
);

test('no link is given to a track that is gone or has lost its file', async () => {
  const a = await signUp(ctx.app);
  const before = ctx.storedFiles();
  const id = await addTrack(a.auth);
  const url = await linkTo(id, a.auth);
  fs.rmSync(`${ctx.uploadDir}/${ctx.storedFiles().find((f) => !before.includes(f))}`);
  const lost = await get(`/api/audio/${id}/link`, a.auth);
  expect(lost.status).toBe(404);
  expect(lost.body.message).toMatch(/sound.*missing/i);
  await request(ctx.app).delete(`/api/audio/${id}`).set('Authorization', a.auth).expect(200);
  expect((await get(`/api/audio/${id}/link`, a.auth)).status).toBe(404);
  expect((await get(url)).status).toBe(404);
});

test('the web page may load a link, and tickets are left out of the log', async () => {
  const a = await signUp(ctx.app);
  const id = await addTrack(a.auth);
  const url = await linkTo(id, a.auth);
  const lines: string[] = [];
  const write = vi.spyOn(process.stdout, 'write').mockImplementation((text) => lines.push(String(text)) > 0);
  const { server, port } = await startForReal();
  try {
    const res = await fetch(`http://localhost:${port}${url}`, {
      headers: { Origin: 'http://localhost:3000', Range: 'bytes=0-3' },
    });
    expect(res.status).toBe(206);
    expect(res.headers.get('access-control-allow-origin')).toBe('http://localhost:3000');
    await res.arrayBuffer();
    await vi.waitFor(() => expect(lines.join('')).toContain(`/api/audio/${id}/play`));
  } finally {
    write.mockRestore();
    server.close();
  }
  expect(lines.join('')).not.toContain('ticket');
});

test('a player that stops a download part way is not logged as an error', async () => {
  const a = await signUp(ctx.app);
  const big = await upload(ctx.app, a.auth, {}, { data: wav(BIG) });
  const url = await linkTo(big.body.data._id, a.auth);
  const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const quiet = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
  const { server, port } = await startForReal();
  try {
    const closed = new Promise((resolve) => server.on('request', (_req, res) => res.on('close', resolve)));
    const req = http.get({ port, path: url }, (res) => res.pause());
    req.on('error', () => undefined);
    await new Promise((resolve) => req.on('response', resolve));
    req.destroy();
    await closed;
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(logged).not.toHaveBeenCalled();
  } finally {
    logged.mockRestore();
    quiet.mockRestore();
    server.close();
  }
});
