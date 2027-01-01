import http from 'http';
import type { AddressInfo } from 'net';
import net from 'net';

import { setupApp, signUp, upload } from './helpers';

// Bigger than the system's own buffers, so a reader that stops really does hold the download up.
const SIZE = 20_000_000;
const ctx = setupApp('stalled', { MAX_FILE_SIZE: String(SIZE), DOWNLOAD_STALL_MS: '500' });

test('a download that stops being read is ended, so it cannot keep a deleted file on disk', async () => {
  const a = await signUp(ctx.app);
  const id = (await upload(ctx.app, a.auth, {}, { data: Buffer.alloc(SIZE) })).body.data._id;
  const server = http.createServer(ctx.app).listen(0);
  const open = () =>
    new Promise<number>((resolve, reject) => server.getConnections((e, n) => (e ? reject(e) : resolve(n))));
  const socket = net.connect((server.address() as AddressInfo).port);
  socket.on('error', () => undefined);
  socket.pause();
  socket.write(`GET /api/audio/${id}/stream HTTP/1.1\r\nHost: x\r\nAuthorization: ${a.auth}\r\n\r\n`);
  try {
    await vi.waitFor(async () => expect(await open()).toBe(1), { timeout: 2000 });
    await vi.waitFor(async () => expect(await open()).toBe(0), { timeout: 4000, interval: 100 });
  } finally {
    socket.destroy();
    server.close();
  }
});
