import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PublicClientApplication } from '@azure/msal-browser';
import { msalConfig } from '../config/authConfig';
import { entraAuthService } from '../services/entraAuthService';
import type { EntraUser } from '../types/entra';

export const EntraCallback: React.FC = () => {
  const [error, setError] = useState<string>('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const msalInstance = new PublicClientApplication(msalConfig);
        await msalInstance.initialize();

        const response = await msalInstance.handleRedirectPromise();

        if (response && response.accessToken) {
          const validationResponse = await entraAuthService.validateEmployee(
            response.accessToken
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

          navigate('/');
        } else {
          setError('Authentication failed: No access token received');
          setTimeout(() => navigate('/entra/login'), 3000);
        }
      } catch (err: any) {
        console.error('Callback error:', err);
        setError(err.message || 'Authentication callback failed');
        setTimeout(() => navigate('/entra/login'), 3000);
      }
    };

    handleCallback();
  }, [navigate]);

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
          textAlign: 'center',
          maxWidth: '400px',
        }}
      >
        {error ? (
          <div>
            <div
              style={{
                width: '48px',
                height: '48px',
                margin: '0 auto 1rem',
                backgroundColor: '#fee2e2',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg
                width="24"
                height="24"
                fill="none"
                stroke="#dc2626"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <h2 style={{ marginBottom: '0.5rem', color: '#dc2626' }}>Authentication Failed</h2>
            <p style={{ color: '#64748b', marginBottom: '1rem' }}>{error}</p>
            <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>
              Redirecting to login page...
            </p>
          </div>
        ) : (
          <div>
            <div
              style={{
                width: '48px',
                height: '48px',
                margin: '0 auto 1rem',
                border: '4px solid #e2e8f0',
                borderTop: '4px solid #2563eb',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
              }}
            />
            <h2 style={{ marginBottom: '0.5rem' }}>Processing Authentication</h2>
            <p style={{ color: '#64748b' }}>Please wait while we verify your credentials...</p>
          </div>
        )}

        <style>
          {`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}
        </style>
      </div>
    </div>
  );
};
