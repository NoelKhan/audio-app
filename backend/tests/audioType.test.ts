import fs from 'fs';
import os from 'os';
import path from 'path';

import { id3, mp3, SAMPLES } from './helpers';
import { audioTypeOf } from '../src/audioType';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audio-type-'));
const file = path.join(dir, 'file');
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

const typeOf = (...parts: Buffer[]) => {
  fs.writeFileSync(file, Buffer.concat(parts));
  return audioTypeOf(file);
};

// A tag too big to read in one go, so the sound is found only by skipping it.
const BIG = 100_000;

const withFooter = (bytes: number): Buffer => {
  const tag = Buffer.concat([id3(bytes), Buffer.alloc(10, '3DI')]);
  tag[5] = 0x10;
  return tag;
};

const apeTag = (bytes: number): Buffer => {
  const header = Buffer.alloc(32);
  header.write('APETAGEX');
  header.writeUInt32LE(2000, 8);
  header.writeUInt32LE(bytes, 12); // Everything after this header
  return Buffer.concat([header, Buffer.alloc(bytes, 'x')]);
};

test.each([
  ['44.1 kHz', 0xfffb9000, 417],
  ['44.1 kHz with padding', 0xfffb9200, 418],
  ['32 kHz', 0xfffb9800, 576],
  ['22.05 kHz', 0xfff39000, 261],
  ['11.025 kHz', 0xffe39000, 522],
])('an MP3 at %s is recognised', async (_name, header, length) => {
  expect(await typeOf(mp3(header, length))).toBe('audio/mpeg');
});

test.each([
  ['two big ID3 tags', Buffer.concat([id3(BIG), id3(BIG)])],
  ['a big APE tag', apeTag(BIG)],
  ['a big ID3 tag with a footer', withFooter(BIG)],
])('the sound is found behind %s', async (_name, tags) => {
  expect(await typeOf(tags, SAMPLES['audio/mpeg'])).toBe('audio/mpeg');
  expect(await typeOf(tags, SAMPLES['audio/flac'])).toBe('audio/flac');
});

test('a WAV in the format for very long recordings is recognised', async () => {
  expect(await typeOf(Buffer.from('RF64\xff\xff\xff\xffWAVEds64', 'latin1'))).toBe('audio/wav');
});

test('a long run of empty tags is refused, so it cannot keep the server reading', async () => {
  expect(await typeOf(...Array<Buffer>(20_000).fill(id3(0)), SAMPLES['audio/mpeg'])).toBeUndefined();
});

test('a tag whose size is not written as a tag size is not skipped', async () => {
  const broken = id3(BIG);
  broken[9] |= 0x80;
  expect(await typeOf(broken, SAMPLES['audio/mpeg'])).toBeUndefined();
});

test.each([
  ['two frames and then something else', Buffer.concat([mp3(0xfffb9000, 417, 2), Buffer.alloc(500, 1)])],
  [
    'frames of different kinds',
    Buffer.concat([mp3(0xfffb9000, 417, 1), mp3(0xfff39000, 261, 1), mp3(0xfffb9000, 417, 1)]),
  ],
])('%s is not taken for an MP3', async (_name, data) => {
  expect(await typeOf(data)).toBeUndefined();
});

test('no file stays open, recognised or not', async () => {
  await typeOf(SAMPLES['audio/wav']);
  const { ino } = fs.statSync(file);
  await typeOf(Buffer.from('not a song'));
  const open = Array.from({ length: 1024 }, (_, fd) => fd).filter((fd) => {
    try {
      return fs.fstatSync(fd).ino === ino;
    } catch {
      return false;
    }
  });
  expect(open).toEqual([]);
});
