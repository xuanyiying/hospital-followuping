import apiClient from './client';
import type { LoginRequest, LoginResponse, ApiResponse } from '../types';

export const authApi = {
  login: (data: LoginRequest): Promise<ApiResponse<LoginResponse>> =>
    apiClient.post('/auth/login', data),

  logout: (): Promise<ApiResponse> =>
    apiClient.post('/auth/logout'),
};