import { apiClient } from '../lib/apiClient';

export interface Playlist {
  _id: string;
  userId: string;
  name: string;
  description?: string;
  tracks: string[];
  coverImage?: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePlaylistData {
  name: string;
  description?: string;
  tracks?: string[];
  isPublic?: boolean;
}

export const playlistService = {
  async create(data: CreatePlaylistData): Promise<Playlist> {
    const response = await apiClient.post<{ success: boolean; data: Playlist }>(
      '/api/playlists',
      data
    );
    return response.data;
  },

  async getAll(): Promise<Playlist[]> {
    const response = await apiClient.get<{ success: boolean; count: number; data: Playlist[] }>(
      '/api/playlists'
    );
    return response.data;
  },

  async getById(id: string): Promise<Playlist> {
    const response = await apiClient.get<{ success: boolean; data: Playlist }>(
      `/api/playlists/${id}`
    );
    return response.data;
  },

  async update(id: string, data: Partial<Playlist>): Promise<Playlist> {
    const response = await apiClient.put<{ success: boolean; data: Playlist }>(
      `/api/playlists/${id}`,
      data
    );
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete<{ success: boolean; message: string }>(`/api/playlists/${id}`);
  },

  async addTrack(playlistId: string, trackId: string): Promise<Playlist> {
    const response = await apiClient.post<{ success: boolean; data: Playlist }>(
      `/api/playlists/${playlistId}/tracks/${trackId}`,
      {}
    );
    return response.data;
  },

  async removeTrack(playlistId: string, trackId: string): Promise<Playlist> {
    const response = await apiClient.delete<{ success: boolean; data: Playlist }>(
      `/api/playlists/${playlistId}/tracks/${trackId}`
    );
    return response.data;
  }
};
