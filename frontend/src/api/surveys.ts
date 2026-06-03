import apiClient from './client';
import type {
  SurveyPlan,
  SurveyPlanCreateRequest,
  SurveyPlanUpdateRequest,
  SurveyTask,
  SurveyTaskCreateRequest,
  SurveyTaskExecuteRequest,
} from '../types';

export const surveyPlanApi = {
  list: () =>
    apiClient.get<SurveyPlan[]>('/surveys/plans'),

  getById: (id: number) =>
    apiClient.get<SurveyPlan>(`/surveys/plans/${id}`),

  create: (data: SurveyPlanCreateRequest) =>
    apiClient.post<SurveyPlan>('/surveys/plans', data),

  update: (id: number, data: SurveyPlanUpdateRequest) =>
    apiClient.put<SurveyPlan>(`/surveys/plans/${id}`, data),

  remove: (id: number) =>
    apiClient.delete(`/surveys/plans/${id}`),
};

export const surveyTaskApi = {
  list: (params?: { status?: string; abnormal?: boolean }) =>
    apiClient.get<SurveyTask[]>('/surveys/tasks', { params }),

  listAbnormal: () =>
    apiClient.get<SurveyTask[]>('/surveys/tasks/abnormal'),

  create: (data: SurveyTaskCreateRequest) =>
    apiClient.post<SurveyTask>('/surveys/tasks', data),

  execute: (id: number, data: SurveyTaskExecuteRequest) =>
    apiClient.put<SurveyTask>(`/surveys/tasks/${id}/execute`, data),

  markAbnormal: (id: number, reason: string) =>
    apiClient.put<SurveyTask>(`/surveys/tasks/${id}/abnormal`, { reason }),

  remove: (id: number) =>
    apiClient.delete(`/surveys/tasks/${id}`),
};
