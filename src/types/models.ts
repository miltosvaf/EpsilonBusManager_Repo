export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  email: string;
  role: string;
}

export interface User {
  username: string;
  email: string;
  role?: string;
}

export interface Company {
  id: number;
  companyCode: string;
  companyName: string;
  isActive: number;
  branches: any[] | null;
}

export interface EmployeeData {
  employeeID: number;
  employeeName: string;
  companyID: number;
  companyCode: string;
  companyName: string;
  branchID: number;
  branchCode: string;
  branchName: string;
  latitude: number;
  longitude: number;
  operatesMonday: number;
  operatesTuesday: number;
  operatesWednesday: number;
  operatesThursday: number;
  operatesFriday: number;
  operatesSaturday: number;
  operatesSunday: number;
}
