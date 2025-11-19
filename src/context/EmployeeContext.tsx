import React, { createContext, useContext, useState, useEffect } from 'react';
import type { EmployeeData } from '../types/models';
import { apiClient } from '../services/api';
import { useAuth } from './AuthContext';
import { useLanguage } from './LanguageContext';

interface EmployeeContextType {
  employeeData: EmployeeData | null;
  isLoading: boolean;
  error: string | null;
  refetchEmployee: () => Promise<void>;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

export const EmployeeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [employeeData, setEmployeeData] = useState<EmployeeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, isAuthenticated } = useAuth();
  const { language } = useLanguage();

  const fetchEmployee = async () => {
    if (!isAuthenticated || !user?.username) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.getEmployeeByCode(user.username, language);
      setEmployeeData(data);
    } catch (err) {
      console.error('Failed to fetch employee data:', err);
      setError('Failed to load employee data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployee();
  }, [isAuthenticated, user?.username, language]);

  return (
    <EmployeeContext.Provider
      value={{
        employeeData,
        isLoading,
        error,
        refetchEmployee: fetchEmployee,
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
};

export const useEmployee = () => {
  const context = useContext(EmployeeContext);
  if (context === undefined) {
    throw new Error('useEmployee must be used within an EmployeeProvider');
  }
  return context;
};
