import apiClient from './client';
import type {
  FollowUpPlan,
  FollowUpPlanCreateRequest,
  FollowUpPlanUpdateRequest,
  FollowUpTask,
  FollowUpTaskCreateRequest,
  FollowUpTaskExecuteRequest,
  FollowUpTaskAbnormalRequest,
} from '../types';

export const followUpPlanApi = {
  list: () =>
    apiClient.get<FollowUpPlan[]>('/followup-plans'),

  getById: (id: number) =>
    apiClient.get<FollowUpPlan>(`/followup-plans/${id}`),

  create: (data: FollowUpPlanCreateRequest) =>
    apiClient.post<FollowUpPlan>('/followup-plans', data),

  update: (id: number, data: FollowUpPlanUpdateRequest) =>
    apiClient.put<FollowUpPlan>(`/followup-plans/${id}`, data),

  remove: (id: number) =>
    apiClient.delete(`/followup-plans/${id}`),
};

export const followUpTaskApi = {
  list: (params?: { status?: string; abnormal?: boolean }) =>
    apiClient.get<FollowUpTask[]>('/followup-tasks', { params }),

  listAbnormal: () =>
    apiClient.get<FollowUpTask[]>('/followup-tasks/abnormal'),

  getById: (id: number) =>
    apiClient.get<FollowUpTask>(`/followup-tasks/${id}`),

  create: (data: FollowUpTaskCreateRequest) =>
    apiClient.post<FollowUpTask>('/followup-tasks', data),

  execute: (id: number, data: FollowUpTaskExecuteRequest) =>
    apiClient.post<FollowUpTask>(`/followup-tasks/${id}/execute`, data),

  markAbnormal: (id: number, data: FollowUpTaskAbnormalRequest) =>
    apiClient.post<FollowUpTask>(`/followup-tasks/${id}/abnormal`, data),

  remove: (id: number) =>
    apiClient.delete(`/followup-tasks/${id}`),
};
