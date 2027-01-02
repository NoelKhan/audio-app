import { API_BASE_URL, apiClient } from '../lib/apiClient';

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
  /** An address for the player, which cannot send the login. It works for this track only, and for a limited time. */
  async getLink(id: string): Promise<string> {
    return API_BASE_URL + (await apiClient.get<Reply<{ url: string }>>(`/api/audio/${id}/link`)).data.url;
  },
  async update(id: string, details: TrackDetails): Promise<AudioFile> {
    return (await apiClient.put<Reply<AudioFile>>(`/api/audio/${id}`, details)).data;
  },
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/audio/${id}`);
  },
};
