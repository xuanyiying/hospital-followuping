import apiClient from './client';

export const statsApi = {
  followUpRate: (startDate: string, endDate: string) =>
    apiClient.get('/statistics/followup-rate', { params: { startDate, endDate } }),

  phoneStatus: (startDate: string, endDate: string) =>
    apiClient.get('/statistics/phone-status', { params: { startDate, endDate } }),

  formCompletion: () =>
    apiClient.get('/statistics/form-completion'),

  personalWorkload: (startDate: string, endDate: string) =>
    apiClient.get('/statistics/personal-workload', { params: { startDate, endDate } }),

  dashboard: () =>
    apiClient.get('/statistics/dashboard'),

  satisfactionRate: (startDate: string, endDate: string) =>
    apiClient.get('/statistics/satisfaction-rate', { params: { startDate, endDate } }),
};