import apiClient from './client';
import type {
  HealthEducation,
  HealthEducationCreateRequest,
  HealthEducationUpdateRequest,
  HealthEducationLog,
} from '../types';

export const educationApi = {
  list: () =>
    apiClient.get<HealthEducation[]>('/education'),

  getById: (id: number) =>
    apiClient.get<HealthEducation>(`/education/${id}`),

  create: (data: HealthEducationCreateRequest) =>
    apiClient.post<HealthEducation>('/education', data),

  update: (id: number, data: HealthEducationUpdateRequest) =>
    apiClient.put<HealthEducation>(`/education/${id}`, data),

  remove: (id: number) =>
    apiClient.delete(`/education/${id}`),

  send: (id: number, patientIds: number[]) =>
    apiClient.post(`/education/${id}/send`, { patientIds }),

  listLogs: (params?: { educationId?: number; patientId?: number; sendStatus?: string }) =>
    apiClient.get<HealthEducationLog[]>('/education/logs/list', { params }),
};
