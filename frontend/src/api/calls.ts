import apiClient from './client';
import type {
  CallRecord,
  CallRecordCreateRequest,
  CallKnowledge,
  CallKnowledgeCreateRequest,
} from '../types';

export const callRecordApi = {
  list: () =>
    apiClient.get<CallRecord[]>('/calls/records'),

  getById: (id: number) =>
    apiClient.get<CallRecord>(`/calls/records/${id}`),

  create: (data: CallRecordCreateRequest) =>
    apiClient.post<CallRecord>('/calls/records', data),

  update: (id: number, data: Partial<CallRecordCreateRequest>) =>
    apiClient.put<CallRecord>(`/calls/records/${id}`, data),

  remove: (id: number) =>
    apiClient.delete(`/calls/records/${id}`),
};

export const callKnowledgeApi = {
  list: () =>
    apiClient.get<CallKnowledge[]>('/calls/knowledge'),

  create: (data: CallKnowledgeCreateRequest) =>
    apiClient.post<CallKnowledge>('/calls/knowledge', data),

  update: (id: number, data: Partial<CallKnowledgeCreateRequest>) =>
    apiClient.put<CallKnowledge>(`/calls/knowledge/${id}`, data),

  remove: (id: number) =>
    apiClient.delete(`/calls/knowledge/${id}`),
};
