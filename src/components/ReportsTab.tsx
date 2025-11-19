import React, { useState } from 'react';
import { FileText, Calendar, BarChart3 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations, t } from '../translations/translations';
import { DailyReport } from './DailyReport';
import { BusUtilizationReport } from './BusUtilizationReport';

type ReportType = 'menu' | 'daily' | 'utilization';

export const ReportsTab: React.FC = () => {
  const { language } = useLanguage();
  const [activeReport, setActiveReport] = useState<ReportType>('menu');

  if (activeReport === 'daily') {
    return (
      <div>
        <button
          onClick={() => setActiveReport('menu')}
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
          ← {t(translations.reports.title, language)}
        </button>
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: '600' }}>
          {t(translations.reports.daily.title, language)}
        </h2>
        <DailyReport />
      </div>
    );
  }

  if (activeReport === 'utilization') {
    return (
      <div>
        <button
          onClick={() => setActiveReport('menu')}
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
          ← {t(translations.reports.title, language)}
        </button>
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: '600' }}>
          {t(translations.reports.utilization.title, language)}
        </h2>
        <BusUtilizationReport />
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: '600' }}>{t(translations.reports.title, language)}</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <div style={{
          padding: '1.5rem',
          backgroundColor: 'white',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ padding: '0.75rem', backgroundColor: '#dbeafe', borderRadius: '0.5rem' }}>
              <Calendar size={24} color="#3b82f6" />
            </div>
            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '600' }}>{t(translations.reports.daily.title, language)}</h3>
          </div>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            {t(translations.reports.daily.description, language)}
          </p>
          <button
            onClick={() => setActiveReport('daily')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              width: '100%'
            }}
          >
            {t(translations.reports.viewReport, language)}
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
            <div style={{ padding: '0.75rem', backgroundColor: '#fef3c7', borderRadius: '0.5rem' }}>
              <BarChart3 size={24} color="#f59e0b" />
            </div>
            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '600' }}>{t(translations.reports.utilization.title, language)}</h3>
          </div>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            {t(translations.reports.utilization.description, language)}
          </p>
          <button
            onClick={() => setActiveReport('utilization')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#f59e0b',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              width: '100%'
            }}
          >
            {t(translations.reports.viewReport, language)}
          </button>
        </div>
      </div>
    </div>
  );
};
