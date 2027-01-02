import fs from 'fs';
import http from 'http';
import type { AddressInfo } from 'net';
import net from 'net';
import path from 'path';

import { setupApp, signUp, upload, wav } from './helpers';

// Bigger than the system's own buffers, so a reader that stops really does hold the download up.
const SIZE = 20_000_000;
const ctx = setupApp('stalled', { MAX_FILE_SIZE: String(SIZE), DOWNLOAD_STALL_MS: '500' });

let server: http.Server;
let socket: net.Socket;
beforeEach(() => {
  server = http.createServer(ctx.app).listen(0);
  socket = net.connect((server.address() as AddressInfo).port);
  socket.on('error', () => undefined);
  socket.pause();
});
afterEach(() => {
  socket.destroy();
  server.close();
});

const connections = () =>
  new Promise<number>((resolve, reject) => server.getConnections((e, n) => (e ? reject(e) : resolve(n))));

/** How many times this process has the file open. */
const handles = (file: string): number => {
  const { ino } = fs.statSync(file);
  return Array.from({ length: 1024 }, (_, fd) => fd).filter((fd) => {
    try {
      return fs.fstatSync(fd).ino === ino;
    } catch {
      return false;
    }
  }).length;
};

const stream = (id: string, auth: string) =>
  `GET /api/audio/${id}/stream HTTP/1.1\r\nHost: x\r\nAuthorization: ${auth}\r\n\r\n`;

const bigTrack = async (auth: string) => {
  const before = ctx.storedFiles();
  const id: string = (await upload(ctx.app, auth, {}, { data: wav((SIZE - 44) / 2) })).body.data._id;
  const name = ctx.storedFiles().find((f) => !before.includes(f))!;
  return { id, file: path.join(ctx.uploadDir, name) };
};

test('a download that stops being read is ended, so it cannot keep a deleted file on disk', async () => {
  const a = await signUp(ctx.app);
  const { id, file } = await bigTrack(a.auth);
  socket.write(stream(id, a.auth));
  await vi.waitFor(() => expect(handles(file)).toBe(1), { timeout: 2000 });
  await vi.waitFor(async () => expect(await connections()).toBe(0), { timeout: 4000, interval: 100 });
  await vi.waitFor(() => expect(handles(file)).toBe(0), { timeout: 1000 });
});

test('downloads queued on one connection do not leave files open', async () => {
  const a = await signUp(ctx.app);
  const { id, file } = await bigTrack(a.auth);
  socket.write(stream(id, a.auth).repeat(10));
  await new Promise((resolve) => setTimeout(resolve, 300)); // long enough for the server to open them
  await vi.waitFor(async () => expect(await connections()).toBe(0), { timeout: 4000, interval: 100 });
  await vi.waitFor(() => expect(handles(file)).toBe(0), { timeout: 1000 });
});

test('uploads queued behind a download do not use up the upload places', async () => {
  const a = await signUp(ctx.app);
  const { id } = await bigTrack(a.auth);
  const body = [
    '--b\r\nContent-Disposition: form-data; name="audio"; filename="s.wav"\r\nContent-Type: audio/wav\r\n\r\n',
    'sound\r\n--b--\r\n',
  ].join('');
  const send =
    `POST /api/audio/upload HTTP/1.1\r\nHost: x\r\nAuthorization: ${a.auth}\r\n` +
    `Content-Type: multipart/form-data; boundary=b\r\nContent-Length: ${body.length}\r\n\r\n${body}`;
  socket.write(stream(id, a.auth) + send.repeat(3));
  await new Promise((resolve) => setTimeout(resolve, 300));
  socket.destroy();
  await vi.waitFor(async () => expect(await connections()).toBe(0), { timeout: 4000, interval: 100 });
  await vi.waitFor(async () => expect((await upload(ctx.app, a.auth)).status).toBe(201), {
    timeout: 1500,
    interval: 200,
  });
});
