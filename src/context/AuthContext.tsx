import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, LoginRequest, LoginResponse } from '../types/models';
import type { EntraUser } from '../types/entra';
import { apiClient } from '../services/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  loginWithEntra: (entraUser: EntraUser) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for Entra authentication first
    const entraUser = localStorage.getItem('entra_user');
    const entraToken = localStorage.getItem('entra_token');

    if (entraUser && entraToken) {
      const entraUserData: EntraUser = JSON.parse(entraUser);
      // Convert EntraUser to User format
      const userData: User = {
        username: entraUserData.employeeCode,
        email: entraUserData.email,
        role: entraUserData.isAdmin ? 'admin' : entraUserData.isHR ? 'hr' : 'user',
      };
      setUser(userData);
      setIsLoading(false);
      return;
    }

    // Fall back to legacy authentication
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('auth_token');

    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginRequest) => {
    try {
      const response = await apiClient.post<LoginResponse>('/auth/login', credentials);

      localStorage.setItem('auth_token', response.token);
      const userData: User = {
        username: response.username,
        email: response.email,
        role: response.role,
      };
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const loginWithEntra = (entraUser: EntraUser) => {
    const userData: User = {
      username: entraUser.employeeCode,
      email: entraUser.email,
      role: entraUser.isAdmin ? 'admin' : entraUser.isHR ? 'hr' : 'user',
    };
    setUser(userData);
  };

  const logout = () => {
    // Clear legacy auth
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    // Clear Entra auth
    localStorage.removeItem('entra_token');
    localStorage.removeItem('entra_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        loginWithEntra,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
