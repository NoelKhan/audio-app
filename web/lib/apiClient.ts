export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

/** Sent on window when the server no longer accepts the saved login. */
export const LOGIN_EXPIRED = 'login-expired';

export const getToken = (): string | null => (typeof window === 'undefined' ? null : localStorage.getItem('token'));
export const setToken = (token: string): void => localStorage.setItem('token', token);
export const removeToken = (): void => localStorage.removeItem('token');

/** mayPass: the same request may well work a little later, as when the server is restarting. */
export class RequestError extends Error {
  constructor(
    message: string,
    readonly mayPass: boolean
  ) {
    super(message);
  }
}

/** keepalive lets a request finish after its page has closed. */
interface Options {
  signal?: AbortSignal;
  keepalive?: boolean;
}

const SIGN_IN_PATHS = ['/api/auth/login', '/api/auth/register'];

const request = async (method: string, path: string, body?: unknown, options: Options = {}): Promise<Response> => {
  const headers: Record<string, string> = {};
  // Signing in needs no saved login, and a wrong password there must not end one.
  const token = SIGN_IN_PATHS.includes(path) ? null : getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      ...options,
      headers,
      body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new RequestError('Cannot reach the server. Is it running?', true);
  }
  if (response.ok) return response;

  // Only the login this request used has expired; a newer one stays.
  if (response.status === 401 && token && token === getToken()) {
    removeToken();
    window.dispatchEvent(new Event(LOGIN_EXPIRED));
  }
  const error = await response.json().catch(() => null);
  const message = error?.message || `The server answered with an error (${response.status})`;
  throw new RequestError(message, response.status >= 500);
};

export const apiClient = {
  get: async <T>(path: string): Promise<T> => (await request('GET', path)).json(),
  post: async <T>(path: string, body: unknown, options?: Options): Promise<T> =>
    (await request('POST', path, body, options)).json(),
  put: async <T>(path: string, body: unknown): Promise<T> => (await request('PUT', path, body)).json(),
  delete: async <T>(path: string): Promise<T> => (await request('DELETE', path)).json(),
};
