import { createApp } from '../src/app';
import { maxStoragePerUser } from '../src/config/env';

describe('JWT_SECRET', () => {
  const saved = process.env.JWT_SECRET;
  afterEach(() => {
    process.env.JWT_SECRET = saved;
  });

  test.each([
    ['missing', undefined],
    ['the old example value', 'your-super-secret-jwt-key-change-this-in-production'],
    ['too short', 'secret'],
  ])('the server refuses to start when it is %s', (_name, value) => {
    if (value === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = value;
    }
    expect(() => createApp()).toThrow(/JWT_SECRET/);
  });
});

test.each(['', '0', '-5', 'lots', 'Infinity'])(
  'a limit set to "%s" falls back to the default, not to no limit',
  (value) => {
    process.env.MAX_STORAGE_PER_USER = value;
    expect(maxStoragePerUser()).toBe(1_000_000_000);
    delete process.env.MAX_STORAGE_PER_USER;
  }
);
