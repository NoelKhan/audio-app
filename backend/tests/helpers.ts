import fs from 'fs';
import os from 'os';
import path from 'path';

import type { Application } from 'express';
import mongoose from 'mongoose';
import request from 'supertest';

export interface TestApp {
  app: Application;
  uploadDir: string;
  storedFiles: () => string[];
}

/** Starts the real app on its own database and upload folder, and cleans both up afterwards. Settings are read when the app loads. */
export const setupApp = (dbName: string, settings: Record<string, string> = {}): TestApp => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audio-app-'));
  const uploadDir = path.join(dir, 'uploads');
  process.env.UPLOAD_PATH = uploadDir;
  process.env.MAX_FILE_SIZE = '200000';
  process.env.JWT_SECRET = 'a-secret-used-only-by-the-tests-0123456789';
  process.env.NODE_ENV = 'test';
  // Every test comes from one address, so the normal limits would stop the tests themselves.
  Object.assign(process.env, { SIGN_IN_LIMIT: '1000', SIGN_UP_LIMIT: '1000' }, settings);

  const ctx = {
    uploadDir,
    storedFiles: () => (fs.existsSync(uploadDir) ? fs.readdirSync(uploadDir) : []),
  } as TestApp;

  beforeAll(async () => {
    const { createApp } = await import('../src/app');
    ctx.app = createApp();
    await mongoose.connect(process.env.TEST_MONGO_URI!, { dbName });
    await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  });
  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return ctx;
};

let counter = 0;
export const signUp = async (app: Application, name = 'user') => {
  counter += 1;
  const username = `${name}${counter}`;
  const email = `${username}@example.com`;
  const password = 'correct-horse';
  const res = await request(app).post('/api/auth/register').send({ username, email, password });
  if (res.status !== 201) {
    throw new Error(`register failed: ${res.status} ${res.text}`);
  }
  return { id: res.body.data._id as string, auth: `Bearer ${res.body.data.token}`, username, email, password };
};

/** A valid one-tenth-second silent WAV. */
export const wav = (samples = 800): Buffer => {
  const b = Buffer.alloc(44 + samples * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + samples * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(8000, 24);
  b.writeUInt32LE(16000, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(samples * 2, 40);
  return b;
};

/** Silent MP3 frames, each starting with this header and as long as it says. */
export const mp3 = (header = 0xfffb9000, length = 417, frames = 3): Buffer => {
  const frame = Buffer.alloc(length);
  frame.writeUInt32BE(header, 0);
  return Buffer.concat(Array<Buffer>(frames).fill(frame));
};

/** An ID3 tag, as music shops put in front of the sound, holding this many bytes. */
export const id3 = (bytes: number): Buffer => {
  const size = [21, 14, 7, 0].map((shift) => (bytes >> shift) & 0x7f);
  return Buffer.concat([Buffer.from([0x49, 0x44, 0x33, 4, 0, 0, ...size]), Buffer.alloc(bytes, 'x')]);
};

/** The start of a file in each format, which is all the server looks at. */
export const SAMPLES = {
  'audio/mpeg': mp3(),
  'audio/wav': wav(),
  'audio/ogg': Buffer.concat([Buffer.from('OggS'), Buffer.alloc(60)]),
  'audio/mp4': Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypM4A '), Buffer.alloc(60)]),
  'audio/flac': Buffer.concat([Buffer.from('fLaC'), Buffer.alloc(60)]),
};

export const upload = (
  app: Application,
  auth: string,
  fields: Record<string, string> = {},
  file: { data?: Buffer; filename?: string; contentType?: string } = {}
) => {
  const req = request(app).post('/api/audio/upload').set('Authorization', auth);
  Object.entries(fields).forEach(([k, v]) => req.field(k, v));
  return req.attach('audio', file.data ?? wav(), {
    filename: file.filename ?? 'song.wav',
    contentType: file.contentType ?? 'audio/wav',
  });
};
