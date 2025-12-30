import { apiClient } from '../lib/apiClient';

export interface Track {
  id: string;
  audioFileId?: string;
  type: 'audio' | 'synth' | 'drum';
  name: string;
  volume: number;
  pan: number;
  muted: boolean;
  solo: boolean;
  effects: {
    reverb: number;
    delay: number;
    distortion: number;
    eq: {
      low: number;
      mid: number;
      high: number;
    };
  };
  notes?: {
    time: number;
    pitch: number;
    duration: number;
    velocity: number;
  }[];
}

export interface Project {
  _id: string;
  userId: string;
  name: string;
  description?: string;
  bpm: number;
  timeSignature: string;
  key: string;
  tracks: Track[];
  masterVolume: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectData {
  name: string;
  description?: string;
  bpm?: number;
  timeSignature?: string;
  key?: string;
  tracks?: Track[];
  masterVolume?: number;
}

export const projectService = {
  async create(data: CreateProjectData): Promise<Project> {
    const response = await apiClient.post<{ success: boolean; data: Project }>(
      '/api/projects',
      data
    );
    return response.data;
  },

  async getAll(): Promise<Project[]> {
    const response = await apiClient.get<{ success: boolean; count: number; data: Project[] }>(
      '/api/projects'
    );
    return response.data;
  },

  async getById(id: string): Promise<Project> {
    const response = await apiClient.get<{ success: boolean; data: Project }>(
      `/api/projects/${id}`
    );
    return response.data;
  },

  async update(id: string, data: Partial<Project>): Promise<Project> {
    const response = await apiClient.put<{ success: boolean; data: Project }>(
      `/api/projects/${id}`,
      data
    );
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete<{ success: boolean; message: string }>(`/api/projects/${id}`);
  }
};
