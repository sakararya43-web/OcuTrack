import { apiRequest } from './apiClient';
import { HealthResponse } from '../types/api';

export async function checkBackendHealth(): Promise<HealthResponse> {
  return apiRequest<HealthResponse>('/api/health', {
    method: 'GET',
  }, 45000); // 45s timeout to accommodate Render free-tier cold starts
}
