import React, { useState } from 'react';
import { Users, Bus, ChevronDown, ChevronUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations, t } from '../translations/translations';

interface StopData {
  stopName: string;
  employeeCount: number;
  employees: string[];
}

interface DirectionData {
  totalBooked: number;
  freeSeats: number;
  stops: StopData[];
}

const mockData: { outbound: DirectionData; inbound: DirectionData } = {
  outbound: {
    totalBooked: 42,
    freeSeats: 8,
    stops: [
      {
        stopName: 'Central Station',
        employeeCount: 15,
        employees: ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Williams', 'David Brown', 'Emily Davis', 'Chris Wilson', 'Amanda Taylor', 'Mark Anderson', 'Lisa Martinez', 'Robert Garcia', 'Jennifer Rodriguez', 'Michael Lee', 'Jessica White', 'Daniel Harris']
      },
      {
        stopName: 'North Plaza',
        employeeCount: 12,
        employees: ['Tom Wilson', 'Anna Clark', 'James Lewis', 'Mary Walker', 'Paul Hall', 'Nancy Allen', 'Kevin Young', 'Betty King', 'George Wright', 'Helen Scott', 'Steven Green', 'Karen Adams']
      },
      {
        stopName: 'East Terminal',
        employeeCount: 10,
        employees: ['Peter Parker', 'Susan Moore', 'Frank Miller', 'Linda Davis', 'Carl Thompson', 'Ruth White', 'Jack Robinson', 'Donna Martinez', 'Henry Clark', 'Joyce Anderson']
      },
      {
        stopName: 'West Park',
        employeeCount: 5,
        employees: ['William Taylor', 'Patricia Thomas', 'Richard Jackson', 'Barbara Martin', 'Charles Lee']
      }
    ]
  },
  inbound: {
    totalBooked: 38,
    freeSeats: 12,
    stops: [
      {
        stopName: 'West Park',
        employeeCount: 4,
        employees: ['William Taylor', 'Patricia Thomas', 'Richard Jackson', 'Barbara Martin']
      },
      {
        stopName: 'East Terminal',
        employeeCount: 9,
        employees: ['Peter Parker', 'Susan Moore', 'Frank Miller', 'Linda Davis', 'Carl Thompson', 'Ruth White', 'Jack Robinson', 'Donna Martinez', 'Henry Clark']
      },
      {
        stopName: 'North Plaza',
        employeeCount: 11,
        employees: ['Tom Wilson', 'Anna Clark', 'James Lewis', 'Mary Walker', 'Paul Hall', 'Nancy Allen', 'Kevin Young', 'Betty King', 'George Wright', 'Helen Scott', 'Steven Green']
      },
      {
        stopName: 'Central Station',
        employeeCount: 14,
        employees: ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Williams', 'David Brown', 'Emily Davis', 'Chris Wilson', 'Amanda Taylor', 'Mark Anderson', 'Lisa Martinez', 'Robert Garcia', 'Jennifer Rodriguez', 'Michael Lee', 'Jessica White']
      }
    ]
  }
};

export const DailyReport: React.FC = () => {
  const { language } = useLanguage();
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [selectedBranch, setSelectedBranch] = useState('branch1');
  const [expandedStops, setExpandedStops] = useState<{ [key: string]: boolean }>({});

  const toggleStop = (direction: string, stopName: string) => {
    const key = `${direction}-${stopName}`;
    setExpandedStops(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const renderDirection = (title: string, data: DirectionData, directionKey: string) => (
    <div style={{ marginBottom: '2rem' }}>
      <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1.5rem', color: '#1e293b' }}>
        {title}
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{
          padding: '1.5rem',
          backgroundColor: '#dbeafe',
          borderRadius: '0.75rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}>
          <div style={{ padding: '1rem', backgroundColor: '#3b82f6', borderRadius: '0.5rem' }}>
            <Users size={32} color="white" />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: '#1e40af', fontWeight: '500' }}>
              {t(translations.reports.daily.totalBooked, language)}
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#1e3a8a' }}>
              {data.totalBooked}
            </div>
          </div>
        </div>

        <div style={{
          padding: '1.5rem',
          backgroundColor: '#d1fae5',
          borderRadius: '0.75rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}>
          <div style={{ padding: '1rem', backgroundColor: '#10b981', borderRadius: '0.5rem' }}>
            <Bus size={32} color="white" />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: '#065f46', fontWeight: '500' }}>
              {t(translations.reports.daily.freeSeats, language)}
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#064e3b' }}>
              {data.freeSeats}
            </div>
          </div>
        </div>
      </div>

      <div>
        <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#374151' }}>
          {t(translations.reports.daily.employeesPerStop, language)}
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {data.stops.map((stop) => {
            const key = `${directionKey}-${stop.stopName}`;
            const isExpanded = expandedStops[key];

            return (
              <div key={stop.stopName} style={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
                overflow: 'hidden'
              }}>
                <div
                  onClick={() => toggleStop(directionKey, stop.stopName)}
                  style={{
                    padding: '1rem 1.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    backgroundColor: isExpanded ? '#f9fafb' : 'white',
                    transition: 'background-color 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '1rem', fontWeight: '600', color: '#1e293b' }}>
                      {stop.stopName}
                    </span>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      backgroundColor: '#dbeafe',
                      color: '#1e40af',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      fontWeight: '600'
                    }}>
                      {stop.employeeCount}
                    </span>
                  </div>
                  {isExpanded ? <ChevronUp size={20} color="#6b7280" /> : <ChevronDown size={20} color="#6b7280" />}
                </div>
                {isExpanded && (
                  <div style={{
                    padding: '1rem 1.25rem',
                    borderTop: '1px solid #e5e7eb',
                    backgroundColor: '#f9fafb'
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem' }}>
                      {stop.employees.map((employee, idx) => (
                        <div key={idx} style={{
                          padding: '0.5rem 0.75rem',
                          backgroundColor: 'white',
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem',
                          color: '#374151',
                          border: '1px solid #e5e7eb'
                        }}>
                          {employee}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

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
              {t(translations.reports.daily.date, language)}
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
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
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        {renderDirection(t(translations.calendar.outbound, language), mockData.outbound, 'outbound')}
        {renderDirection(t(translations.calendar.inbound, language), mockData.inbound, 'inbound')}
      </div>
    </div>
  );
};
