import { apiClient } from '../lib/apiClient';

export interface AudioFile {
  _id: string;
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  duration: number; // seconds; 0 when the browser could not read it
  mimeType: string;
}

export type TrackDetails = Record<'title' | 'artist' | 'album' | 'genre', string>;

type Reply<T> = { data: T };

export const audioService = {
  async upload(file: File, title: string, duration: number): Promise<AudioFile> {
    const form = new FormData();
    form.append('title', title);
    form.append('duration', String(duration));
    form.append('audio', file);
    return (await apiClient.post<Reply<AudioFile>>('/api/audio/upload', form)).data;
  },
  async getAll(): Promise<AudioFile[]> {
    return (await apiClient.get<Reply<AudioFile[]>>('/api/audio')).data;
  },
  /** The sound itself. An <audio> tag cannot send the login, so the page fetches it. */
  getSound(id: string): Promise<Blob> {
    return apiClient.getBlob(`/api/audio/${id}/stream`);
  },
  async update(id: string, details: TrackDetails): Promise<AudioFile> {
    return (await apiClient.put<Reply<AudioFile>>(`/api/audio/${id}`, details)).data;
  },
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/audio/${id}`);
  },
};
