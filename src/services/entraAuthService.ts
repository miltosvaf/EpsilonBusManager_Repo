import { apiClient } from './api';
import type {
  EmployeeValidationRequest,
  EmployeeValidationResponse,
  DevLoginRequest,
} from '../types/entra';
import { mockDevLogin, extractEmployeeCodeFromToken } from '../utils/mockAuth';
import { isDevelopmentMode } from '../config/authConfig';

class EntraAuthService {
  async validateEmployee(token: string): Promise<EmployeeValidationResponse> {
    if (isDevelopmentMode) {
      const employeeCode = extractEmployeeCodeFromToken(token);
      if (!employeeCode) {
        throw new Error('Invalid token format');
      }
      return mockDevLogin({ employeeCode });
    }

    const employeeCode = extractEmployeeCodeFromToken(token);
    if (!employeeCode) {
      throw new Error('Could not extract employee code from token');
    }

    const request: EmployeeValidationRequest = {
      token,
      employeeCode,
    };

    return apiClient.post<EmployeeValidationResponse>('/auth/validate-employee', request);
  }

  async devLogin(request: DevLoginRequest): Promise<EmployeeValidationResponse> {
    if (!isDevelopmentMode) {
      throw new Error('Dev login is only available in development mode');
    }

    return mockDevLogin(request);
  }

  async getEmployeeProfile(employeeCode: string): Promise<any> {
    if (isDevelopmentMode) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return {
        employeeCode,
        employeeName: 'Mock Employee',
        email: `${employeeCode}@company.com`,
        department: 'Mock Department',
      };
    }

    return apiClient.get(`/employees/${employeeCode}`);
  }
}

export const entraAuthService = new EntraAuthService();
