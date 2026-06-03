import apiClient from './client';

export const integrationApi = {
  sendSms: (phone: string, content: string) =>
    apiClient.post('/integration/sms', { phone, content }),

  sendSmsBatch: (phones: string[], content: string) =>
    apiClient.post('/integration/sms/batch', { phones, content }),

  sendWechat: (openId: string, templateId: string, data: Record<string, string>) =>
    apiClient.post('/integration/wechat', { openId, templateId, data }),

  aiOutbound: (phone: string, scriptId: string) =>
    apiClient.post('/integration/ai-outbound', { phone, scriptId }),

  syncHis: (department?: string) =>
    apiClient.post('/integration/his/sync', { department }),

  syncLis: (patientId?: number) =>
    apiClient.post('/integration/lis/sync', { patientId }),
};