import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useEmployee } from '../context/EmployeeContext';
import { translations, t } from '../translations/translations';
import { CalendarTab } from '../components/CalendarTab';
import { StopsTab } from '../components/StopsTab';
import { ReportsTab } from '../components/ReportsTab';
import { SettingsTab } from '../components/SettingsTab';

type TabType = 'calendar' | 'stops' | 'reports' | 'settings';

export const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('calendar');
  const { user } = useAuth();
  const { language } = useLanguage();
  const { employeeData } = useEmployee();

  const isAdminOrHR = user?.role?.toLowerCase() === 'admin' || user?.role?.toLowerCase() === 'hr';

  const tabStyle = (isActive: boolean) => ({
    padding: '0.5rem 1rem',
    backgroundColor: 'transparent',
    color: isActive ? '#3b82f6' : '#6b7280',
    border: 'none',
    borderBottom: isActive ? '2px solid #3b82f6' : '2px solid transparent',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: isActive ? '600' : '500',
    transition: 'all 0.15s ease',
    borderRadius: 0,
  });

  return (
    <div>
      <div style={{ marginBottom: '2rem', display: 'flex', gap: '0.25rem', borderBottom: '1px solid #e5e7eb' }}>
        <button
          onClick={() => setActiveTab('calendar')}
          style={tabStyle(activeTab === 'calendar')}
        >
          {t(translations.dashboard.tabs.calendar, language)}
        </button>
        <button
          onClick={() => setActiveTab('stops')}
          style={tabStyle(activeTab === 'stops')}
        >
          {t(translations.dashboard.tabs.stops, language)}
        </button>
        {isAdminOrHR && (
          <>
            <button
              onClick={() => setActiveTab('reports')}
              style={tabStyle(activeTab === 'reports')}
            >
              {t(translations.dashboard.tabs.reports, language)}
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              style={tabStyle(activeTab === 'settings')}
            >
              {t(translations.dashboard.tabs.settings, language)}
            </button>
          </>
        )}
      </div>

      <div>
        {activeTab === 'calendar' && <CalendarTab />}
        {activeTab === 'stops' && <StopsTab />}
        {activeTab === 'reports' && isAdminOrHR && <ReportsTab />}
        {activeTab === 'settings' && isAdminOrHR && <SettingsTab />}
      </div>
    </div>
  );
};
