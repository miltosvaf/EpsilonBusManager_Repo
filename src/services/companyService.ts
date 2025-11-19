import { apiClient } from './api';
import type { Company } from '../types/models';

export const companyService = {
  async getAll(): Promise<Company[]> {
    return apiClient.get<Company[]>('/api/Companies');
  },

  async getById(id: number): Promise<Company> {
    return apiClient.get<Company>(`/api/Companies/${id}`);
  },

  async create(company: Omit<Company, 'id'>): Promise<Company> {
    return apiClient.post<Company>('/api/Companies', company);
  },

  async update(id: number, company: Company): Promise<Company> {
    return apiClient.put<Company>(`/api/Companies/${id}`, company);
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete<void>(`/api/Companies/${id}`);
  },
};
