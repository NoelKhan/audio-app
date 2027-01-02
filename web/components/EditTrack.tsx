'use client';

import { useState, type FormEvent } from 'react';
import Dialog from '@/components/Dialog';
import { audioService, type AudioFile, type TrackDetails } from '@/services/audio.service';

const FIELDS = [
  ['title', 'Title'],
  ['artist', 'Artist'],
  ['album', 'Album'],
  ['genre', 'Genre'],
] as const;

export default function EditTrack({
  track,
  onClose,
  onSaved,
}: {
  track: AudioFile;
  onClose: () => void;
  onSaved: (track: AudioFile) => void;
}) {
  const [details, setDetails] = useState<TrackDetails>({
    title: track.title,
    artist: track.artist ?? '',
    album: track.album ?? '',
    genre: track.genre ?? '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const title = details.title.trim();
    if (!title) {
      setError('A track needs a title.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      onSaved(await audioService.update(track._id, { ...details, title }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setSaving(false);
    }
  };

  return (
    <Dialog label={`Edit ${track.title}`} onClose={onClose}>
      <form onSubmit={save} className="space-y-4 rounded-2xl border border-purple-500/30 bg-gray-900 p-8 shadow-2xl">
        <h2 className="text-2xl font-bold">Edit track</h2>
        {error && (
          <p role="alert" className="rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}
        {FIELDS.map(([name, label]) => (
          <div key={name}>
            <label htmlFor={`EditTrack-${name}`} className="mb-2 block text-sm font-medium text-gray-300">
              {label}
            </label>
            <input
              id={`EditTrack-${name}`}
              value={details[name]}
              maxLength={200}
              onChange={(e) => setDetails({ ...details, [name]: e.target.value })}
              className="w-full rounded-lg border border-gray-700 bg-gray-800/50 px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
            />
          </div>
        ))}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg bg-gray-800 px-4 py-2 hover:bg-gray-700">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-purple-600 px-4 py-2 font-semibold hover:bg-purple-700 disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
