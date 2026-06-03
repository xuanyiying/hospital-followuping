import apiClient from './client';
import type {
  Patient,
  PatientCreateRequest,
  PatientUpdateRequest,
} from '../types';

export const patientApi = {
  list: () =>
    apiClient.get<Patient[]>('/patients'),

  getById: (id: number) =>
    apiClient.get<Patient>(`/patients/${id}`),

  create: (data: PatientCreateRequest) =>
    apiClient.post<Patient>('/patients', data),

  update: (id: number, data: PatientUpdateRequest) =>
    apiClient.put<Patient>(`/patients/${id}`, data),

  remove: (id: number) =>
    apiClient.delete(`/patients/${id}`),
};
