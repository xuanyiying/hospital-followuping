import apiClient from './client';

export interface PatientGroup {
  id: number;
  name: string;
  description?: string;
  criteria?: string;
  managedBy?: string;
  createdAt: string;
  updatedAt: string;
  members?: { id: number; patientId: number; patient: any }[];
}

export interface PatientTag {
  id: number;
  patientId: number;
  name: string;
  status: string;
  remark?: string;
  createdAt: string;
}

export const groupApi = {
  listGroups: () => apiClient.get<PatientGroup[]>('/groups'),

  getGroupById: (id: number) => apiClient.get<PatientGroup>(`/groups/${id}`),

  createGroup: (data: Partial<PatientGroup>) => apiClient.post<PatientGroup>('/groups', data),

  updateGroup: (id: number, data: Partial<PatientGroup>) => apiClient.put<PatientGroup>(`/groups/${id}`, data),

  removeGroup: (id: number) => apiClient.delete(`/groups/${id}`),

  addMembers: (groupId: number, patientIds: number[]) =>
    Promise.all(patientIds.map(pid => apiClient.post(`/groups/${groupId}/members/${pid}`))),

  removeMembers: (groupId: number, patientIds: number[]) =>
    Promise.all(patientIds.map(pid => apiClient.delete(`/groups/${groupId}/members/${pid}`))),

  listTagsByPatient: (patientId: number) =>
    apiClient.get<PatientTag[]>(`/patients/${patientId}/tags`),

  createTag: (data: { patientId: number; name: string; status?: string; remark?: string }) =>
    apiClient.post<PatientTag>(`/patients/${data.patientId}/tags`, data),

  removeTag: (tagId: number) =>
    apiClient.delete(`/patients/tags/${tagId}`),
};