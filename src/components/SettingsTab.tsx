import React, { useState } from 'react';
import { Building2, MapPin, Clock, Users } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations, t } from '../translations/translations';
import { CompanySettings } from '../pages/CompanySettings';

export const SettingsTab: React.FC = () => {
  const { language } = useLanguage();
  const [showCompanySettings, setShowCompanySettings] = useState(false);

  if (showCompanySettings) {
    return (
      <div>
        <button
          onClick={() => setShowCompanySettings(false)}
          style={{
            marginBottom: '1.5rem',
            padding: '0.5rem 1rem',
            backgroundColor: '#6b7280',
            color: 'white',
            border: 'none',
            borderRadius: '0.375rem',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          ← {t(translations.settings.title, language)}
        </button>
        <CompanySettings />
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: '600' }}>{t(translations.settings.title, language)}</h2>

      <div style={{ display: 'grid', gap: '1.5rem', maxWidth: '800px' }}>
        <div style={{
          padding: '1.5rem',
          backgroundColor: 'white',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Building2 size={24} color="#3b82f6" />
            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '600' }}>{t(translations.settings.companyManagement.title, language)}</h3>
          </div>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            {t(translations.settings.companyManagement.description, language)}
          </p>
          <button
            onClick={() => setShowCompanySettings(true)}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer'
            }}
          >
            {t(translations.settings.companyManagement.button, language)}
          </button>
        </div>

        <div style={{
          padding: '1.5rem',
          backgroundColor: 'white',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <MapPin size={24} color="#22c55e" />
            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '600' }}>{t(translations.settings.busStops.title, language)}</h3>
          </div>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            {t(translations.settings.busStops.description, language)}
          </p>
          <button style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#22c55e',
            color: 'white',
            border: 'none',
            borderRadius: '0.375rem',
            cursor: 'pointer'
          }}>
            {t(translations.settings.busStops.button, language)}
          </button>
        </div>

        <div style={{
          padding: '1.5rem',
          backgroundColor: 'white',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Clock size={24} color="#f59e0b" />
            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '600' }}>{t(translations.settings.scheduleSettings.title, language)}</h3>
          </div>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            {t(translations.settings.scheduleSettings.description, language)}
          </p>
          <button style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#f59e0b',
            color: 'white',
            border: 'none',
            borderRadius: '0.375rem',
            cursor: 'pointer'
          }}>
            {t(translations.settings.scheduleSettings.button, language)}
          </button>
        </div>

        <div style={{
          padding: '1.5rem',
          backgroundColor: 'white',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Users size={24} color="#8b5cf6" />
            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '600' }}>{t(translations.settings.userPermissions.title, language)}</h3>
          </div>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            {t(translations.settings.userPermissions.description, language)}
          </p>
          <button style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#8b5cf6',
            color: 'white',
            border: 'none',
            borderRadius: '0.375rem',
            cursor: 'pointer'
          }}>
            {t(translations.settings.userPermissions.button, language)}
          </button>
        </div>
      </div>
    </div>
  );
};
