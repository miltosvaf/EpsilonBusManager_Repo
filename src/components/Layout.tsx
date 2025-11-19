import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useEmployee } from '../context/EmployeeContext';
import { translations, t } from '../translations/translations';
import { Globe } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const { language, toggleLanguage } = useLanguage();
  const { employeeData } = useEmployee();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/entra/login');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e2e8f0',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div
            onClick={() => navigate('/')}
            style={{
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <img
              src="/images/epsilonnet-logo-150.png"
              alt="Epsilon Net"
              style={{
                height: '40px',
                width: 'auto',
                objectFit: 'contain'
              }}
            />
            <span style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1e293b' }}>
              Epsilon Net Bus Manager
            </span>
          </div>
        </div>
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              onClick={toggleLanguage}
              style={{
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
            <button
              onClick={handleLogout}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontWeight: '500',
              }}
            >
              {t(translations.layout.logout, language)}
            </button>
          </div>
        )}
      </header>
      {employeeData && (
        <div style={{
          backgroundColor: 'white',
          borderBottom: '1px solid #e2e8f0',
          padding: '1rem 2rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '2rem',
        }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: '500' }}>
              {t(translations.employeeInfo.employeeCode, language)}
            </div>
            <div style={{ fontSize: '1rem', color: '#1e293b', fontWeight: '600' }}>
              {user?.username || '-'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: '500' }}>
              {t(translations.employeeInfo.employeeName, language)}
            </div>
            <div style={{ fontSize: '1rem', color: '#1e293b', fontWeight: '600' }}>
              {employeeData.employeeName}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: '500' }}>
              {t(translations.employeeInfo.companyName, language)}
            </div>
            <div style={{ fontSize: '1rem', color: '#1e293b', fontWeight: '600' }}>
              {employeeData.companyName}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: '500' }}>
              {t(translations.employeeInfo.branchName, language)}
            </div>
            <div style={{ fontSize: '1rem', color: '#1e293b', fontWeight: '600' }}>
              {employeeData.branchName}
            </div>
          </div>
        </div>
      )}
      <main style={{ flex: 1, padding: '2rem', backgroundColor: '#f9fafb' }}>
        {children}
      </main>
    </div>
  );
};
