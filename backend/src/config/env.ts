import path from 'path';

const EXAMPLE_SECRETS = ['your-super-secret-jwt-key', 'your-super-secret-jwt-key-change-this-in-production'];

/** The key that signs logins. There is no fallback: a known key would let anyone sign in as anyone. */
export const jwtSecret = (): string => {
  const secret = process.env.JWT_SECRET ?? '';
  if (secret.length < 32 || EXAMPLE_SECRETS.includes(secret)) {
    throw new Error('Set JWT_SECRET to a random value of at least 32 characters, e.g. from: openssl rand -hex 32');
  }
  return secret;
};

export const uploadDir = (): string => path.resolve(process.env.UPLOAD_PATH || path.join(__dirname, '../../uploads'));

// A missing or senseless value gives the default, never "no limit".
const positive = (name: string, fallback: number): number => {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

export const maxFileSize = (): number => positive('MAX_FILE_SIZE', 100_000_000);
export const maxStoragePerUser = (): number => positive('MAX_STORAGE_PER_USER', 1_000_000_000);
export const downloadStallMs = (): number => positive('DOWNLOAD_STALL_MS', 60_000);
export const signInLimit = (): number => positive('SIGN_IN_LIMIT', 20);
export const signUpLimit = (): number => positive('SIGN_UP_LIMIT', 20);

/** How many proxies in front of the server to believe about the caller's address. None unless set. */
export const trustedProxies = (): number => Math.floor(positive('TRUST_PROXY', 0));
