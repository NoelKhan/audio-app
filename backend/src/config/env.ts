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

export const maxFileSize = (): number => Number(process.env.MAX_FILE_SIZE) || 100_000_000;
