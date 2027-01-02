'use client';

import { useEffect, useRef, useState } from 'react';
import { Pencil, Play, SkipBack, SkipForward, Trash2, Upload } from 'lucide-react';
import EditTrack from '@/components/EditTrack';
import { readDuration } from '@/lib/duration';
import { audioService, type AudioFile } from '@/services/audio.service';

const messageOf = (err: unknown): string => (err instanceof Error ? err.message : 'Something went wrong');

const clock = (seconds: number): string =>
  seconds ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}` : '–';

/** from and paused are set when a sound that stopped is picked up again. */
type Playing = { track: AudioFile; url: string; from?: number; paused?: boolean };

// What a media element's error code says.
const CONNECTION_LOST = 2;
const LINK_REFUSED_OR_UNKNOWN_FORMAT = 4;

/** A player that has left the page would go on downloading, so it is emptied. */
const emptyWhenRemoved = (player: HTMLAudioElement | null) => () =>
  queueMicrotask(() => {
    if (!player || player.isConnected) return;
    player.removeAttribute('src');
    player.load();
  });

export default function Library() {
  const [tracks, setTracks] = useState<AudioFile[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [loadingTrack, setLoadingTrack] = useState<AudioFile | null>(null);
  const [editing, setEditing] = useState<AudioFile | null>(null);
  const [uploading, setUploading] = useState('');
  const [error, setError] = useState('');
  const mounted = useRef(false);
  /** The track asked for last; a new object for every request, so an older answer never matches. */
  const wanted = useRef<{ id: string } | null>(null);
  /** The link that has given the player some sound, so it was a good one. */
  const worked = useRef('');

  // Signing out removes this page: nothing may be sent or kept after that.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      wanted.current = null;
    };
  }, []);

  useEffect(() => {
    let active = true;
    audioService
      .getAll()
      .then((list) => active && setTracks(list))
      .catch((err) => active && setLoadError(messageOf(err)));
    return () => {
      active = false;
    };
  }, [attempt]);

  const play = async (track: AudioFile, resume: Pick<Playing, 'from' | 'paused'> = {}) => {
    const request = { id: track._id };
    wanted.current = request;
    setError('');
    setLoadingTrack(track);
    try {
      const url = await audioService.getLink(track._id);
      if (wanted.current === request) setPlaying({ track, url, ...resume });
    } catch (err) {
      if (wanted.current === request) setError(messageOf(err));
    } finally {
      if (wanted.current === request) setLoadingTrack(null);
    }
  };

  /** A link runs out and a connection can drop, so a sound that was playing is asked for again, once for each place. */
  const recover = (player: HTMLAudioElement, now: Playing) => {
    if (loadingTrack) return; // Another sound is on its way.
    const { currentTime: from, paused } = player;
    const code = player.error?.code;
    const mayWorkAgain = code === CONNECTION_LOST || code === LINK_REFUSED_OR_UNKNOWN_FORMAT;
    if (mayWorkAgain && worked.current === now.url && from !== now.from) {
      void play(now.track, { from, paused });
    } else if (code === CONNECTION_LOST) {
      setError(`The connection was lost while playing “${nameOf(now.track)}”.`);
    } else {
      setError(`This browser cannot play “${nameOf(now.track)}”.`);
    }
  };

  const step = (by: number) => {
    const from = loadingTrack ?? playing?.track;
    const index = tracks?.findIndex((t) => t._id === from?._id) ?? -1;
    const next = index < 0 ? undefined : tracks?.[index + by];
    if (next) void play(next);
  };

  const upload = async (files: File[]) => {
    setError('');
    const failures: string[] = [];
    for (const file of files) {
      setUploading(`Uploading ${file.name}…`);
      try {
        const title = file.name.replace(/\.[^.]+$/, '') || file.name;
        const duration = await readDuration(file);
        // Stops a batch at sign-out, or the rest would go to whoever signs in next.
        if (!mounted.current) return;
        const track = await audioService.upload(file, title, duration);
        setTracks((list) => [track, ...(list ?? [])]);
      } catch (err) {
        failures.push(`${file.name}: ${messageOf(err)}`);
      }
      if (!mounted.current) return;
    }
    setUploading('');
    if (failures.length) setError(failures.join(' '));
  };

  const remove = async (track: AudioFile) => {
    if (!window.confirm(`Delete “${track.title}”? This cannot be undone.`)) return;
    setError('');
    try {
      await audioService.delete(track._id);
      setTracks((list) => list?.filter((t) => t._id !== track._id) ?? null);
      setPlaying((now) => (now?.track._id === track._id ? null : now));
      if (wanted.current?.id === track._id) {
        wanted.current = null;
        setLoadingTrack(null);
      }
    } catch (err) {
      setError(messageOf(err));
    }
  };

  // The player and the loading line show a track's present name, even if it was changed after they started.
  const nameOf = (track: AudioFile): string => (tracks?.find((t) => t._id === track._id) ?? track).title;

  const canUpload = tracks !== null && !uploading;

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-40">
      <label
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-600 p-8 text-gray-300 ${
          canUpload
            ? 'cursor-pointer focus-within:border-purple-500 hover:border-purple-500'
            : 'cursor-not-allowed opacity-60'
        }`}
      >
        <Upload size={32} className="mb-2" aria-hidden />
        <span>Upload audio</span>
        <input
          type="file"
          aria-label="Upload audio"
          accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"
          multiple
          disabled={!canUpload}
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
      <div role="status" className="min-h-6 text-sm text-gray-300">
        {uploading && <p>{uploading}</p>}
        {loadingTrack && <p>Loading {nameOf(loadingTrack)}…</p>}
      </div>
      {error && (
        <p role="alert" className="rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </p>
      )}
      {loadError && (
        <div role="alert" className="rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-300">
          <p>Your library could not be loaded. {loadError}</p>
          <button
            onClick={() => {
              setLoadError('');
              setAttempt((n) => n + 1);
            }}
            className="mt-2 rounded bg-gray-800 px-3 py-1 text-gray-100 hover:bg-gray-700"
          >
            Try again
          </button>
        </div>
      )}
      {tracks === null && !loadError && <p className="text-gray-400">Loading your library…</p>}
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
              onClick={() => setEditing(track)}
              aria-label={`Edit ${track.title}`}
              className="rounded p-2 text-gray-400 hover:text-purple-400"
            >
              <Pencil size={18} aria-hidden />
            </button>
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

      {editing && (
        <EditTrack
          key={editing._id}
          track={editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) => setTracks((list) => list?.map((t) => (t._id === saved._id ? saved : t)) ?? null)}
          onLateFailure={(message) => setError(`“${editing.title}” was not changed: ${message}`)}
        />
      )}

      {playing && (
        <section className="fixed inset-x-0 bottom-0 border-t border-gray-700 bg-gray-900 p-4">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3">
            <p className="w-full truncate text-sm">{nameOf(playing.track)}</p>
            <button onClick={() => step(-1)} aria-label="Previous track" className="p-2 hover:text-purple-400">
              <SkipBack size={20} aria-hidden />
            </button>
            <audio
              ref={emptyWhenRemoved}
              controls
              autoPlay={!playing.paused}
              crossOrigin="anonymous"
              src={playing.url}
              aria-label={`Now playing: ${nameOf(playing.track)}`}
              onEnded={() => {
                if (!loadingTrack) step(1); // Otherwise the track already asked for comes next.
              }}
              onLoadedMetadata={(e) => {
                worked.current = playing.url;
                if (playing.from) e.currentTarget.currentTime = playing.from;
              }}
              onError={(e) => recover(e.currentTarget, playing)}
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
