import apiClient from './client';
import type { FormTemplate, FormTemplateCreateRequest } from '../types';

export const formApi = {
  list: (formType?: string) =>
    apiClient.get<FormTemplate[]>('/forms', { params: { formType } }),

  getById: (id: number) =>
    apiClient.get<FormTemplate>(`/forms/${id}`),

  create: (data: FormTemplateCreateRequest) =>
    apiClient.post<FormTemplate>('/forms', data),

  update: (id: number, data: FormTemplateCreateRequest) =>
    apiClient.put<FormTemplate>(`/forms/${id}`, data),

  remove: (id: number) =>
    apiClient.delete(`/forms/${id}`),
};