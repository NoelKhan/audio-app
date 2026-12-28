import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Home from '@/app/page';
import { AuthProvider } from '@/contexts/AuthContext';

// jsdom cannot decode sound, so only the length reader is replaced.
vi.mock('@/lib/duration', () => ({ readDuration: async () => 61 }));

type Track = { _id: string; title: string; artist?: string; duration: number; mimeType: string };
const song = (n: number): Track => ({
  _id: `t${n}`,
  title: `Song ${n}`,
  artist: 'Me',
  duration: 65,
  mimeType: 'audio/wav',
});

/** A stand-in for the server that keeps its own list, so the page must really call it. */
let tracks: Track[];
let calls: { method: string; path: string; auth: string | null; body: unknown }[];
let failWith: { method: string; status: number; message: string } | null;

beforeEach(() => {
  tracks = [];
  calls = [];
  failWith = null;
  localStorage.clear();
  URL.createObjectURL = vi.fn(() => 'blob:song');
  URL.revokeObjectURL = vi.fn();
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    const path = new URL(url).pathname;
    const method = init.method ?? 'GET';
    const auth = new Headers(init.headers).get('Authorization');
    calls.push({ method, path, auth, body: init.body });
    const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
    if (path === '/api/auth/login')
      return json(200, { data: { _id: 'u', username: 'sam', email: 's@example.com', token: 'tok' } });
    if (auth !== 'Bearer tok') return json(401, { message: 'Not authorized, no token' });
    if (failWith?.method === method && path !== '/api/auth/me')
      return json(failWith.status, { message: failWith.message });
    if (path === '/api/auth/me') return json(200, { data: { _id: 'u', username: 'sam', email: 's@example.com' } });
    if (path.endsWith('/stream')) return new Response('sound', { status: 200 });
    if (method === 'DELETE') {
      tracks = tracks.filter((t) => !path.endsWith(t._id));
      return json(200, {});
    }
    if (method === 'POST') {
      const form = init.body as FormData;
      const track = { ...song(9), title: String(form.get('title')), duration: Number(form.get('duration')) };
      tracks = [track, ...tracks];
      return json(201, { data: track });
    }
    return json(200, { data: tracks });
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const open = (signedIn = true) => {
  if (signedIn) localStorage.setItem('token', 'tok');
  render(<Home />, { wrapper: AuthProvider });
  return userEvent.setup();
};

test('a visitor is asked to sign in, and sees the library after doing so', async () => {
  tracks = [song(1)];
  const user = open(false);
  await user.click(await screen.findByRole('button', { name: 'Sign in' }));
  await user.type(screen.getByLabelText('Email'), 's@example.com');
  await user.type(screen.getByLabelText('Password'), 'password');
  await user.click(screen.getByRole('button', { name: 'Login' }));
  expect(await screen.findByText('Song 1')).toBeTruthy();
});

test('an empty library says so instead of showing sample songs', async () => {
  open();
  expect(await screen.findByText(/no tracks yet/i)).toBeTruthy();
});

test('uploading sends the file with its name and length, then lists it', async () => {
  const user = open();
  await screen.findByText(/no tracks yet/i);
  await user.upload(screen.getByLabelText('Upload audio'), new File(['x'], 'Night drive.wav', { type: 'audio/wav' }));
  expect(await screen.findByText('Night drive')).toBeTruthy();
  expect(screen.getByText('1:01')).toBeTruthy();
  const sent = calls.find((c) => c.path === '/api/audio/upload')!.body as FormData;
  expect((sent.get('audio') as File).name).toBe('Night drive.wav');
});

test("a refused upload shows the server's reason", async () => {
  const user = open();
  await screen.findByText(/no tracks yet/i);
  failWith = { method: 'POST', status: 413, message: 'File too large' };
  await user.upload(screen.getByLabelText('Upload audio'), new File(['x'], 'big.wav', { type: 'audio/wav' }));
  expect((await screen.findByRole('alert')).textContent).toContain('File too large');
});

test('playing a track fetches it with the login, and the next one follows when it ends', async () => {
  tracks = [song(1), song(2)];
  const user = open();
  await user.click(await screen.findByRole('button', { name: 'Play Song 1' }));
  const player = (await screen.findByLabelText('Now playing: Song 1')) as HTMLAudioElement;
  expect(player.src).toBe('blob:song');
  expect(calls).toContainEqual(expect.objectContaining({ path: '/api/audio/t1/stream', auth: 'Bearer tok' }));
  player.dispatchEvent(new Event('ended'));
  expect(await screen.findByLabelText('Now playing: Song 2')).toBeTruthy();
});

test('deleting asks first, then removes the track from the server and the page', async () => {
  tracks = [song(1)];
  const confirm = vi.fn(() => false);
  vi.stubGlobal('confirm', confirm);
  const user = open();
  await user.click(await screen.findByRole('button', { name: 'Delete Song 1' }));
  expect(tracks).toHaveLength(1);
  confirm.mockReturnValue(true);
  await user.click(screen.getByRole('button', { name: 'Delete Song 1' }));
  await waitFor(() => expect(screen.queryByText('Song 1')).toBeNull());
  expect(tracks).toHaveLength(0);
});

test('an expired login goes back to the sign-in screen', async () => {
  const user = open();
  await screen.findByText(/no tracks yet/i);
  failWith = { method: 'POST', status: 401, message: 'Not authorized, invalid token' };
  await user.upload(screen.getByLabelText('Upload audio'), new File(['x'], 'a.wav', { type: 'audio/wav' }));
  expect(await screen.findByRole('button', { name: 'Sign in' })).toBeTruthy();
  expect(localStorage.getItem('token')).toBeNull();
});
