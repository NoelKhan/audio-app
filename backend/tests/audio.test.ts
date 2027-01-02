import fs from 'fs';
import path from 'path';

import request from 'supertest';

import { id3, SAMPLES, setupApp, signUp, upload, wav } from './helpers';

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

// What a browser sends when the system has no name for the file's type.
test.each([
  ['song.mp3', 'audio/mpeg'],
  ['song.wav', 'audio/wav'],
  ['song.ogg', 'audio/ogg'],
  ['song.m4a', 'audio/mp4'],
  ['LOUD.FLAC', 'audio/flac'],
] as const)('%s sent without a known type is stored as %s', async (filename, stored) => {
  const a = await signUp(ctx.app);
  const res = await upload(
    ctx.app,
    a.auth,
    {},
    { data: SAMPLES[stored], filename, contentType: 'application/octet-stream' }
  );
  expect(res.status).toBe(201);
  expect(res.body.data.mimeType).toBe(stored);
});

test.each([
  ['notes.txt', 'application/octet-stream'],
  ['mp3', 'application/octet-stream'],
  ['page.mp3', 'text/html'],
])('%s sent as %s is refused', async (filename, contentType) => {
  const a = await signUp(ctx.app);
  const before = ctx.storedFiles();
  expect((await upload(ctx.app, a.auth, {}, { filename, contentType })).status).toBe(400);
  expect(ctx.storedFiles()).toEqual(before);
});

test.each([
  ['audio/mp3', 'audio/mpeg'],
  ['audio/x-wav', 'audio/wav'],
  ['audio/wave', 'audio/wav'],
  ['audio/x-flac', 'audio/flac'],
  ['audio/x-m4a', 'audio/mp4'],
  ['application/ogg', 'audio/ogg'], // Firefox's name for it
] as const)('a file sent as %s is stored as %s', async (sent, stored) => {
  const a = await signUp(ctx.app);
  const res = await upload(ctx.app, a.auth, {}, { data: SAMPLES[stored], contentType: sent });
  expect(res.status).toBe(201);
  expect(res.body.data.mimeType).toBe(stored);
});

test('a file with the wrong name is stored as what it really is', async () => {
  const a = await signUp(ctx.app);
  const file = { data: SAMPLES['audio/mpeg'], filename: 'really-an-mp3.wav', contentType: 'audio/wav' };
  const res = await upload(ctx.app, a.auth, {}, file);
  expect(res.status).toBe(201);
  const sound = await request(ctx.app).get(`/api/audio/${res.body.data._id}/stream`).set('Authorization', a.auth);
  expect(sound.headers['content-type']).toBe('audio/mpeg');
});

test.each([
  ['an MP3 behind a large cover picture', Buffer.concat([id3(100_000), SAMPLES['audio/mpeg']]), 'audio/mpeg'],
  ['an MP3 behind two tags', Buffer.concat([id3(50), id3(50), SAMPLES['audio/mpeg']]), 'audio/mpeg'],
  ['an MP3 cut from the middle of a longer one', SAMPLES['audio/mpeg'].subarray(200), 'audio/mpeg'],
  ['an MP3 that starts with padding', Buffer.concat([Buffer.alloc(3000), SAMPLES['audio/mpeg']]), 'audio/mpeg'],
  ['a FLAC behind a tag', Buffer.concat([id3(50), SAMPLES['audio/flac']]), 'audio/flac'],
])('%s is recognised', async (_name, data, stored) => {
  const a = await signUp(ctx.app);
  const res = await upload(ctx.app, a.auth, {}, { data, contentType: 'audio/mpeg' });
  expect(res.status).toBe(201);
  expect(res.body.data.mimeType).toBe(stored);
});

test.each([
  ['a web page', Buffer.from('<!doctype html><script>alert(1)</script>')],
  ['a program', Buffer.concat([Buffer.from('MZ'), Buffer.alloc(500)])],
  ['an empty file', Buffer.alloc(0)],
  ['a tag with nothing behind it', id3(100)],
  ['a tag that claims more than the file holds', id3(1000).subarray(0, 200)],
  ['a RIFF file that is a picture', Buffer.concat([Buffer.from('RIFF\0\0\0\0WEBPVP8 '), Buffer.alloc(100)])],
  ['a stray byte pair that only looks like an MP3', Buffer.from([0xff, 0xfb, 0x90, 0, ...Array(900).fill(1)])],
])('%s called a song is refused and leaves nothing on disk', async (_name, data) => {
  const a = await signUp(ctx.app);
  const before = ctx.storedFiles();
  const res = await upload(ctx.app, a.auth, {}, { data, filename: 'song.mp3', contentType: 'audio/mpeg' });
  expect(res.status).toBe(400);
  expect(ctx.storedFiles()).toEqual(before);
});

test('the stored name takes nothing from the uploaded name', async () => {
  const a = await signUp(ctx.app);
  const res = await upload(ctx.app, a.auth, {}, { filename: 'page.html' });
  expect(res.body.data.fileName).toMatch(/^[0-9a-f-]{36}$/);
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

test("another user cannot change or delete a track, and its owner's file survives", async () => {
  const [a, b] = [await signUp(ctx.app), await signUp(ctx.app)];
  const id = (await upload(ctx.app, a.auth, { title: 'Mine' })).body.data._id;
  const put = await request(ctx.app).put(`/api/audio/${id}`).set('Authorization', b.auth).send({ title: 'Taken' });
  expect(put.status).toBe(404);
  expect((await request(ctx.app).delete(`/api/audio/${id}`).set('Authorization', b.auth)).status).toBe(404);
  const mine = await request(ctx.app).get(`/api/audio/${id}/stream`).set('Authorization', a.auth);
  expect(mine.status).toBe(200);
  expect((await request(ctx.app).get(`/api/audio/${id}`).set('Authorization', a.auth)).body.data.title).toBe('Mine');
});

test('the stored file name cannot be pointed at another file', async () => {
  const [a, b] = [await signUp(ctx.app), await signUp(ctx.app)];
  const mine = (await upload(ctx.app, a.auth)).body.data;
  const theirs = (await upload(ctx.app, b.auth)).body.data;
  const res = await request(ctx.app)
    .put(`/api/audio/${mine._id}`)
    .set('Authorization', a.auth)
    .send({ fileName: theirs.fileName });
  expect(res.body.data.fileName).toBe(mine.fileName);
  await request(ctx.app).delete(`/api/audio/${mine._id}`).set('Authorization', a.auth);
  expect(ctx.storedFiles()).toContain(theirs.fileName);
  expect(ctx.storedFiles()).not.toContain(mine.fileName);
});

test('a missing file gives 404 without revealing the folder', async () => {
  const a = await signUp(ctx.app);
  const track = (await upload(ctx.app, a.auth)).body.data;
  fs.rmSync(path.join(ctx.uploadDir, track.fileName));
  const res = await request(ctx.app).get(`/api/audio/${track._id}/stream`).set('Authorization', a.auth);
  expect(res.status).toBe(404);
  expect(res.text).not.toContain(track.fileName);
});

test('an upload with a flood of extra fields is refused and leaves nothing on disk', async () => {
  const a = await signUp(ctx.app);
  const before = ctx.storedFiles();
  const flood = Object.fromEntries(Array.from({ length: 50 }, (_, i) => [`f${i}`, 'x']));
  expect((await upload(ctx.app, a.auth, flood)).status).toBe(400);
  expect((await upload(ctx.app, a.auth, { artist: 'x'.repeat(20_000) })).status).toBe(400);
  expect(ctx.storedFiles()).toEqual(before);
});

test.each([
  ['duration[a]', '1'],
  ['duration', '-1'],
  ['duration', 'Infinity'],
])('a length sent as %s = %s gives 400', async (field, value) => {
  const a = await signUp(ctx.app);
  expect((await upload(ctx.app, a.auth, { [field]: value })).status).toBe(400);
});

test('a field name with brackets is refused at once instead of building a huge list', async () => {
  const a = await signUp(ctx.app);
  const started = Date.now();
  expect((await upload(ctx.app, a.auth, { 'tags[50000000]': 'x' })).status).toBe(400);
  expect(Date.now() - started).toBeLessThan(500);
});

test('a malformed upload form gives 400', async () => {
  const a = await signUp(ctx.app);
  const res = await request(ctx.app)
    .post('/api/audio/upload')
    .set('Authorization', a.auth)
    .set('Content-Type', 'multipart/form-data')
    .send('x');
  expect(res.status).toBe(400);
});

test('an accented file name is kept as the title', async () => {
  const a = await signUp(ctx.app);
  expect((await upload(ctx.app, a.auth, {}, { filename: 'Café.wav' })).body.data.title).toBe('Café');
});
