import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PublicClientApplication } from '@azure/msal-browser';
import { msalConfig, loginRequest, isDevelopmentMode } from '../config/authConfig';
import { entraAuthService } from '../services/entraAuthService';
import { getMockEmployees, generateMockToken } from '../utils/mockAuth';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { translations, t } from '../translations/translations';
import { Globe } from 'lucide-react';
import type { EntraUser } from '../types/entra';

export const EntraLogin: React.FC = () => {
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { loginWithEntra } = useAuth();
  const { language, toggleLanguage } = useLanguage();

  const handleDevLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) {
      setError(t(translations.login.selectEmployeeError, language));
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const response = await entraAuthService.devLogin({ employeeCode: selectedEmployee });

      localStorage.setItem('entra_token', response.token);
      const userData: EntraUser = {
        employeeCode: response.employeeCode,
        employeeName: response.employeeName,
        email: response.email,
        role: response.role,
        isAdmin: response.isAdmin,
        isHR: response.isHR,
      };
      localStorage.setItem('entra_user', JSON.stringify(userData));

      // Update auth context with Entra user
      loginWithEntra(userData);

      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEntraLogin = async () => {
    setError('');
    setIsLoading(true);

    try {
      const msalInstance = new PublicClientApplication(msalConfig);
      await msalInstance.initialize();

      const loginResponse = await msalInstance.loginPopup(loginRequest);

      if (loginResponse.accessToken) {
        const validationResponse = await entraAuthService.validateEmployee(
          loginResponse.accessToken
        );

        localStorage.setItem('entra_token', validationResponse.token);
        const userData: EntraUser = {
          employeeCode: validationResponse.employeeCode,
          employeeName: validationResponse.employeeName,
          email: validationResponse.email,
          role: validationResponse.role,
          isAdmin: validationResponse.isAdmin,
          isHR: validationResponse.isHR,
        };
        localStorage.setItem('entra_user', JSON.stringify(userData));

        // Update auth context with Entra user
        loginWithEntra(userData);

        navigate('/');
      }
    } catch (err: any) {
      setError(err.message || 'Entra ID login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const mockEmployees = getMockEmployees();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f8fafc',
      }}
    >
      <div
        style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          width: '100%',
          maxWidth: '400px',
          position: 'relative',
        }}
      >
        <button
          onClick={toggleLanguage}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            padding: '0.5rem',
            backgroundColor: 'white',
            color: '#6b7280',
            border: '1px solid #e5e7eb',
            borderRadius: '0.375rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            fontWeight: '500',
          }}
          title={language === 1 ? 'Switch to English' : 'Αλλαγή σε Ελληνικά'}
        >
          <Globe size={16} />
          {language === 1 ? 'EL' : 'EN'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <img
            src="/images/epsilonnet-logo-150.png"
            alt="Epsilon Net"
            style={{
              height: '50px',
              width: 'auto',
              objectFit: 'contain'
            }}
          />
        </div>

        <h1 style={{ marginBottom: '0.5rem', fontSize: '1.5rem' }}>
          Epsilon Net Bus Manager
        </h1>
        <p style={{ color: '#64748b', marginBottom: '2rem' }}>
          {t(translations.login.subtitle, language)}
        </p>

        {isDevelopmentMode ? (
          <div>
            <div
              style={{
                backgroundColor: '#fef3c7',
                border: '1px solid #fbbf24',
                padding: '0.75rem',
                borderRadius: '0.25rem',
                marginBottom: '1.5rem',
                fontSize: '0.875rem',
              }}
            >
              {t(translations.login.devMode, language)}
            </div>

            <form onSubmit={handleDevLogin}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  {t(translations.login.selectEmployee, language)}
                </label>
                <select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '0.25rem',
                    backgroundColor: 'white',
                  }}
                >
                  <option value="">{t(translations.login.selectOption, language)}</option>
                  {mockEmployees.map((emp) => (
                    <option key={emp.employeeCode} value={emp.employeeCode}>
                      {emp.employeeName} ({emp.employeeCode})
                      {emp.isAdmin && ' - Admin'}
                      {emp.isHR && ' - HR'}
                    </option>
                  ))}
                </select>
              </div>

              {error && (
                <div style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.875rem' }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.25rem',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  opacity: isLoading ? 0.7 : 1,
                  marginBottom: '0.75rem',
                }}
              >
                {isLoading ? t(translations.login.signingIn, language) : t(translations.login.devLogin, language)}
              </button>
            </form>

            <div
              style={{
                textAlign: 'center',
                margin: '1.5rem 0',
                color: '#94a3b8',
                fontSize: '0.875rem',
              }}
            >
              {t(translations.login.or, language)}
            </div>

            <button
              onClick={handleEntraLogin}
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '0.75rem',
                backgroundColor: 'white',
                color: '#1e293b',
                border: '1px solid #e2e8f0',
                borderRadius: '0.25rem',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 21 21"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M10 0H0V10H10V0Z" fill="#F25022" />
                <path d="M21 0H11V10H21V0Z" fill="#7FBA00" />
                <path d="M10 11H0V21H10V11Z" fill="#00A4EF" />
                <path d="M21 11H11V21H21V11Z" fill="#FFB900" />
              </svg>
              {t(translations.login.signInMicrosoftProd, language)}
            </button>

            <div
              style={{
                marginTop: '1.5rem',
                padding: '1rem',
                backgroundColor: '#f1f5f9',
                borderRadius: '0.25rem',
                fontSize: '0.75rem',
                color: '#64748b',
              }}
            >
              <strong>{t(translations.login.note, language)}:</strong> {t(translations.login.noteText, language)}
            </div>
          </div>
        ) : (
          <div>
            {error && (
              <div style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.875rem' }}>
                {error}
              </div>
            )}

            <button
              onClick={handleEntraLogin}
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '0.75rem',
                backgroundColor: '#0078d4',
                color: 'white',
                border: 'none',
                borderRadius: '0.25rem',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 21 21"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M10 0H0V10H10V0Z" fill="#F25022" />
                <path d="M21 0H11V10H21V0Z" fill="#7FBA00" />
                <path d="M10 11H0V21H10V11Z" fill="#00A4EF" />
                <path d="M21 11H11V21H21V11Z" fill="#FFB900" />
              </svg>
              {isLoading ? t(translations.login.signingIn, language) : t(translations.login.signInMicrosoft, language)}
            </button>
          </div>
        )}

        <div
          style={{
            marginTop: '1.5rem',
            textAlign: 'center',
            fontSize: '0.875rem',
            color: '#64748b',
          }}
        >
          <a
            href="/login"
            style={{
              color: '#2563eb',
              textDecoration: 'none',
            }}
          >
            {t(translations.login.useLegacy, language)}
          </a>
        </div>
      </div>
    </div>
  );
};
