import { apiClient } from '../lib/apiClient';

export interface AudioFile {
  _id: string;
  userId: string;
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  duration: number;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  waveformData?: number[];
  bpm?: number;
  key?: string;
  tags: string[];
  isProcessed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UploadAudioData {
  file: File;
  title?: string;
  artist?: string;
  album?: string;
  genre?: string;
  duration?: number;
  bpm?: number;
  key?: string;
  tags?: string[];
}

export const audioService = {
  async upload(data: UploadAudioData): Promise<AudioFile> {
    const formData = new FormData();
    formData.append('audio', data.file);
    
    if (data.title) formData.append('title', data.title);
    if (data.artist) formData.append('artist', data.artist);
    if (data.album) formData.append('album', data.album);
    if (data.genre) formData.append('genre', data.genre);
    if (data.duration) formData.append('duration', data.duration.toString());
    if (data.bpm) formData.append('bpm', data.bpm.toString());
    if (data.key) formData.append('key', data.key);
    if (data.tags) formData.append('tags', JSON.stringify(data.tags));

    const response = await apiClient.post<{ success: boolean; data: AudioFile }>(
      '/api/audio/upload',
      formData,
      true
    );
    return response.data;
  },

  async getAll(): Promise<AudioFile[]> {
    const response = await apiClient.get<{ success: boolean; count: number; data: AudioFile[] }>(
      '/api/audio'
    );
    return response.data;
  },

  async getById(id: string): Promise<AudioFile> {
    const response = await apiClient.get<{ success: boolean; data: AudioFile }>(
      `/api/audio/${id}`
    );
    return response.data;
  },

  async update(id: string, data: Partial<AudioFile>): Promise<AudioFile> {
    const response = await apiClient.put<{ success: boolean; data: AudioFile }>(
      `/api/audio/${id}`,
      data
    );
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete<{ success: boolean; message: string }>(`/api/audio/${id}`);
  }
};
