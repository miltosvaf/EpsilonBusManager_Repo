import type { EmployeeValidationResponse, DevLoginRequest } from '../types/entra';

const mockEmployees = [
  {
    employeeCode: 'EMP001',
    employeeName: 'John Admin',
    email: 'john.admin@company.com',
    role: 'admin',
    isAdmin: true,
    isHR: false,
    department: 'IT',
  },
  {
    employeeCode: 'EMP002',
    employeeName: 'Sarah HR',
    email: 'sarah.hr@company.com',
    role: 'hr',
    isAdmin: false,
    isHR: true,
    department: 'Human Resources',
  },
  {
    employeeCode: 'EMP003',
    employeeName: 'Mike Employee',
    email: 'mike.employee@company.com',
    role: undefined,
    isAdmin: false,
    isHR: false,
    department: 'Operations',
  },
  {
    employeeCode: 'EMP004',
    employeeName: 'Lisa Manager',
    email: 'lisa.manager@company.com',
    role: undefined,
    isAdmin: false,
    isHR: false,
    department: 'Finance',
  },
];

export const generateMockToken = (employeeCode: string): string => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      employeeid: employeeCode,
      email: `${employeeCode}@company.com`,
      name: 'Mock User',
      iat: Date.now(),
      exp: Date.now() + 3600000,
    })
  );
  const signature = btoa('mock-signature');
  return `${header}.${payload}.${signature}`;
};

export const mockDevLogin = async (
  request: DevLoginRequest
): Promise<EmployeeValidationResponse> => {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const employee = mockEmployees.find((emp) => emp.employeeCode === request.employeeCode);

  if (!employee) {
    throw new Error('Employee not found');
  }

  return {
    token: generateMockToken(employee.employeeCode),
    ...employee,
  };
};

export const getMockEmployees = () => mockEmployees;

export const extractEmployeeCodeFromToken = (token: string): string | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const payload = JSON.parse(atob(parts[1]));
    return (
      payload.employeeid ||
      payload.employee_id ||
      payload.extension_EmployeeCode ||
      payload.oid ||
      null
    );
  } catch {
    return null;
  }
};
