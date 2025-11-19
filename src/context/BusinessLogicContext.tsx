import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import { useAuth } from './AuthContext';

interface BusinessLogicRule {
  id: number;
  key: string;
  value: string;
}

interface BusinessLogicContextType {
  rules: BusinessLogicRule[];
  isLoading: boolean;
  error: string | null;
  getRule: (key: string) => string | null;
  getRuleAsNumber: (key: string) => number | null;
}

const BusinessLogicContext = createContext<BusinessLogicContextType | undefined>(undefined);

export const BusinessLogicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [rules, setRules] = useState<BusinessLogicRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  const fetchRules = async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const data = await apiClient.get<BusinessLogicRule[]>('/api/BusinessLogicRules');
      setRules(data);
    } catch (err) {
      console.error('Failed to fetch business logic rules:', err);
      setError('Failed to load business logic rules');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, [isAuthenticated]);

  const getRule = (key: string): string | null => {
    const rule = rules.find(r => r.key === key);
    return rule?.value || null;
  };

  const getRuleAsNumber = (key: string): number | null => {
    const value = getRule(key);
    if (value === null) return null;
    const num = parseInt(value, 10);
    return isNaN(num) ? null : num;
  };

  return (
    <BusinessLogicContext.Provider
      value={{
        rules,
        isLoading,
        error,
        getRule,
        getRuleAsNumber,
      }}
    >
      {children}
    </BusinessLogicContext.Provider>
  );
};

export const useBusinessLogic = () => {
  const context = useContext(BusinessLogicContext);
  if (context === undefined) {
    throw new Error('useBusinessLogic must be used within a BusinessLogicProvider');
  }
  return context;
};
