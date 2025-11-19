import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { EmployeeProvider } from './context/EmployeeContext';
import { BusinessLogicProvider } from './context/BusinessLogicContext';
import { Layout } from './components/Layout';
import { AdminRoute } from './components/AdminRoute';
import { Login } from './pages/Login';
import { EntraLogin } from './pages/EntraLogin';
import { EntraCallback } from './pages/EntraCallback';
import { Dashboard } from './pages/Dashboard';
import { CompanySettings } from './pages/CompanySettings';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/entra/login" replace />;
  }

  return <Layout>{children}</Layout>;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LanguageProvider>
          <BusinessLogicProvider>
            <EmployeeProvider>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/entra/login" element={<EntraLogin />} />
                <Route path="/entra/callback" element={<EntraCallback />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/settings/companies"
                  element={
                    <AdminRoute>
                      <CompanySettings />
                    </AdminRoute>
                  }
                />
              </Routes>
            </EmployeeProvider>
          </BusinessLogicProvider>
        </LanguageProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
