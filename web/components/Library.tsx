'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, SkipBack, SkipForward, Trash2, Upload } from 'lucide-react';
import { readDuration } from '@/lib/duration';
import { audioService, type AudioFile } from '@/services/audio.service';

const messageOf = (err: unknown): string => (err instanceof Error ? err.message : 'Something went wrong');

const clock = (seconds: number): string =>
  seconds ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}` : '–';

export default function Library() {
  const [tracks, setTracks] = useState<AudioFile[] | null>(null);
  const [playing, setPlaying] = useState<{ track: AudioFile; url: string } | null>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const lastPlay = useRef(0);

  useEffect(() => {
    let active = true;
    audioService
      .getAll()
      .then((list) => active && setTracks(list))
      .catch((err) => active && setError(messageOf(err)));
    return () => {
      active = false;
    };
  }, []);

  // Frees each sound once another replaces it or the page closes.
  const url = playing?.url;
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  const play = useCallback(async (track: AudioFile) => {
    const turn = ++lastPlay.current;
    setError('');
    setBusy(`Loading ${track.title}…`);
    try {
      const sound = await audioService.getSound(track._id);
      // Ignore a slow answer when another track was chosen meanwhile.
      if (turn === lastPlay.current) setPlaying({ track, url: URL.createObjectURL(sound) });
    } catch (err) {
      if (turn === lastPlay.current) setError(messageOf(err));
    } finally {
      if (turn === lastPlay.current) setBusy('');
    }
  }, []);

  const step = (by: number) => {
    const index = tracks?.findIndex((t) => t._id === playing?.track._id) ?? -1;
    const next = index < 0 ? undefined : tracks?.[index + by];
    if (next) void play(next);
  };

  const upload = async (files: File[]) => {
    setError('');
    const failures: string[] = [];
    for (const file of files) {
      setBusy(`Uploading ${file.name}…`);
      try {
        const title = file.name.replace(/\.[^.]+$/, '') || file.name;
        const track = await audioService.upload(file, title, await readDuration(file));
        setTracks((list) => [track, ...(list ?? [])]);
      } catch (err) {
        failures.push(`${file.name}: ${messageOf(err)}`);
      }
    }
    setBusy('');
    setError(failures.join(' '));
  };

  const remove = async (track: AudioFile) => {
    if (!window.confirm(`Delete “${track.title}”? This cannot be undone.`)) return;
    setError('');
    try {
      await audioService.delete(track._id);
      setTracks((list) => list?.filter((t) => t._id !== track._id) ?? null);
      if (playing?.track._id === track._id) setPlaying(null);
    } catch (err) {
      setError(messageOf(err));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-40">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-600 p-8 text-gray-300 focus-within:border-purple-500 hover:border-purple-500">
        <Upload size={32} className="mb-2" aria-hidden />
        <span>Upload audio</span>
        <input
          type="file"
          aria-label="Upload audio"
          accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"
          multiple
          className="sr-only"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = '';
            void upload(files);
          }}
        />
        <span className="mt-1 text-sm text-gray-400" aria-hidden>
          MP3, WAV, OGG, M4A or FLAC
        </span>
      </label>

      <p role="status" className="min-h-6 text-sm text-gray-300">
        {busy}
      </p>
      {error && (
        <p role="alert" className="rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {tracks === null && !error && <p className="text-gray-400">Loading your library…</p>}
      {tracks?.length === 0 && <p className="py-8 text-center text-gray-400">No tracks yet. Upload one to start.</p>}
      <ul className="space-y-2">
        {tracks?.map((track) => (
          <li
            key={track._id}
            className={`flex items-center gap-4 rounded-lg p-3 ${
              track._id === playing?.track._id ? 'bg-purple-600/30' : 'bg-gray-800/50'
            }`}
          >
            <button
              onClick={() => void play(track)}
              aria-label={`Play ${track.title}`}
              className="rounded-full bg-purple-600 p-2 hover:bg-purple-700"
            >
              <Play size={18} aria-hidden />
            </button>
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{track.title}</div>
              {track.artist && <div className="truncate text-sm text-gray-400">{track.artist}</div>}
            </div>
            <span className="text-sm text-gray-400">{clock(track.duration)}</span>
            <button
              onClick={() => void remove(track)}
              aria-label={`Delete ${track.title}`}
              className="rounded p-2 text-gray-400 hover:text-red-400"
            >
              <Trash2 size={18} aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      {playing && (
        <section className="fixed inset-x-0 bottom-0 border-t border-gray-700 bg-gray-900 p-4">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3">
            <p className="w-full truncate text-sm">{playing.track.title}</p>
            <button onClick={() => step(-1)} aria-label="Previous track" className="p-2 hover:text-purple-400">
              <SkipBack size={20} aria-hidden />
            </button>
            <audio
              controls
              autoPlay
              src={playing.url}
              aria-label={`Now playing: ${playing.track.title}`}
              onEnded={() => step(1)}
              onError={() => setError(`This browser cannot play “${playing.track.title}”.`)}
              className="min-w-0 flex-1"
            />
            <button onClick={() => step(1)} aria-label="Next track" className="p-2 hover:text-purple-400">
              <SkipForward size={20} aria-hidden />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
