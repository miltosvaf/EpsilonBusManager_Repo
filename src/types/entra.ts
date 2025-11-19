export interface EntraTokenClaims {
  oid?: string;
  employeeid?: string;
  employee_id?: string;
  extension_EmployeeCode?: string;
  email?: string;
  name?: string;
  preferred_username?: string;
  upn?: string;
}

export interface EmployeeValidationRequest {
  token: string;
  employeeCode: string;
}

export interface EmployeeValidationResponse {
  token: string;
  employeeCode: string;
  employeeName: string;
  email: string;
  role?: string;
  isAdmin: boolean;
  isHR: boolean;
  department?: string;
}

export interface EntraUser {
  employeeCode: string;
  employeeName: string;
  email: string;
  role?: string;
  isAdmin: boolean;
  isHR: boolean;
}

export interface DevLoginRequest {
  employeeCode: string;
}
