import { apiClient } from '../lib/apiClient';

export interface AudioFile {
  _id: string;
  title: string;
  artist?: string;
  duration: number; // seconds; 0 when the browser could not read it
  mimeType: string;
}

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
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/audio/${id}`);
  },
};
