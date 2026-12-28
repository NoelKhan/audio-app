import fs from 'fs';
import path from 'path';

import request from 'supertest';

import { setupApp, signUp, upload, wav } from './helpers';

const ctx = setupApp('audio');

test('an uploaded track is listed with its details, for its owner only', async () => {
  const [a, b] = [await signUp(ctx.app), await signUp(ctx.app)];
  const up = await upload(ctx.app, a.auth, { title: 'My song', artist: 'Me', duration: '0.1' });
  expect(up.status).toBe(201);
  const mine = await request(ctx.app).get('/api/audio').set('Authorization', a.auth);
  expect(mine.body.data).toHaveLength(1);
  expect(mine.body.data[0]).toMatchObject({ title: 'My song', artist: 'Me', duration: 0.1 });
  const theirs = await request(ctx.app).get('/api/audio').set('Authorization', b.auth);
  expect(theirs.body.data).toHaveLength(0);
});

test('the server never reveals where a file is stored', async () => {
  const a = await signUp(ctx.app);
  const up = await upload(ctx.app, a.auth);
  expect(up.body.data.filePath).toBeUndefined();
  expect(up.text).not.toContain(ctx.uploadDir);
});

test('changing filePath or fileName cannot make a delete remove another file', async () => {
  const a = await signUp(ctx.app);
  const victim = path.join(path.dirname(ctx.uploadDir), 'victim.txt');
  fs.writeFileSync(victim, 'keep me');
  const id = (await upload(ctx.app, a.auth)).body.data._id;
  await request(ctx.app)
    .put(`/api/audio/${id}`)
    .set('Authorization', a.auth)
    .send({ filePath: victim, fileName: '../victim.txt' });
  const del = await request(ctx.app).delete(`/api/audio/${id}`).set('Authorization', a.auth);
  expect(del.status).toBe(200);
  expect(fs.existsSync(victim)).toBe(true);
});

test('a track cannot be given to another user', async () => {
  const [a, b] = [await signUp(ctx.app), await signUp(ctx.app)];
  const id = (await upload(ctx.app, a.auth)).body.data._id;
  await request(ctx.app).put(`/api/audio/${id}`).set('Authorization', a.auth).send({ userId: b.id, title: 'New name' });
  const res = await request(ctx.app).get(`/api/audio/${id}`).set('Authorization', a.auth);
  expect(res.status).toBe(200);
  expect(res.body.data).toMatchObject({ userId: a.id, title: 'New name' });
});

test('deleting a track removes its record and its file', async () => {
  const a = await signUp(ctx.app);
  const before = ctx.storedFiles();
  const id = (await upload(ctx.app, a.auth)).body.data._id;
  expect(ctx.storedFiles()).toHaveLength(before.length + 1);
  await request(ctx.app).delete(`/api/audio/${id}`).set('Authorization', a.auth);
  expect(ctx.storedFiles()).toEqual(before);
  expect((await request(ctx.app).get(`/api/audio/${id}`).set('Authorization', a.auth)).status).toBe(404);
});

test('uploaded files are not served without a login', async () => {
  const a = await signUp(ctx.app);
  const up = await upload(ctx.app, a.auth);
  for (const url of [`/uploads/audio/${up.body.data.fileName}`, `/uploads/${up.body.data.fileName}`]) {
    expect((await request(ctx.app).get(url)).status).toBe(404);
  }
  expect((await request(ctx.app).get(`/api/audio/${up.body.data._id}/stream`)).status).toBe(401);
});

test('the owner can play a track, whole or in part, and nobody else can', async () => {
  const [a, b] = [await signUp(ctx.app), await signUp(ctx.app)];
  const url = `/api/audio/${(await upload(ctx.app, a.auth)).body.data._id}/stream`;
  const whole = await request(ctx.app).get(url).set('Authorization', a.auth).buffer(true).responseType('blob');
  expect(whole.status).toBe(200);
  expect(whole.headers['content-type']).toBe('audio/wav');
  expect(Buffer.compare(whole.body, wav())).toBe(0);
  const part = await request(ctx.app)
    .get(url)
    .set('Authorization', a.auth)
    .set('Range', 'bytes=0-3')
    .responseType('blob');
  expect(part.status).toBe(206);
  expect(part.body.toString()).toBe('RIFF');
  expect((await request(ctx.app).get(url).set('Authorization', b.auth)).status).toBe(404);
});

test.each([
  ['audio/mp3', 'audio/mpeg'],
  ['audio/x-wav', 'audio/wav'],
  ['audio/wave', 'audio/wav'],
  ['audio/x-flac', 'audio/flac'],
  ['audio/x-m4a', 'audio/mp4'],
])('a file sent as %s is stored as %s', async (sent, stored) => {
  const a = await signUp(ctx.app);
  const res = await upload(ctx.app, a.auth, {}, { contentType: sent });
  expect(res.status).toBe(201);
  expect(res.body.data.mimeType).toBe(stored);
});

test('the stored name does not take its extension from the uploaded name', async () => {
  const a = await signUp(ctx.app);
  const res = await upload(ctx.app, a.auth, {}, { filename: 'page.html' });
  expect(res.body.data.fileName).toMatch(/\.wav$/);
});

test.each([
  ['a file that is not audio', {}, { contentType: 'text/html' }, 400],
  ['tags that are not a list', { tags: '{oops' }, {}, 400],
  ['a tempo out of range', { bpm: '9999' }, {}, 400],
  ['a file over the size limit', {}, { data: Buffer.alloc(200001) }, 413],
])('%s is refused and leaves nothing on disk', async (_name, fields, file, status) => {
  const a = await signUp(ctx.app);
  const before = ctx.storedFiles();
  const res = await upload(ctx.app, a.auth, fields as Record<string, string>, file);
  expect(res.status).toBe(status);
  expect(ctx.storedFiles()).toEqual(before);
});

test('a badly formed id gives 404', async () => {
  const a = await signUp(ctx.app);
  expect((await request(ctx.app).get('/api/audio/not-an-id').set('Authorization', a.auth)).status).toBe(404);
});
