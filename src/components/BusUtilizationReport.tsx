import React, { useState } from 'react';
import { Calendar, TrendingUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations, t } from '../translations/translations';

interface DailyUtilization {
  date: string;
  bookings: number;
}

const mockData = {
  totalBookings: 456,
  averagePerDay: 22.8,
  dailyData: [
    { date: '2025-11-01', bookings: 24 },
    { date: '2025-11-02', bookings: 21 },
    { date: '2025-11-03', bookings: 19 },
    { date: '2025-11-04', bookings: 25 },
    { date: '2025-11-05', bookings: 23 },
    { date: '2025-11-08', bookings: 26 },
    { date: '2025-11-09', bookings: 20 },
    { date: '2025-11-10', bookings: 22 },
    { date: '2025-11-11', bookings: 24 },
    { date: '2025-11-12', bookings: 21 },
    { date: '2025-11-15', bookings: 23 },
    { date: '2025-11-16', bookings: 25 },
    { date: '2025-11-17', bookings: 19 },
    { date: '2025-11-18', bookings: 27 },
    { date: '2025-11-19', bookings: 22 },
    { date: '2025-11-22', bookings: 24 },
    { date: '2025-11-23', bookings: 21 },
    { date: '2025-11-24', bookings: 23 },
    { date: '2025-11-25', bookings: 20 },
    { date: '2025-11-26', bookings: 26 }
  ] as DailyUtilization[]
};

export const BusUtilizationReport: React.FC = () => {
  const { language } = useLanguage();
  const [startDate, setStartDate] = useState('2025-11-01');
  const [endDate, setEndDate] = useState('2025-11-26');
  const [selectedBranch, setSelectedBranch] = useState('branch1');

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 1 ? 'el-GR' : 'en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div>
      <div style={{
        backgroundColor: 'white',
        padding: '1.5rem',
        borderRadius: '0.75rem',
        marginBottom: '2rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'end' }}>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
              {t(translations.reports.utilization.startDate, language)}
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{
                width: '100%',
                padding: '0.625rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                color: '#1e293b'
              }}
            />
          </div>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
              {t(translations.reports.utilization.endDate, language)}
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              style={{
                width: '100%',
                padding: '0.625rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                color: '#1e293b'
              }}
            />
          </div>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
              {t(translations.reports.daily.branch, language)}
            </label>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              style={{
                width: '100%',
                padding: '0.625rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                color: '#1e293b',
                backgroundColor: 'white'
              }}
            >
              <option value="branch1">Branch 1</option>
              <option value="branch2">Branch 2</option>
              <option value="branch3">Branch 3</option>
            </select>
          </div>
        </div>
      </div>

      <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '0.75rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          <div style={{
            padding: '1.5rem',
            backgroundColor: '#ede9fe',
            borderRadius: '0.75rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
          }}>
            <div style={{ padding: '1rem', backgroundColor: '#8b5cf6', borderRadius: '0.5rem' }}>
              <Calendar size={32} color="white" />
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: '#5b21b6', fontWeight: '500' }}>
                {t(translations.reports.utilization.totalBookings, language)}
              </div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: '#4c1d95' }}>
                {mockData.totalBookings}
              </div>
            </div>
          </div>

          <div style={{
            padding: '1.5rem',
            backgroundColor: '#fef3c7',
            borderRadius: '0.75rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
          }}>
            <div style={{ padding: '1rem', backgroundColor: '#f59e0b', borderRadius: '0.5rem' }}>
              <TrendingUp size={32} color="white" />
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: '#92400e', fontWeight: '500' }}>
                {t(translations.reports.utilization.averagePerDay, language)}
              </div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: '#78350f' }}>
                {mockData.averagePerDay}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '0.75rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1.5rem', color: '#1e293b' }}>
          {t(translations.reports.utilization.dailyBreakdown, language)}
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: '0.5rem',
          maxHeight: '500px',
          overflowY: 'auto'
        }}>
          {mockData.dailyData.map((day, idx) => (
            <React.Fragment key={day.date}>
              <div style={{
                padding: '1rem',
                backgroundColor: idx % 2 === 0 ? '#f9fafb' : 'white',
                borderRadius: '0.375rem',
                fontWeight: '500',
                color: '#374151'
              }}>
                {formatDate(day.date)}
              </div>
              <div style={{
                padding: '1rem',
                backgroundColor: idx % 2 === 0 ? '#f9fafb' : 'white',
                borderRadius: '0.375rem',
                textAlign: 'right'
              }}>
                <span style={{
                  padding: '0.25rem 0.75rem',
                  backgroundColor: '#dbeafe',
                  color: '#1e40af',
                  borderRadius: '9999px',
                  fontSize: '0.875rem',
                  fontWeight: '600'
                }}>
                  {day.bookings}
                </span>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
