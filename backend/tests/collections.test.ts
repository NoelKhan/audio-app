import request from 'supertest';

import { setupApp, signUp, upload } from './helpers';

const ctx = setupApp('collections');

const secretTrack = async () => {
  const owner = await signUp(ctx.app, 'owner');
  const res = await upload(ctx.app, owner.auth, { title: 'Private demo' });
  return res.body.data._id as string;
};
const api = (method: 'get' | 'post' | 'put' | 'delete', url: string, auth: string) =>
  request(ctx.app)[method](url).set('Authorization', auth);

describe('playlists', () => {
  test('hold and list your own tracks', async () => {
    const a = await signUp(ctx.app);
    const track = (await upload(ctx.app, a.auth, { title: 'Mine' })).body.data._id;
    const id = (await api('post', '/api/playlists', a.auth).send({ name: 'P', tracks: [track] })).body.data._id;
    const res = await api('get', `/api/playlists/${id}`, a.auth);
    expect(res.body.data.tracks.map((t: any) => t.title)).toEqual(['Mine']);
  });

  test("cannot be used to read someone else's track", async () => {
    const track = await secretTrack();
    const a = await signUp(ctx.app);
    expect((await api('post', '/api/playlists', a.auth).send({ name: 'P', tracks: [track] })).status).toBe(400);
    const id = (await api('post', '/api/playlists', a.auth).send({ name: 'P' })).body.data._id;
    expect((await api('put', `/api/playlists/${id}`, a.auth).send({ tracks: [track] })).status).toBe(400);
    expect((await api('post', `/api/playlists/${id}/tracks/${track}`, a.auth)).status).toBe(404);
    expect((await api('get', `/api/playlists/${id}`, a.auth)).text).not.toContain('Private demo');
  });

  test('cannot be given to another user', async () => {
    const [a, b] = [await signUp(ctx.app), await signUp(ctx.app)];
    const id = (await api('post', '/api/playlists', a.auth).send({ name: 'P' })).body.data._id;
    await api('put', `/api/playlists/${id}`, a.auth).send({ userId: b.id });
    expect((await api('get', '/api/playlists', b.auth)).body.data).toHaveLength(0);
  });

  test('lose a track when it is deleted', async () => {
    const a = await signUp(ctx.app);
    const track = (await upload(ctx.app, a.auth)).body.data._id;
    await api('post', '/api/playlists', a.auth).send({ name: 'P', tracks: [track] });
    await api('delete', `/api/audio/${track}`, a.auth);
    expect((await api('get', '/api/playlists', a.auth)).body.data[0].tracks).toEqual([]);
    const Playlist = (await import('../src/models/Playlist.model')).default;
    expect(await Playlist.countDocuments({ tracks: track })).toBe(0);
  });
});

describe('projects', () => {
  const part = (audioFileId: string) => ({ id: '1', type: 'audio', name: 'T', audioFileId });

  test("cannot be used to read someone else's track", async () => {
    const track = await secretTrack();
    const a = await signUp(ctx.app);
    expect((await api('post', '/api/projects', a.auth).send({ name: 'P', tracks: [part(track)] })).status).toBe(400);
    const id = (await api('post', '/api/projects', a.auth).send({ name: 'P' })).body.data._id;
    expect((await api('put', `/api/projects/${id}`, a.auth).send({ tracks: [part(track)] })).status).toBe(400);
    expect((await api('get', `/api/projects/${id}`, a.auth)).text).not.toContain('Private demo');
  });

  test('cannot be given to another user', async () => {
    const [a, b] = [await signUp(ctx.app), await signUp(ctx.app)];
    const id = (await api('post', '/api/projects', a.auth).send({ name: 'P' })).body.data._id;
    await api('put', `/api/projects/${id}`, a.auth).send({ userId: b.id });
    expect((await api('get', '/api/projects', b.auth)).body.data).toHaveLength(0);
  });
});

describe.each(['playlists', 'projects'])('%s', (kind) => {
  test('cannot be read, changed or deleted by another user', async () => {
    const [a, b] = [await signUp(ctx.app), await signUp(ctx.app)];
    const url = `/api/${kind}/${(await api('post', `/api/${kind}`, a.auth).send({ name: 'Mine' })).body.data._id}`;
    expect((await api('get', url, b.auth)).status).toBe(404);
    expect((await api('put', url, b.auth).send({ name: 'Taken' })).status).toBe(404);
    expect((await api('delete', url, b.auth)).status).toBe(404);
    expect((await api('get', url, a.auth)).body.data.name).toBe('Mine');
  });

  test("saved before the ownership check still hide someone else's track", async () => {
    const track = await secretTrack();
    const a = await signUp(ctx.app);
    const id = (await api('post', `/api/${kind}`, a.auth).send({ name: 'Old' })).body.data._id;
    const { default: Model } =
      kind === 'playlists' ? await import('../src/models/Playlist.model') : await import('../src/models/Project.model');
    const tracks = kind === 'playlists' ? [track] : [{ id: '1', type: 'audio', name: 'T', audioFileId: track }];
    await (Model as any).updateOne({ _id: id }, { tracks });
    const res = await api('get', `/api/${kind}/${id}`, a.auth);
    expect(res.status).toBe(200);
    expect(res.text).not.toContain('Private demo');
  });
});

test("a list of old playlists hides someone else's track, and so does a change to one", async () => {
  const track = await secretTrack();
  const a = await signUp(ctx.app);
  const id = (await api('post', '/api/playlists', a.auth).send({ name: 'Old' })).body.data._id;
  const { default: Playlist } = await import('../src/models/Playlist.model');
  await Playlist.updateOne({ _id: id }, { tracks: [track] });
  expect((await api('get', '/api/playlists', a.auth)).text).not.toContain('Private demo');
  expect((await api('put', `/api/playlists/${id}`, a.auth).send({ name: 'New' })).text).not.toContain('Private demo');
});

test('a project keeps its parts, without the sound, when a track is deleted', async () => {
  const a = await signUp(ctx.app);
  const [gone, kept] = [(await upload(ctx.app, a.auth)).body.data._id, (await upload(ctx.app, a.auth)).body.data._id];
  const parts = [gone, kept].map((audioFileId, i) => ({ id: `${i}`, type: 'audio', name: 'T', audioFileId }));
  const id = (await api('post', '/api/projects', a.auth).send({ name: 'P', tracks: parts })).body.data._id;
  await api('delete', `/api/audio/${gone}`, a.auth);
  const { tracks } = (await api('get', '/api/projects', a.auth)).body.data[0];
  expect(tracks.map((t: any) => t.audioFileId)).toEqual([undefined, kept]);
  expect((await api('put', `/api/projects/${id}`, a.auth).send({ tracks })).status).toBe(200);
});
