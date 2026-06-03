import apiClient from './client';
import type { Disease, DiseaseCreateRequest } from '../types';

export const diseaseApi = {
  list: (name?: string) =>
    apiClient.get<Disease[]>('/diseases', { params: { name } }),

  getById: (id: number) =>
    apiClient.get<Disease>(`/diseases/${id}`),

  create: (data: DiseaseCreateRequest) =>
    apiClient.post<Disease>('/diseases', data),

  update: (id: number, data: Partial<DiseaseCreateRequest>) =>
    apiClient.put<Disease>(`/diseases/${id}`, data),

  remove: (id: number) =>
    apiClient.delete(`/diseases/${id}`),
};
