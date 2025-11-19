import React, { useState, useEffect } from 'react';
import { MapPin, ArrowDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useEmployee } from '../context/EmployeeContext';
import { translations, t } from '../translations/translations';
import { apiClient } from '../services/api';

interface Stop {
  stopID: number;
  stopCode: string;
  stopName: string;
  latitude: number | null;
  longitude: number | null;
}

export const StopsTab: React.FC = () => {
  const { language } = useLanguage();
  const { employeeData } = useEmployee();
  const [stops, setStops] = useState<Stop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [direction, setDirection] = useState<'outbound' | 'inbound'>('outbound');

  useEffect(() => {
    const fetchStops = async () => {
      if (!employeeData?.branchID) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const data = await apiClient.get<Stop[]>(
          `/api/Stops/active-details?branchId=${employeeData.branchID}&languageId=${language}`
        );
        setStops(data);
      } catch (err: any) {
        console.error('Failed to fetch stops:', err);
        setError('Failed to load stops');
      } finally {
        setLoading(false);
      }
    };

    fetchStops();
  }, [employeeData?.branchID, language]);

  const handleStopClick = (stop: Stop) => {
    if (stop.latitude && stop.longitude) {
      window.open(`https://www.google.com/maps?q=${stop.latitude},${stop.longitude}`, '_blank');
    }
  };

  const displayedStops = direction === 'inbound' ? [...stops].reverse() : stops;

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '3rem',
        color: '#6b7280'
      }}>
        {t(translations.common.loading, language)}
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        padding: '1.5rem',
        backgroundColor: '#fee2e2',
        color: '#991b1b',
        borderRadius: '0.5rem',
        textAlign: 'center'
      }}>
        {error}
      </div>
    );
  }

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '600' }}>
          {t(translations.stops.title, language)}
        </h2>
        <div style={{
          backgroundColor: 'white',
          padding: '0.5rem',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          display: 'flex',
          gap: '0.5rem'
        }}>
          <button
            onClick={() => setDirection('outbound')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: direction === 'outbound' ? '#3b82f6' : 'transparent',
              color: direction === 'outbound' ? 'white' : '#6b7280',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
          >
            {t(translations.calendar.outbound, language)}
          </button>
          <button
            onClick={() => setDirection('inbound')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: direction === 'inbound' ? '#3b82f6' : 'transparent',
              color: direction === 'inbound' ? 'white' : '#6b7280',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
          >
            {t(translations.calendar.inbound, language)}
          </button>
        </div>
      </div>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1rem',
        maxWidth: '600px',
        margin: '0 auto'
      }}>
        {displayedStops.map((stop, index) => (
          <React.Fragment key={stop.stopID}>
            <div
              onClick={() => handleStopClick(stop)}
              style={{
                width: '100%',
                padding: '1.5rem',
                backgroundColor: 'white',
                borderRadius: '0.75rem',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                cursor: stop.latitude && stop.longitude ? 'pointer' : 'default',
                transition: 'all 0.2s',
                border: '2px solid transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}
              onMouseEnter={(e) => {
                if (stop.latitude && stop.longitude) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
                  e.currentTarget.style.borderColor = '#3b82f6';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                e.currentTarget.style.borderColor = 'transparent';
              }}
            >
              <div style={{
                padding: '1rem',
                backgroundColor: stop.latitude && stop.longitude ? '#dbeafe' : '#f3f4f6',
                borderRadius: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <MapPin
                  size={32}
                  color={stop.latitude && stop.longitude ? '#3b82f6' : '#9ca3af'}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: '1.125rem',
                  fontWeight: '600',
                  color: '#1e293b',
                  marginBottom: '0.25rem'
                }}>
                  {stop.stopName}
                </div>
                <div style={{
                  fontSize: '0.875rem',
                  color: '#64748b'
                }}>
                  {stop.stopCode}
                </div>
              </div>
              {stop.latitude && stop.longitude && (
                <div style={{
                  fontSize: '0.75rem',
                  color: '#3b82f6',
                  fontWeight: '500'
                }}>
                  {t(translations.stops.viewOnMap, language)}
                </div>
              )}
            </div>
            {index < displayedStops.length - 1 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#3b82f6'
              }}>
                <ArrowDown size={24} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {stops.length === 0 && !loading && (
        <div style={{
          textAlign: 'center',
          padding: '3rem',
          color: '#6b7280'
        }}>
          {t(translations.stops.noStops, language)}
        </div>
      )}
    </div>
  );
};
