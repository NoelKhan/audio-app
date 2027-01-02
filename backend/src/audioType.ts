import fs from 'fs/promises';

const WINDOW = 65_536;
// Kilobits a second in MPEG-1 and in MPEG-2/2.5 layer III, by the number in the frame's header.
const BITRATES_1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const BITRATES_2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
const SAMPLE_RATES = [44_100, 48_000, 32_000];

/** The length of the MP3 frame whose header is at this place, or 0 if there is none. */
const mp3Frame = (b: Buffer, at: number): number => {
  if (at + 4 > b.length || b[at] !== 0xff || (b[at + 1] & 0xe6) !== 0xe2) {
    return 0;
  }
  const version = (b[at + 1] >> 3) & 3; // 3 is MPEG-1, 2 is MPEG-2, 0 is MPEG-2.5, 1 is unused
  const kbits = (version === 3 ? BITRATES_1 : BITRATES_2)[b[at + 2] >> 4];
  const rate = SAMPLE_RATES[(b[at + 2] >> 2) & 3];
  if (version === 1 || !kbits || !rate) {
    return 0;
  }
  const slower = { 3: 1, 2: 2, 0: 4 }[version]!;
  const padding = (b[at + 2] >> 1) & 1;
  return Math.floor(((version === 3 ? 144_000 : 72_000) * kbits) / (rate / slower)) + padding;
};

// Two bytes can look like a frame by chance, so a second frame must follow exactly where the first one ends.
const hasMp3 = (b: Buffer): boolean => {
  for (let at = b.indexOf(0xff); at >= 0; at = b.indexOf(0xff, at + 1)) {
    const length = mp3Frame(b, at);
    if (length && mp3Frame(b, at + length)) {
      return true;
    }
  }
  return false;
};

/** The size of the ID3 tag at the start, or 0. Its four size bytes hold seven bits each. */
const id3Size = (b: Buffer): number => {
  if (b.length < 10 || b.toString('latin1', 0, 3) !== 'ID3' || b.subarray(6, 10).some((n) => n > 0x7f)) {
    return 0;
  }
  const footer = b[5] & 0x10 ? 10 : 0;
  return 10 + footer + b.subarray(6, 10).reduce((size, n) => size * 128 + n, 0);
};

/**
 * What kind of audio a file really is, going by its first bytes and not its name. It looks at the start only, so it
 * tells a song from a web page or a program; it does not prove that the rest will play.
 */
export const audioTypeOf = async (file: string): Promise<string | undefined> => {
  const handle = await fs.open(file);
  try {
    const read = async (from: number) => {
      const { buffer, bytesRead } = await handle.read(Buffer.alloc(WINDOW), 0, WINDOW, from);
      return buffer.subarray(0, bytesRead);
    };
    let from = 0;
    let b = await read(0);
    // A few tags can follow one another. More than that is not a song but a way to keep the server reading.
    for (let tags = 0; tags < 5 && id3Size(b); tags += 1) {
      from += id3Size(b);
      b = await read(from);
    }
    const word = (at: number) => b.toString('latin1', at, at + 4);
    if (word(0) === 'RIFF' && word(8) === 'WAVE') {
      return 'audio/wav';
    }
    if (word(0) === 'OggS') {
      return 'audio/ogg';
    }
    if (word(0) === 'fLaC') {
      return 'audio/flac';
    }
    if (word(4) === 'ftyp') {
      return 'audio/mp4';
    }
    return hasMp3(b) ? 'audio/mpeg' : undefined;
  } finally {
    await handle.close();
  }
};
