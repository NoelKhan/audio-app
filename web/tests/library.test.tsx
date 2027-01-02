import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Home from '@/app/page';
import { AuthProvider } from '@/contexts/AuthContext';

// jsdom cannot decode sound, so only the length reader is replaced.
const length = vi.hoisted(() => ({ read: async () => 61 }));
vi.mock('@/lib/duration', () => ({ readDuration: () => length.read() }));

// Short waits between tries, so the tests need not wait as a listener would.
vi.mock('@/lib/retryWaits', () => ({ RETRY_WAITS: [20, 20, 20] }));

// jsdom has no modal dialogs.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};

type Track = {
  _id: string;
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  duration: number;
  mimeType: string;
};
const song = (n: number): Track => ({
  _id: `t${n}`,
  title: `Song ${n}`,
  artist: 'Me',
  duration: 65,
  mimeType: 'audio/wav',
});

/** A stand-in for the server that keeps its own list, so the page must really call it. */
let tracks: Track[];
/** How many play links were given out; each is different. */
let links: number;
/** When set, asking for a link finds no server. */
let offline: boolean;
let calls: { method: string; path: string; auth: string | null; body: unknown; keepalive?: boolean }[];
/** When set, matching calls wait until it is released. */
let hold: { match: (method: string, path: string) => boolean; until: Promise<void> } | null;
let failWith: { method: string; status: number; message: string; path?: string } | null;

beforeEach(() => {
  tracks = [];
  calls = [];
  failWith = null;
  hold = null;
  length.read = async () => 61;
  localStorage.clear();
  links = 0;
  offline = false;
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    const path = new URL(url).pathname;
    const method = init.method ?? 'GET';
    const auth = new Headers(init.headers).get('Authorization');
    calls.push({ method, path, auth, body: init.body, keepalive: init.keepalive });
    if (hold?.match(method, path)) await hold.until;
    if (offline && path.endsWith('/link')) throw new TypeError('Failed to fetch');
    init.signal?.throwIfAborted(); // As the real fetch does.
    const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
    if (path === '/api/auth/login' || path === '/api/auth/register')
      return json(200, { data: { _id: 'u', username: 'sam', email: 's@example.com', token: 'tok' } });
    if (auth !== 'Bearer tok') return json(401, { message: 'Not authorized, no token' });
    if (failWith?.method === method && path !== '/api/auth/me' && path.endsWith(failWith.path ?? ''))
      return json(failWith.status, { message: failWith.message });
    if (path === '/api/auth/me') return json(200, { data: { _id: 'u', username: 'sam', email: 's@example.com' } });
    if (path.endsWith('/link')) {
      links += 1;
      return json(200, { data: { url: `${path.replace('/link', '/play')}?ticket=${links}` } });
    }
    if (method === 'DELETE') {
      tracks = tracks.filter((t) => !path.endsWith(t._id));
      return json(200, {});
    }
    if (path === '/api/auth/logout') return json(200, {});
    if (method === 'PUT') {
      const track = { ...tracks.find((t) => path.endsWith(t._id))!, ...JSON.parse(String(init.body)) };
      tracks = tracks.map((t) => (t._id === track._id ? track : t));
      return json(200, { data: track });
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

test('playing a track asks for a link with the login, and the next one follows when it ends', async () => {
  tracks = [song(1), song(2)];
  const user = open();
  await user.click(await screen.findByRole('button', { name: 'Play Song 1' }));
  const player = (await screen.findByLabelText('Now playing: Song 1')) as HTMLAudioElement;
  // The browser loads the sound from the link itself, in pieces, so it starts before the whole file is here.
  expect(player.src).toBe('http://localhost:5001/api/audio/t1/play?ticket=1');
  expect(player.crossOrigin).toBe('anonymous'); // Without it the browser refuses sound from another address.
  expect(calls).toContainEqual(expect.objectContaining({ path: '/api/audio/t1/link', auth: 'Bearer tok' }));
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

/** Holds the calls that match until the returned function is called. */
const holdCalls = (match: (method: string, path: string) => boolean) => {
  let release = () => {};
  hold = { match, until: new Promise<void>((resolve) => (release = resolve)) };
  return () => act(async () => release());
};
const file = (name: string) => new File(['x'], name, { type: 'audio/wav' });
const uploadsSent = () => calls.filter((c) => c.path === '/api/audio/upload').length;

test('signing out stops the rest of a batch, so it cannot reach the next account', async () => {
  const user = open();
  await screen.findByText(/no tracks yet/i);
  const release = holdCalls((_m, path) => path.endsWith('/upload'));
  await user.upload(screen.getByLabelText('Upload audio'), [file('one.wav'), file('two.wav')]);
  await waitFor(() => expect(uploadsSent()).toBe(1));
  await user.click(screen.getByRole('button', { name: 'Sign out' }));
  localStorage.setItem('token', 'tok'); // Someone signs in on the same tab.
  await release();
  await new Promise((r) => setTimeout(r, 50));
  expect(uploadsSent()).toBe(1);
});

test('signing out in another tab signs this one out too', async () => {
  open();
  await screen.findByText(/no tracks yet/i);
  localStorage.removeItem('token');
  act(() => void window.dispatchEvent(new StorageEvent('storage', { key: 'token', newValue: null })));
  expect(await screen.findByRole('button', { name: 'Sign in' })).toBeTruthy();
});

test('signing out while a track loads does not play it', async () => {
  tracks = [song(1)];
  const user = open();
  const release = holdCalls((_m, path) => path.endsWith('/link'));
  await user.click(await screen.findByRole('button', { name: 'Play Song 1' }));
  await user.click(screen.getByRole('button', { name: 'Sign out' }));
  await release();
  await new Promise((r) => setTimeout(r, 50));
  expect(document.querySelector('audio')).toBeNull();
});

test('a track deleted while it loads does not start playing', async () => {
  tracks = [song(1)];
  vi.stubGlobal('confirm', () => true);
  const user = open();
  const release = holdCalls((_m, path) => path.endsWith('/link'));
  await user.click(await screen.findByRole('button', { name: 'Play Song 1' }));
  await user.click(screen.getByRole('button', { name: 'Delete Song 1' }));
  await waitFor(() => expect(screen.queryByText('Song 1')).toBeNull());
  await release();
  expect(screen.queryByLabelText(/now playing/i)).toBeNull();
});

test('deleting one track leaves another that has since started playing', async () => {
  tracks = [song(1), song(2)];
  vi.stubGlobal('confirm', () => true);
  const user = open();
  await user.click(await screen.findByRole('button', { name: 'Play Song 1' }));
  await screen.findByLabelText('Now playing: Song 1');
  const release = holdCalls((method) => method === 'DELETE');
  await user.click(screen.getByRole('button', { name: 'Delete Song 1' }));
  await user.click(screen.getByRole('button', { name: 'Play Song 2' }));
  await screen.findByLabelText('Now playing: Song 2');
  await release();
  await waitFor(() => expect(screen.queryByText('Song 1')).toBeNull());
  expect(screen.getByLabelText('Now playing: Song 2')).toBeTruthy();
});

test('a library that fails to load blocks uploads until a retry works', async () => {
  tracks = [song(1)];
  failWith = { method: 'GET', status: 500, message: 'Something went wrong on the server' };
  const user = open();
  const retry = await screen.findByRole('button', { name: 'Try again' });
  expect((screen.getByLabelText('Upload audio') as HTMLInputElement).disabled).toBe(true);
  failWith = null;
  await user.click(retry);
  expect(await screen.findByText('Song 1')).toBeTruthy();
  expect((screen.getByLabelText('Upload audio') as HTMLInputElement).disabled).toBe(false);
});

test('playing a track during an upload does not hide the upload', async () => {
  tracks = [song(1)];
  const user = open();
  await screen.findByText('Song 1');
  const release = holdCalls((_m, path) => path.endsWith('/upload'));
  await user.upload(screen.getByLabelText('Upload audio'), file('one.wav'));
  await user.click(screen.getByRole('button', { name: 'Play Song 1' }));
  await screen.findByLabelText('Now playing: Song 1');
  expect(screen.getByText('Uploading one.wav…')).toBeTruthy();
  expect((screen.getByLabelText('Upload audio') as HTMLInputElement).disabled).toBe(true);
  await release();
  expect(await screen.findByText('one')).toBeTruthy();
});

const otherTab = (token: string | null) => {
  if (token) localStorage.setItem('token', token);
  else localStorage.removeItem('token');
  act(() => void window.dispatchEvent(new StorageEvent('storage', { key: 'token', newValue: token })));
};
const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 50)));

test('signing out while a length is read sends nothing to the next account', async () => {
  const user = open();
  await screen.findByText(/no tracks yet/i);
  let release = (_seconds: number) => {};
  length.read = () => new Promise((r) => (release = r));
  await user.upload(screen.getByLabelText('Upload audio'), file('one.wav'));
  await user.click(screen.getByRole('button', { name: 'Sign out' }));
  localStorage.setItem('token', 'tok');
  release(1);
  await settle();
  expect(uploadsSent()).toBe(0);
});

test('a slow track does not replace one chosen after it', async () => {
  tracks = [song(1), song(2)];
  const user = open();
  const release = holdCalls((_m, path) => path.endsWith('/t1/link'));
  await user.click(await screen.findByRole('button', { name: 'Play Song 1' }));
  await user.click(screen.getByRole('button', { name: 'Play Song 2' }));
  await screen.findByLabelText('Now playing: Song 2');
  await release();
  await settle();
  expect(screen.getByLabelText('Now playing: Song 2')).toBeTruthy();
});

test('deleting a track does not cancel a different one that is loading', async () => {
  tracks = [song(1), song(2)];
  vi.stubGlobal('confirm', () => true);
  const user = open();
  const release = holdCalls((_m, path) => path.endsWith('/t2/link'));
  await user.click(await screen.findByRole('button', { name: 'Play Song 2' }));
  await user.click(screen.getByRole('button', { name: 'Delete Song 1' }));
  await waitFor(() => expect(screen.queryByText('Song 1')).toBeNull());
  await release();
  expect(await screen.findByLabelText('Now playing: Song 2')).toBeTruthy();
});

test('a track ending does not override the one already asked for, and Next moves on from it', async () => {
  tracks = [song(1), song(2), song(3), song(4)];
  const user = open();
  await user.click(await screen.findByRole('button', { name: 'Play Song 1' }));
  const player = await screen.findByLabelText('Now playing: Song 1');
  const release = holdCalls((_m, path) => path.endsWith('/t3/link'));
  await user.click(screen.getByRole('button', { name: 'Play Song 3' }));
  act(() => void player.dispatchEvent(new Event('ended')));
  await settle();
  expect(calls.filter((c) => c.path.endsWith('/link')).map((c) => c.path)).toEqual([
    '/api/audio/t1/link',
    '/api/audio/t3/link',
  ]);
  await user.click(screen.getByRole('button', { name: 'Next track' }));
  expect(await screen.findByLabelText('Now playing: Song 4')).toBeTruthy();
  await release();
});

test('the sign-in form is empty again after signing out', async () => {
  const user = open(false);
  await user.click(await screen.findByRole('button', { name: 'Sign in' }));
  await user.type(screen.getByLabelText('Email'), 's@example.com');
  await user.type(screen.getByLabelText('Password'), 'password');
  await user.click(screen.getByRole('button', { name: 'Login' }));
  await user.click(await screen.findByRole('button', { name: 'Sign out' }));
  await user.click(await screen.findByRole('button', { name: 'Sign in' }));
  expect((screen.getByLabelText('Email') as HTMLInputElement).value).toBe('');
  expect((screen.getByLabelText('Password') as HTMLInputElement).value).toBe('');
});

test.each(['Sign in', 'Create an account'])(
  'the "%s" form is a dialog with focus inside and a named close button',
  async (name) => {
    const user = open(false);
    await user.click(await screen.findByRole('button', { name }));
    const dialog = screen.getByRole('dialog');
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.tagName).toBe('INPUT');
    act(() => void dialog.dispatchEvent(new Event('cancel', { cancelable: true })));
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name }));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  }
);

test.each(['Sign in', 'Create an account'])(
  'signing in from another tab opens the library here and closes the "%s" form for good',
  async (name) => {
    tracks = [song(1)];
    const user = open(false);
    await user.click(await screen.findByRole('button', { name }));
    otherTab('tok');
    expect(await screen.findByText('Song 1')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  }
);

const signIn = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(await screen.findByRole('button', { name: 'Sign in' }));
  await user.type(screen.getByLabelText('Email'), 's@example.com');
  await user.type(screen.getByLabelText('Password'), 'password{Enter}');
};

test('closing the sign-in form cancels the sign-in', async () => {
  const user = open(false);
  const release = holdCalls((_m, path) => path === '/api/auth/login');
  await signIn(user);
  await user.click(screen.getByRole('button', { name: 'Close' }));
  await release();
  await settle();
  expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull();
  expect(localStorage.getItem('token')).toBeNull();
});

test('closing the sign-up form cancels signing in to the new account', async () => {
  const user = open(false);
  const release = holdCalls((_m, path) => path === '/api/auth/register');
  await user.click(await screen.findByRole('button', { name: 'Create an account' }));
  await user.type(screen.getByLabelText('Username'), 'sam');
  await user.type(screen.getByLabelText('Email'), 's@example.com');
  await user.type(screen.getByLabelText('Password'), 'password');
  await user.type(screen.getByLabelText('Confirm Password'), 'password{Enter}');
  await user.click(screen.getByRole('button', { name: 'Close' }));
  await release();
  await settle();
  expect(calls.some((c) => c.path === '/api/auth/register')).toBe(true);
  expect(localStorage.getItem('token')).toBeNull();
});

test('a late refusal of an old login does not end a sign-in made since', async () => {
  const user = open(false);
  await screen.findByRole('button', { name: 'Sign in' });
  const release = holdCalls((_m, path) => path === '/api/auth/me');
  otherTab('expired');
  await signIn(user);
  await screen.findByRole('button', { name: 'Sign out' });
  await release();
  await settle();
  expect(screen.getByRole('button', { name: 'Sign out' })).toBeTruthy();
});

test('signing in never sends a saved login along', async () => {
  const user = open(false);
  await user.click(await screen.findByRole('button', { name: 'Sign in' }));
  localStorage.setItem('token', 'tok');
  await user.type(screen.getByLabelText('Email'), 's@example.com');
  await user.type(screen.getByLabelText('Password'), 'password{Enter}');
  await screen.findByRole('button', { name: 'Sign out' });
  expect(calls.find((c) => c.path === '/api/auth/login')!.auth).toBeNull();
});

test('a late answer about a saved login does not sign the user back in', async () => {
  const release = holdCalls((_m, path) => path === '/api/auth/me');
  open();
  await waitFor(() => expect(calls).toHaveLength(1));
  otherTab(null);
  await release();
  await settle();
  expect(await screen.findByRole('button', { name: 'Sign in' })).toBeTruthy();
});

test('a refusal of an old login leaves a newer one alone', async () => {
  tracks = [song(1)];
  const user = open();
  await screen.findByText('Song 1');
  const release = holdCalls((_m, path) => path.endsWith('/link'));
  failWith = { method: 'GET', status: 401, message: 'Not authorized, invalid token' };
  await user.click(screen.getByRole('button', { name: 'Play Song 1' }));
  localStorage.setItem('token', 'newer');
  await release();
  await settle();
  expect(localStorage.getItem('token')).toBe('newer');
});

test('signing out cancels the login on the server too', async () => {
  const user = open();
  await user.click(await screen.findByRole('button', { name: 'Sign out' }));
  // keepalive lets the request finish even when the tab is closed straight after.
  expect(calls.find((c) => c.path === '/api/auth/logout')).toMatchObject({
    method: 'POST',
    auth: 'Bearer tok',
    keepalive: true,
  });
  expect(localStorage.getItem('token')).toBeNull();
});

test('signing out works at once even when the server never answers', async () => {
  hold = { match: (_m, path) => path === '/api/auth/logout', until: new Promise(() => {}) };
  const user = open();
  await user.click(await screen.findByRole('button', { name: 'Sign out' }));
  expect(await screen.findByRole('button', { name: 'Sign in' })).toBeTruthy();
  expect(localStorage.getItem('token')).toBeNull();
});

const startEditing = async () => {
  tracks = [{ ...song(1), album: 'First', genre: 'House' }, song(2)];
  const user = open();
  await user.click(await screen.findByRole('button', { name: 'Edit Song 1' }));
  return user;
};
const retype = async (user: ReturnType<typeof userEvent.setup>, label: string, value: string) => {
  await user.clear(screen.getByLabelText(label));
  if (value) await user.type(screen.getByLabelText(label), value);
};

test("a track's details can be changed", async () => {
  const user = await startEditing();
  expect(screen.getByLabelText<HTMLInputElement>('Album').value).toBe('First');
  await retype(user, 'Title', '  Night drive ');
  await retype(user, 'Artist', '');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('Night drive')).toBeTruthy();
  expect(screen.queryByRole('dialog')).toBeNull();
  const sent = calls.find((c) => c.method === 'PUT')!;
  expect(sent.path).toBe('/api/audio/t1');
  expect(JSON.parse(String(sent.body))).toEqual({ title: 'Night drive', artist: '', album: 'First', genre: 'House' });
  expect(screen.getByText('Song 2')).toBeTruthy();
});

test('renaming the track that is playing renames it in the player, without stopping it', async () => {
  tracks = [song(1)];
  const user = open();
  await user.click(await screen.findByRole('button', { name: 'Play Song 1' }));
  const player = await screen.findByLabelText('Now playing: Song 1');
  await user.click(screen.getByRole('button', { name: 'Edit Song 1' }));
  await retype(user, 'Title', 'Renamed');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByLabelText('Now playing: Renamed')).toBe(player);
});

test('a title of only spaces is not sent', async () => {
  const user = await startEditing();
  await retype(user, 'Title', '   ');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect((await screen.findByRole('alert')).textContent).toMatch(/title/i);
  expect(calls.some((c) => c.method === 'PUT')).toBe(false);
});

test("a refused change shows the server's reason and keeps what was typed", async () => {
  const user = await startEditing();
  failWith = { method: 'PUT', status: 400, message: 'That title is not allowed' };
  await retype(user, 'Title', 'Kept');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('That title is not allowed')).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>('Title').value).toBe('Kept');
});

test('cancelling an edit changes nothing', async () => {
  const user = await startEditing();
  await retype(user, 'Title', 'Never saved');
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByText('Song 1')).toBeTruthy();
  expect(calls.some((c) => c.method === 'PUT')).toBe(false);
});

test('closing the edit form puts the keyboard back on the button that opened it', async () => {
  const user = await startEditing();
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Edit Song 1' }));
});

/** Presses Save, closes the form before the server answers, and opens the next track's form. */
const leaveWhileSaving = async () => {
  let answer = () => {};
  hold = { match: (method) => method === 'PUT', until: new Promise((resolve) => (answer = () => resolve())) };
  const user = await startEditing();
  await retype(user, 'Title', 'Renamed');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  await user.click(screen.getByRole('button', { name: 'Edit Song 2' }));
  await retype(user, 'Artist', 'Typed meanwhile');
  return () => act(async () => answer());
};

test("a late save does not close another track's form", async () => {
  const answer = await leaveWhileSaving();
  await answer();
  expect(await screen.findByText('Renamed')).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>('Artist').value).toBe('Typed meanwhile');
});

test('a save that fails after its form was closed is still reported', async () => {
  const answer = await leaveWhileSaving();
  failWith = { method: 'PUT', status: 500, message: 'boom' };
  await answer();
  expect((await screen.findByRole('alert')).textContent).toBe('“Song 1” was not changed: boom');
  expect(screen.getByLabelText<HTMLInputElement>('Artist').value).toBe('Typed meanwhile');
});

/** What the browser does when a sound fails: code 2 is a lost connection, 3 broken sound, 4 a refused link or unknown format. */
const failAt = (player: HTMLMediaElement, seconds: number, code: number, paused = false) => {
  Object.defineProperties(player, {
    error: { configurable: true, value: { code } },
    paused: { configurable: true, value: paused },
    currentTime: { configurable: true, writable: true, value: seconds },
  });
  act(() => void player.dispatchEvent(new Event('error')));
};
const startSong1 = async () => {
  tracks = [song(1), song(2)];
  const user = open();
  await user.click(await screen.findByRole('button', { name: 'Play Song 1' }));
  const player = (await screen.findByLabelText('Now playing: Song 1')) as HTMLAudioElement;
  return { user, player };
};
const ready = (player: HTMLMediaElement) => act(() => void player.dispatchEvent(new Event('loadedmetadata')));

test.each([2, 4])('a sound that stops (code %i) carries on from the same place with a new link', async (code) => {
  const { player } = await startSong1();
  ready(player);
  failAt(player, 42, code);
  await waitFor(() => expect(player.src).toContain('ticket=2'));
  player.currentTime = 0; // A new address starts at the beginning.
  ready(player);
  expect(player.currentTime).toBe(42);
  expect(player.autoplay).toBe(true);
  expect(screen.queryByRole('alert')).toBeNull();
});

test('a paused sound that needs a new link stays paused', async () => {
  const { player } = await startSong1();
  ready(player);
  failAt(player, 42, 2, true);
  await waitFor(() => expect(player.src).toContain('ticket=2'));
  expect(player.autoplay).toBe(false);
});

test('a sound that fails again at the same place is not asked for over and over', async () => {
  const { player } = await startSong1();
  ready(player);
  failAt(player, 42, 2);
  await waitFor(() => expect(player.src).toContain('ticket=2'));
  ready(player);
  failAt(player, 42, 2);
  expect((await screen.findByRole('alert')).textContent).toMatch(/connection.*Song 1/i);
  await settle();
  expect(links).toBe(2);
});

test.each([
  // Browsers say 4 for anything that goes wrong before the first sound, so the message must not blame only the format.
  ['a sound that never starts', 4, false, /Song 1.*could not be played.*connection.*format/i],
  ['broken sound', 3, true, /cannot play.*Song 1/i],
])('%s is reported, not retried', async (_name, code, started, message) => {
  const { player } = await startSong1();
  if (started) ready(player);
  failAt(player, started ? 42 : 0, code);
  expect((await screen.findByRole('alert')).textContent).toMatch(message);
  await settle();
  expect(links).toBe(1);
});

test('a failure while another track is loading does not bring the old one back', async () => {
  const { user, player } = await startSong1();
  ready(player);
  const release = holdCalls((_m, path) => path.endsWith('/t2/link'));
  await user.click(screen.getByRole('button', { name: 'Play Song 2' }));
  failAt(player, 42, 2);
  await release();
  expect(await screen.findByLabelText('Now playing: Song 2')).toBeTruthy();
  expect(calls.filter((c) => c.path.endsWith('/t1/link'))).toHaveLength(1);
});

test('signing out stops the browser loading the sound', async () => {
  const load = vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  const { user, player } = await startSong1();
  await user.click(screen.getByRole('button', { name: 'Sign out' }));
  await settle();
  expect(player.hasAttribute('src')).toBe(false);
  expect(load).toHaveBeenCalled();
  load.mockRestore();
});

const fire = (player: HTMLMediaElement, name: string) => act(() => void player.dispatchEvent(new Event(name)));
const set = (player: HTMLMediaElement, now: object) =>
  Object.entries(now).forEach(([k, value]) =>
    Object.defineProperty(player, k, { configurable: true, writable: true, value })
  );

test('a short outage is waited out, and playing goes on from where the old sound got to', async () => {
  const { player } = await startSong1();
  ready(player);
  offline = true;
  failAt(player, 42.5, 2);
  // Firefox plays on from what it already has.
  set(player, { currentTime: 43.25 });
  fire(player, 'timeupdate');
  await new Promise((r) => setTimeout(r, 30));
  offline = false;
  await waitFor(() => expect(player.src).toContain('ticket=2'));
  player.currentTime = 0;
  ready(player);
  expect(player.currentTime).toBe(43.25);
  expect(screen.queryByRole('alert')).toBeNull();
});

test('a broken sound that jumps to its end does not count as finished', async () => {
  const { player } = await startSong1();
  ready(player);
  offline = true;
  failAt(player, 42, 2);
  // What Firefox does once it has played all it had.
  set(player, { currentTime: 600, ended: true, paused: true });
  for (const name of ['timeupdate', 'pause', 'ended']) fire(player, name);
  expect((await screen.findByRole('alert')).textContent).toMatch(/reach the server/i);
  offline = false;
  fire(player, 'ended');
  await settle();
  expect(screen.getByLabelText('Now playing: Song 1')).toBeTruthy();
  expect(calls.some((c) => c.path.endsWith('/t2/link'))).toBe(false);
});

test.each(['the track', 'the player'])('after giving up, play on %s goes on from the same place', async (button) => {
  const { user, player } = await startSong1();
  ready(player);
  offline = true;
  failAt(player, 42, 2);
  await screen.findByRole('alert');
  offline = false;
  if (button === 'the track') await user.click(screen.getByRole('button', { name: 'Play Song 1' }));
  else fire(player, 'play');
  await waitFor(() => expect(player.src).toContain('ticket=2'));
  player.currentTime = 0;
  ready(player);
  expect(player.currentTime).toBe(42);
  expect(player.autoplay).toBe(true);
});

test('playing another track after a resume starts it at the beginning', async () => {
  const { user, player } = await startSong1();
  ready(player);
  failAt(player, 42, 2);
  await waitFor(() => expect(player.src).toContain('ticket=2'));
  ready(player);
  await user.click(screen.getByRole('button', { name: 'Play Song 2' }));
  await screen.findByLabelText('Now playing: Song 2');
  player.currentTime = 0;
  ready(player);
  expect(player.currentTime).toBe(0);
});

test('a resumed sound whose new link also fails at once is a lost connection, not a wrong format', async () => {
  const { player } = await startSong1();
  ready(player);
  failAt(player, 42, 2);
  await waitFor(() => expect(player.src).toContain('ticket=2'));
  failAt(player, 0, 4);
  expect((await screen.findByRole('alert')).textContent).toMatch(/connection was lost.*Song 1/i);
  await settle();
  expect(links).toBe(2);
});

test('a resume leaves an unrelated message on the screen', async () => {
  const { user, player } = await startSong1();
  ready(player);
  failWith = { method: 'POST', status: 413, message: 'File too large' };
  await user.upload(screen.getByLabelText('Upload audio'), new File(['x'], 'big.wav', { type: 'audio/wav' }));
  await screen.findByText(/File too large/);
  failAt(player, 42, 2);
  await waitFor(() => expect(player.src).toContain('ticket=2'));
  expect(screen.getByText(/File too large/)).toBeTruthy();
});

test('a sound that broke while another was asked for goes on when the other cannot be played', async () => {
  const { user, player } = await startSong1();
  ready(player);
  const release = holdCalls((_m, path) => path.endsWith('/t2/link'));
  await user.click(screen.getByRole('button', { name: 'Play Song 2' }));
  failAt(player, 42, 2);
  failWith = { method: 'GET', status: 404, message: 'The sound is missing', path: '/t2/link' };
  await release();
  await screen.findByText(/sound is missing/);
  await waitFor(() => expect(player.src).toContain('t1/play?ticket=2'));
  player.currentTime = 0;
  ready(player);
  expect(player.currentTime).toBe(42);
});

test('pausing while a new link is awaited is respected, but not the pause a dead player makes itself', async () => {
  const { player } = await startSong1();
  ready(player);
  const resumeWith = async (events: () => void) => {
    const release = holdCalls((_m, path) => path.endsWith('/link'));
    const before = player.src;
    failAt(player, player.currentTime + 10, 2);
    events();
    await release();
    await waitFor(() => expect(player.src).not.toBe(before));
    ready(player);
    return player.autoplay;
  };
  expect(await resumeWith(() => void fire(player, 'pause'))).toBe(true);
  const pressed = () => {
    player.currentTime += 1; // Still playing what it has, so a pause now is the listener's.
    fire(player, 'timeupdate');
    fire(player, 'pause');
  };
  expect(await resumeWith(pressed)).toBe(false);
  // And play pressed again before the link is here.
  const both = () => {
    pressed();
    fire(player, 'play');
  };
  expect(await resumeWith(both)).toBe(true);
});

test('the playing speed is kept when a sound is picked up again', async () => {
  const { player } = await startSong1();
  ready(player);
  player.playbackRate = 1.5;
  failAt(player, 42, 2);
  await waitFor(() => expect(player.src).toContain('ticket=2'));
  player.playbackRate = 1; // As the browser does for a new address.
  ready(player);
  expect(player.playbackRate).toBe(1.5);
});

test('a live player keeps its sound when the page draws again in strict mode', async () => {
  tracks = [song(1)];
  localStorage.setItem('token', 'tok');
  const page = (
    <StrictMode>
      <AuthProvider>
        <Home />
      </AuthProvider>
    </StrictMode>
  );
  const view = render(page);
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Play Song 1' }));
  const player = (await screen.findByLabelText('Now playing: Song 1')) as HTMLAudioElement;
  view.rerender(page);
  await settle();
  expect(player.src).toContain('/api/audio/t1/play');
});

test("play on a player that never started does not use another track's place", async () => {
  const { user, player } = await startSong1();
  ready(player);
  const release = holdCalls((_m, path) => path.endsWith('/t2/link'));
  await user.click(screen.getByRole('button', { name: 'Play Song 2' }));
  failAt(player, 42, 2);
  await release();
  await screen.findByLabelText('Now playing: Song 2');
  failAt(player, 0, 4);
  await screen.findByRole('alert');
  fire(player, 'play');
  await settle();
  player.currentTime = 0;
  ready(player);
  expect(player.currentTime).toBe(0);
});

const linksAsked = (id: string) => calls.filter((c) => c.path.endsWith(`/${id}/link`)).length;
/** Starts an outage, and ends it once the page has noticed. */
const outageDuring = async (action: () => unknown) => {
  offline = true;
  await action();
  await screen.findByText(/trying again/i);
  offline = false;
};

test('an outage while one track ends does not stop the next one', async () => {
  const { player } = await startSong1();
  ready(player);
  await outageDuring(() => fire(player, 'ended'));
  expect(await screen.findByLabelText('Now playing: Song 2')).toBeTruthy();
  ready(player);
  expect(screen.queryByText(/loading|trying again/i)).toBeNull();
  expect(screen.queryByRole('alert')).toBeNull();
});

test('a track chosen during an outage plays when the server is back, not the old one', async () => {
  const { user, player } = await startSong1();
  ready(player);
  offline = true;
  failAt(player, 42, 2);
  await outageDuring(() => user.click(screen.getByRole('button', { name: 'Play Song 2' })));
  expect(await screen.findByLabelText('Now playing: Song 2')).toBeTruthy();
  await settle();
  expect(player.src).toContain('/t2/play');
});

test('pressing play on the track being retried keeps trying', async () => {
  const { user, player } = await startSong1();
  ready(player);
  offline = true;
  failAt(player, 42, 2, true);
  await outageDuring(() => user.click(screen.getByRole('button', { name: 'Play Song 1' })));
  await waitFor(() => expect(player.src).toContain('ticket=2'));
  ready(player);
  expect(player.currentTime).toBe(42);
  expect(player.autoplay).toBe(true); // It was paused when it broke, but play was pressed since.
});

test('when the chosen track cannot be had either, no old message stays once the first plays again', async () => {
  const { user, player } = await startSong1();
  ready(player);
  offline = true;
  failAt(player, 42, 2);
  await user.click(screen.getByRole('button', { name: 'Play Song 2' }));
  await screen.findByRole('alert'); // Song 2 was given up; Song 1 is tried again.
  offline = false;
  await waitFor(() => expect(player.src).toContain('/t1/play?ticket=2'));
  ready(player);
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
});

test('sound that runs out after the tries were given up is tried once more', async () => {
  const { player } = await startSong1();
  ready(player);
  offline = true;
  failAt(player, 42, 2);
  await screen.findByRole('alert');
  offline = false;
  set(player, { currentTime: 600, ended: true });
  fire(player, 'ended');
  await waitFor(() => expect(player.src).toContain('ticket=2'));
  ready(player);
  expect(player.currentTime).toBe(42);
});

test('moving back while the connection is down is not undone', async () => {
  const { player } = await startSong1();
  ready(player);
  await outageDuring(() => failAt(player, 42, 2));
  player.currentTime = 20;
  fire(player, 'seeking');
  await waitFor(() => expect(player.src).toContain('ticket=2'));
  ready(player);
  expect(player.currentTime).toBe(20);
});

test('a failed upload stays on the screen when the next track starts', async () => {
  const { user, player } = await startSong1();
  failWith = { method: 'POST', status: 413, message: 'File too large' };
  await user.upload(screen.getByLabelText('Upload audio'), new File(['x'], 'big.wav', { type: 'audio/wav' }));
  await screen.findByText(/File too large/);
  ready(player);
  fire(player, 'ended');
  await screen.findByLabelText('Now playing: Song 2');
  ready(player);
  expect(screen.getByText(/File too large/)).toBeTruthy();
});

test('a link the server refuses is not asked for again', async () => {
  tracks = [song(1)];
  const user = open();
  failWith = { method: 'GET', status: 404, message: 'The sound is missing', path: '/link' };
  await user.click(await screen.findByRole('button', { name: 'Play Song 1' }));
  expect((await screen.findByRole('alert')).textContent).toMatch(/sound is missing/);
  await settle();
  expect(linksAsked('t1')).toBe(1);
  expect(screen.queryByText(/loading/i)).toBeNull();
});

test.each(['signing out', 'deleting the track', 'choosing another track'])('%s ends the tries', async (way) => {
  vi.stubGlobal('confirm', () => true);
  const { user, player } = await startSong1();
  ready(player);
  offline = true;
  failAt(player, 42, 2);
  await screen.findByText(/trying again/i);
  const name = { 'signing out': 'Sign out', 'deleting the track': 'Delete Song 1' }[way] ?? 'Play Song 2';
  await user.click(screen.getByRole('button', { name }));
  if (way === 'deleting the track') await waitFor(() => expect(screen.queryByText('Song 1')).toBeNull());
  const asked = linksAsked('t1');
  offline = false;
  await settle();
  expect(linksAsked('t1')).toBe(asked);
});
