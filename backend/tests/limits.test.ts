import http from 'http';
import type { AddressInfo } from 'net';
import net from 'net';

import request from 'supertest';

import { setupApp, signUp, upload, wav } from './helpers';

const TRACK = wav().length;

const ctx = setupApp('limits', {
  SIGN_IN_LIMIT: '3',
  SIGN_UP_LIMIT: '4',
  TRUST_PROXY: '1',
  MAX_STORAGE_PER_USER: String(TRACK * 2),
});

const login = (ip: string, email: string, password: string) =>
  request(ctx.app).post('/api/auth/login').set('X-Forwarded-For', ip).send({ email, password });

const register = (ip: string, username: string) =>
  request(ctx.app)
    .post('/api/auth/register')
    .set('X-Forwarded-For', ip)
    .send({ username, email: `${username}@example.com`, password: 'correct-horse' });

// signUp sends no forwarded address, so these accounts use up one shared allowance of their own.
let a: Awaited<ReturnType<typeof signUp>>;
let b: Awaited<ReturnType<typeof signUp>>;
beforeAll(async () => {
  a = await signUp(ctx.app);
  b = await signUp(ctx.app);
});

describe('sign-in attempts', () => {
  test('after too many wrong passwords even the right one is refused, with a clear message', async () => {
    for (let i = 0; i < 3; i += 1) {
      expect((await login('10.0.0.1', a.email, 'wrong-password')).status).toBe(401);
    }
    const res = await login('10.0.0.1', a.email, a.password);
    expect(res.status).toBe(429);
    expect(res.body).toMatchObject({ success: false, message: expect.stringMatching(/too many/i) });
    expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
  });

  test('trying a different account each time does not get round the limit', async () => {
    for (let i = 0; i < 3; i += 1) {
      await login('10.0.0.2', `nobody${i}@example.com`, 'wrong-password');
    }
    expect((await login('10.0.0.2', 'nobody9@example.com', 'wrong-password')).status).toBe(429);
  });

  test('attempts sent all at once are limited too', async () => {
    const all = await Promise.all(Array.from({ length: 10 }, () => login('10.0.0.3', a.email, 'wrong-password')));
    expect(all.filter((r) => r.status === 401)).toHaveLength(3);
    expect(all.filter((r) => r.status === 429)).toHaveLength(7);
  });

  test('someone else guessing does not lock the owner out', async () => {
    for (let i = 0; i < 4; i += 1) {
      await login('10.0.0.4', a.email, 'wrong-password');
    }
    expect((await login('10.0.0.5', a.email, a.password)).status).toBe(200);
  });

  test('signing in correctly uses up nothing, and does not clear earlier failures', async () => {
    for (let i = 0; i < 5; i += 1) {
      expect((await login('10.0.0.6', a.email, a.password)).status).toBe(200);
    }
    await login('10.0.0.6', b.email, 'wrong-password');
    await login('10.0.0.6', b.email, 'wrong-password');
    await login('10.0.0.6', a.email, a.password);
    await login('10.0.0.6', b.email, 'wrong-password');
    expect((await login('10.0.0.6', b.email, 'wrong-password')).status).toBe(429);
  });

  test('a made-up forwarded address in front of the real one does not get round the limit', async () => {
    for (let i = 0; i < 3; i += 1) {
      await login(`1.2.3.${i}, 10.0.0.7`, a.email, 'wrong-password');
    }
    expect((await login('1.2.3.9, 10.0.0.7', a.email, 'wrong-password')).status).toBe(429);
  });
});

test('one address cannot create accounts without end, and can still sign in', async () => {
  for (let i = 0; i < 4; i += 1) {
    expect((await register('10.0.1.1', `bulk${i}`)).status).toBe(201);
  }
  expect((await register('10.0.1.1', 'bulk9')).status).toBe(429);
  expect((await login('10.0.1.1', 'bulk0@example.com', 'correct-horse')).status).toBe(200);
  expect((await register('10.0.1.2', 'bulk9')).status).toBe(201);
});

describe('storage', () => {
  const clear = async (auth: string) => {
    const list = await request(ctx.app).get('/api/audio').set('Authorization', auth);
    for (const t of list.body.data) {
      await request(ctx.app).delete(`/api/audio/${t._id}`).set('Authorization', auth);
    }
  };
  const count = async (auth: string) =>
    (await request(ctx.app).get('/api/audio').set('Authorization', auth)).body.count as number;

  afterEach(async () => {
    await clear(a.auth);
    await clear(b.auth);
    expect(ctx.storedFiles()).toEqual([]);
  });

  test('a library can be filled exactly, then refuses more until a track is deleted', async () => {
    const first = await upload(ctx.app, a.auth);
    expect((await upload(ctx.app, a.auth)).status).toBe(201);
    const full = await upload(ctx.app, a.auth);
    expect(full.status).toBe(413);
    expect(full.body.message).toMatch(/not enough room/i);
    expect(ctx.storedFiles()).toHaveLength(2);
    expect(await count(a.auth)).toBe(2);

    await request(ctx.app).delete(`/api/audio/${first.body.data._id}`).set('Authorization', a.auth);
    expect((await upload(ctx.app, a.auth)).status).toBe(201);
  });

  test('a file that does not fit in the space left is refused and leaves nothing behind', async () => {
    await upload(ctx.app, a.auth);
    const res = await upload(ctx.app, a.auth, {}, { data: wav(801) });
    expect(res.status).toBe(413);
    expect(ctx.storedFiles()).toHaveLength(1);
    expect(await count(a.auth)).toBe(1);
  });

  test("one user's full library does not affect another's", async () => {
    await upload(ctx.app, a.auth);
    await upload(ctx.app, a.auth);
    expect((await upload(ctx.app, b.auth)).status).toBe(201);
  });

  test('uploads sent together cannot go over the limit', async () => {
    await upload(ctx.app, a.auth);
    await Promise.all(Array.from({ length: 3 }, () => upload(ctx.app, a.auth)));
    expect(await count(a.auth)).toBeLessThanOrEqual(2);
    expect(ctx.storedFiles()).toHaveLength(await count(a.auth));
  });

  test('of two uploads sent together, one is kept when one fits', async () => {
    await upload(ctx.app, a.auth);
    for (let round = 0; round < 10; round += 1) {
      const both = await Promise.all([upload(ctx.app, a.auth), upload(ctx.app, a.auth)]);
      expect(both.map((r) => r.status).sort()).toEqual([201, 413]);
      const kept = both.find((r) => r.status === 201)!.body.data._id;
      await request(ctx.app).delete(`/api/audio/${kept}`).set('Authorization', a.auth);
    }
  });

  test('uploads dropped just as they start do not use up the places', async () => {
    const server = http.createServer(ctx.app).listen(0);
    const { port } = server.address() as AddressInfo;
    for (let i = 0; i < 12; i += 1) {
      const socket = net.connect(port);
      socket.on('error', () => undefined);
      await new Promise((r) => socket.once('connect', r));
      await new Promise((r) =>
        socket.write(
          `POST /api/audio/upload HTTP/1.1\r\nHost: x\r\nAuthorization: ${a.auth}\r\n` +
            'Content-Type: multipart/form-data; boundary=x\r\nContent-Length: 1000\r\n\r\n--x\r\n',
          r
        )
      );
      await new Promise((r) => setTimeout(r, i % 3));
      socket.resetAndDestroy();
    }
    await new Promise((r) => setTimeout(r, 500));
    expect((await upload(ctx.app, a.auth)).status).toBe(201);
    server.close();
  });

  test('only a few uploads can be open at once, and closing them frees the places', async () => {
    const server = http.createServer(ctx.app).listen(0);
    const { port } = server.address() as AddressInfo;
    // Starts a file and never finishes it.
    const open = () => {
      const req = http.request({
        port,
        method: 'POST',
        path: '/api/audio/upload',
        headers: {
          Authorization: a.auth,
          'Content-Type': 'multipart/form-data; boundary=x',
          'Transfer-Encoding': 'chunked',
        },
      });
      req.on('error', () => undefined);
      req.write(
        '--x\r\nContent-Disposition: form-data; name="audio"; filename="a.wav"\r\nContent-Type: audio/wav\r\n\r\nRIFF'
      );
      return req;
    };
    const held = [open(), open(), open()];
    try {
      await vi.waitFor(() => expect(ctx.storedFiles()).toHaveLength(3), { timeout: 5000 });
      const refused = await upload(ctx.app, a.auth);
      expect(refused.status).toBe(429);
      expect(refused.body.message).toMatch(/at a time/i);
      expect((await upload(ctx.app, b.auth)).status).toBe(201);
    } finally {
      held.forEach((r) => r.destroy());
    }
    await vi.waitFor(async () => expect((await upload(ctx.app, a.auth)).status).toBe(201), { timeout: 5000 });
    await vi.waitFor(() => expect(ctx.storedFiles()).toHaveLength(2), { timeout: 5000 });
    server.close();
  });
});
