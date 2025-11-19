import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useEmployee } from '../context/EmployeeContext';
import { useBusinessLogic } from '../context/BusinessLogicContext';
import { translations, t } from '../translations/translations';
import { apiClient } from '../services/api';

interface CalendarBooking {
  calendarDate: string;
  outboundStopCode: string;
  outboundStopName: string;
  inboundStopCode: string;
  inboundStopName: string;
}

interface Booking {
  date: string;
  outboundStop: string;
  inboundStop: string;
}

interface Stop {
  stopCode: string;
  stopName: string;
  isActive: number;
}

export const CalendarTab: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 10, 1));
  const [businessDays, setBusinessDays] = useState<Set<string>>(new Set());
  const [calendarBookings, setCalendarBookings] = useState<Map<string, CalendarBooking>>(new Map());
  const [isLoading, setIsLoading] = useState(false);
  const [bookingType, setBookingType] = useState<'all' | 'specific'>('all');
  const [fromDate, setFromDate] = useState('');
  const [tillDate, setTillDate] = useState('');
  const [selectedDays, setSelectedDays] = useState({
    monday: false,
    tuesday: false,
    wednesday: false,
    thursday: false,
    friday: false,
    saturday: false,
    sunday: false,
  });
  const [selectedStop, setSelectedStop] = useState('');
  const [direction, setDirection] = useState<'both' | 'outbound' | 'inbound'>('both');
  const [stops, setStops] = useState<Stop[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [showMassBookingModal, setShowMassBookingModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedBookingDate, setSelectedBookingDate] = useState('');
  const [bookingStop, setBookingStop] = useState('');
  const [bookingDirection, setBookingDirection] = useState<'both' | 'outbound' | 'inbound'>('both');
  const [bookingErrorMessage, setBookingErrorMessage] = useState('');
  const { language } = useLanguage();
  const { employeeData } = useEmployee();
  const { getRuleAsNumber, getRule } = useBusinessLogic();

  const defaultShowWeekends = employeeData
    ? !(employeeData.operatesSaturday === 0 && employeeData.operatesSunday === 0)
    : true;
  const [showWeekends, setShowWeekends] = useState(defaultShowWeekends);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    return firstDay === 0 ? 6 : firstDay - 1;
  };

  const isBusinessDay = (dateStr: string): boolean => {
    return businessDays.has(dateStr);
  };

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getBookingForDate = (dateStr: string): Booking | undefined => {
    const calendarBooking = calendarBookings.get(dateStr);
    if (calendarBooking) {
      return {
        date: dateStr,
        outboundStop: calendarBooking.outboundStopName,
        inboundStop: calendarBooking.inboundStopName,
      };
    }
    return undefined;
  };

  const getNthBusinessDayBefore = (targetDateStr: string, n: number): string | null => {
    const businessDaysArray = Array.from(businessDays).sort();
    const targetIndex = businessDaysArray.indexOf(targetDateStr);
    if (targetIndex === -1) return null;
    const nthBeforeIndex = targetIndex - n;
    if (nthBeforeIndex < 0) return null;
    return businessDaysArray[nthBeforeIndex];
  };

  const getNthBusinessDayBeforeToday = (n: number): string | null => {
    const businessDaysArray = Array.from(businessDays).sort();
    const today = formatDate(new Date());
    const todayIndex = businessDaysArray.indexOf(today);

    if (todayIndex === -1) return null;

    const nthBeforeIndex = todayIndex - n;
    if (nthBeforeIndex < 0) return null;

    return businessDaysArray[nthBeforeIndex];
  };

  const isBookingDisabled = (dateStr: string): boolean => {
    const blockBeforeDays = getRuleAsNumber('BlockBeforeDays');
    if (blockBeforeDays === null || blockBeforeDays < 0) return false;

    // Calculate the cutoff date: N+1 business days before today
    const cutoffDaysBack = blockBeforeDays + 1;
    const cutoffDate = getNthBusinessDayBeforeToday(cutoffDaysBack);

    // If booking date is before or on cutoff date, disable it
    if (cutoffDate && dateStr <= cutoffDate) {
      return true;
    }

    // Check if this is exactly N business days before today (needs time validation)
    const nthDayBeforeToday = getNthBusinessDayBeforeToday(blockBeforeDays);
    if (nthDayBeforeToday && dateStr === nthDayBeforeToday) {
      return false; // Allow but will check time in the modal
    }

    // Allow booking for dates after the cutoff
    return false;
  };

  const isTimeValidationRequired = (dateStr: string): boolean => {
    const blockBeforeDays = getRuleAsNumber('BlockBeforeDays');
    if (blockBeforeDays === null || blockBeforeDays < 0) return false;

    const nthDayBeforeToday = getNthBusinessDayBeforeToday(blockBeforeDays);

    return nthDayBeforeToday !== null && dateStr === nthDayBeforeToday;
  };

  const fetchBusinessDays = async (date: Date) => {
    setIsLoading(true);
    try {
      const year = date.getFullYear();
      const month = date.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);

      // Always include today and some days back for cutoff calculation
      const today = new Date();
      const blockBeforeDays = getRuleAsNumber('BlockBeforeDays') || 0;
      const daysToFetchBack = (blockBeforeDays + 1) * 2 + 30; // Extra buffer to ensure we have enough business days
      const extendedStart = new Date(today);
      extendedStart.setDate(today.getDate() - daysToFetchBack);

      // Use the earlier of the two dates
      const actualStart = firstDay < extendedStart ? firstDay : extendedStart;
      // Use the later of the two dates
      const actualEnd = lastDay > today ? lastDay : today;

      const startDate = formatDate(actualStart);
      const endDate = formatDate(actualEnd);

      const branchID = employeeData?.branchID || 1;
      console.log('Fetching business days:', { startDate, endDate, branchID });
      const response = await apiClient.getBusinessDays(startDate, endDate, branchID);

      const businessDaysSet = new Set(
        response.map(item => item.businessDay.split('T')[0])
      );
      setBusinessDays(businessDaysSet);
    } catch (error) {
      console.error('Failed to fetch business days:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCalendarBookings = async (date: Date) => {
    if (!employeeData?.employeeID) return;

    try {
      const year = date.getFullYear();
      const month = date.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);

      const startDate = formatDate(firstDay);
      const endDate = formatDate(lastDay);

      console.log('Fetching calendar bookings:', { startDate, endDate, employeeId: employeeData.employeeID, languageId: language });
      const response = await apiClient.getEmployeeCalendar(startDate, endDate, employeeData.employeeID, language);

      const bookingsMap = new Map<string, CalendarBooking>();
      response.forEach((booking: CalendarBooking) => {
        const dateStr = booking.calendarDate.split('T')[0];
        bookingsMap.set(dateStr, booking);
      });
      setCalendarBookings(bookingsMap);
    } catch (error) {
      console.error('Failed to fetch calendar bookings:', error);
    }
  };

  useEffect(() => {
    fetchBusinessDays(currentDate);
    fetchCalendarBookings(currentDate);
  }, [currentDate, employeeData?.employeeID, language]);

  useEffect(() => {
    if (employeeData) {
      const shouldShowWeekends = !(employeeData.operatesSaturday === 0 && employeeData.operatesSunday === 0);
      setShowWeekends(shouldShowWeekends);
    }
  }, [employeeData]);

  useEffect(() => {
    if (showMassBookingModal || showBookingModal) {
      fetchStops();
    }
  }, [showMassBookingModal, showBookingModal, language]);

  const fetchStops = async () => {
    try {
      const branchId = employeeData?.branchID || 1;
      const showOnlyActive = 1;
      const languageId = language;

      console.log('Fetching stops with params:', { branchId, showOnlyActive, languageId });
      const stops = await apiClient.get<Stop[]>('/api/Stops/sp', {
        params: {
          branchId,
          showOnlyActive,
          languageId
        }
      });

      console.log('Stops response:', stops);
      setStops(stops);
    } catch (error) {
      console.error('Failed to fetch stops:', error);
    }
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleCancelBooking = (dateStr: string) => {
    alert(`Cancelling booking for ${dateStr}`);
  };

  const handleNewBooking = (dateStr: string) => {
    setSelectedBookingDate(dateStr);
    setBookingStop('');
    setBookingDirection('both');
    setBookingErrorMessage('');
    setShowBookingModal(true);
  };

  const getMinDate = () => {
    const today = new Date();
    const minDate = new Date(today);
    minDate.setDate(today.getDate() + 2);
    return minDate.toISOString().split('T')[0];
  };

  const handleMassBookingSubmit = async () => {
    setErrorMessage('');

    if (!selectedStop) {
      setErrorMessage('Please select a stop');
      return;
    }

    if (!fromDate) {
      setErrorMessage('From date is required');
      return;
    }

    if (bookingType === 'specific') {
      const hasSelectedDay = Object.values(selectedDays).some(day => day);
      if (!hasSelectedDay) {
        setErrorMessage('Please select at least one day of the week');
        return;
      }
    }

    setErrorMessage('Not Yet Implemented');
  };

  const handleDayToggle = (day: keyof typeof selectedDays) => {
    setSelectedDays(prev => ({ ...prev, [day]: !prev[day] }));
  };

  const resetModal = () => {
    setBookingType('all');
    setFromDate('');
    setTillDate('');
    setSelectedDays({
      monday: false,
      tuesday: false,
      wednesday: false,
      thursday: false,
      friday: false,
      saturday: false,
      sunday: false,
    });
    setSelectedStop('');
    setDirection('both');
    setErrorMessage('');
  };

  const handleModalClose = () => {
    resetModal();
    setShowMassBookingModal(false);
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDayOfMonth = getFirstDayOfMonth(currentDate);
  const locale = language === 1 ? 'el-GR' : 'en-US';
  const monthName = currentDate.toLocaleDateString(locale, { month: 'long', year: 'numeric' });

  const days = [];

  if (showWeekends) {
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} style={{ minHeight: '120px' }} />);
    }
  } else {
    const adjustedFirstDay = firstDayOfMonth > 4 ? 0 : firstDayOfMonth;
    for (let i = 0; i < adjustedFirstDay; i++) {
      days.push(<div key={`empty-${i}`} style={{ minHeight: '120px' }} />);
    }
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    if (!showWeekends && isWeekend) {
      continue;
    }

    const dateStr = formatDate(date);
    const isNonWorking = !isBusinessDay(dateStr);
    const booking = getBookingForDate(dateStr);

    days.push(
      <div
        key={day}
        style={{
          minHeight: '120px',
          padding: '0.75rem',
          border: '1px solid #e5e7eb',
          borderRadius: '0.5rem',
          backgroundColor: isNonWorking ? '#f9fafb' : 'white',
          opacity: isNonWorking ? 0.6 : 1,
        }}
      >
        <div style={{ fontWeight: '600', marginBottom: '0.5rem', color: isNonWorking ? '#9ca3af' : '#111827' }}>
          {day}
        </div>
        {!isNonWorking && booking && (
          <div style={{ fontSize: '0.75rem', color: '#059669', marginBottom: '0.5rem' }}>
            <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{t(translations.calendar.booked, language)}</div>
            <div style={{ marginBottom: '0.125rem' }}>{t(translations.calendar.outbound, language)}: {booking.outboundStop}</div>
            <div style={{ marginBottom: '0.5rem' }}>{t(translations.calendar.inbound, language)}: {booking.inboundStop}</div>
            <button
              onClick={() => handleCancelBooking(dateStr)}
              disabled={isBookingDisabled(dateStr)}
              style={{
                fontSize: '0.75rem',
                padding: '0.25rem 0.5rem',
                backgroundColor: isBookingDisabled(dateStr) ? '#9ca3af' : '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '0.25rem',
                cursor: isBookingDisabled(dateStr) ? 'not-allowed' : 'pointer',
                opacity: isBookingDisabled(dateStr) ? 0.5 : 1,
              }}
            >
              {t(translations.calendar.cancel, language)}
            </button>
          </div>
        )}
        {!isNonWorking && !booking && (
          <button
            onClick={() => handleNewBooking(dateStr)}
            disabled={isBookingDisabled(dateStr)}
            style={{
              fontSize: '0.75rem',
              padding: '0.25rem 0.5rem',
              backgroundColor: isBookingDisabled(dateStr) ? '#9ca3af' : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.25rem',
              cursor: isBookingDisabled(dateStr) ? 'not-allowed' : 'pointer',
              width: '100%',
              opacity: isBookingDisabled(dateStr) ? 0.5 : 1,
            }}
          >
            {t(translations.calendar.book, language)}
          </button>
        )}
      </div>
    );
  }

  const handleMassCancellation = () => {
    alert('Not Yet Implemented');
  };

  const handleBookingSubmit = async () => {
    setBookingErrorMessage('');

    if (!bookingStop) {
      setBookingErrorMessage('Please select a stop');
      return;
    }

    if (isTimeValidationRequired(selectedBookingDate)) {
      const blockAfterHour = getRule('BlockAfterHourOnDay');
      if (blockAfterHour) {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

        if (currentTime >= blockAfterHour) {
          const blockMessageKey = language === 1 ? 'BlockMessageLang1' : 'BlockMessageLang2';
          const blockMessage = getRule(blockMessageKey);
          setBookingErrorMessage(blockMessage || 'Booking is not allowed at this time');
          return;
        }
      }
    }

    setBookingErrorMessage('Not Yet Implemented');
  };

  const handleBookingModalClose = () => {
    setShowBookingModal(false);
    setSelectedBookingDate('');
    setBookingStop('');
    setBookingDirection('both');
    setBookingErrorMessage('');
  };

  const formatBookingDate = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    const locale = language === 1 ? 'el-GR' : 'en-US';
    return date.toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '600' }}>{monthName}</h2>
          <button
            onClick={() => setShowMassBookingModal(true)}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '600',
            }}
          >
            {t(translations.calendar.massBooking, language)}
          </button>
          <button
            onClick={handleMassCancellation}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '600',
            }}
          >
            {t(translations.calendar.massCancellation, language)}
          </button>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginLeft: '0.5rem' }}>
            <input
              type="checkbox"
              checked={showWeekends}
              onChange={(e) => setShowWeekends(e.target.checked)}
              style={{ cursor: 'pointer', width: '16px', height: '16px' }}
            />
            <span style={{ fontSize: '0.875rem', color: '#374151' }}>
              {language === 1 ? 'Εμφάνιση Σαββατοκύριακων' : 'Show Weekends'}
            </span>
          </label>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={previousMonth}
            style={{
              padding: '0.5rem',
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={nextMonth}
            style={{
              padding: '0.5rem',
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: showWeekends ? 'repeat(7, 1fr)' : 'repeat(5, 1fr)', gap: '0.5rem', marginBottom: '0.5rem' }}>
        {(showWeekends ? [
          t(translations.calendar.days.mon, language),
          t(translations.calendar.days.tue, language),
          t(translations.calendar.days.wed, language),
          t(translations.calendar.days.thu, language),
          t(translations.calendar.days.fri, language),
          t(translations.calendar.days.sat, language),
          t(translations.calendar.days.sun, language)
        ] : [
          t(translations.calendar.days.mon, language),
          t(translations.calendar.days.tue, language),
          t(translations.calendar.days.wed, language),
          t(translations.calendar.days.thu, language),
          t(translations.calendar.days.fri, language)
        ]).map((day, index) => (
          <div key={index} style={{ textAlign: 'center', fontWeight: '600', padding: '0.5rem', color: '#6b7280' }}>
            {day}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: showWeekends ? 'repeat(7, 1fr)' : 'repeat(5, 1fr)', gap: '0.5rem' }}>
        {days}
      </div>

      {showMassBookingModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}
          onClick={handleModalClose}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '0.5rem',
              padding: '2rem',
              maxWidth: '700px',
              width: '90%',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.5rem', fontWeight: '600' }}>
              {t(translations.calendar.massBookingTitle, language)}
            </h3>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="bookingType"
                  checked={bookingType === 'all'}
                  onChange={() => setBookingType('all')}
                  style={{ marginRight: '0.5rem', cursor: 'pointer' }}
                />
                <span>{t(translations.calendar.allBusinessDays, language)}</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="bookingType"
                  checked={bookingType === 'specific'}
                  onChange={() => setBookingType('specific')}
                  style={{ marginRight: '0.5rem', cursor: 'pointer' }}
                />
                <span>{t(translations.calendar.specificDays, language)}</span>
              </label>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                {t(translations.calendar.stop, language)} *
              </label>
              <select
                value={selectedStop}
                onChange={(e) => setSelectedStop(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                }}
              >
                <option value="">{t(translations.calendar.selectStop, language)}</option>
                {stops && stops.map((stop) => (
                  <option key={stop.stopCode} value={stop.stopCode}>
                    {stop.stopName}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                {t(translations.calendar.direction, language)} *
              </label>
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value as 'both' | 'outbound' | 'inbound')}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                }}
              >
                <option value="both">{t(translations.calendar.outboundAndInbound, language)}</option>
                <option value="outbound">{t(translations.calendar.onlyOutbound, language)}</option>
                <option value="inbound">{t(translations.calendar.onlyInbound, language)}</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                {t(translations.calendar.from, language)} *
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                min={getMinDate()}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                {t(translations.calendar.till, language)} {t(translations.calendar.optional, language)}
              </label>
              <input
                type="date"
                value={tillDate}
                onChange={(e) => setTillDate(e.target.value)}
                min={fromDate || getMinDate()}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                }}
              />
            </div>

            {bookingType === 'specific' && (
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '600' }}>
                  {t(translations.calendar.selectDays, language)}
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                  {(Object.keys(selectedDays) as Array<keyof typeof selectedDays>)
                    .filter((day) => {
                      if (!employeeData) return true;
                      const dayMap = {
                        monday: employeeData.operatesMonday,
                        tuesday: employeeData.operatesTuesday,
                        wednesday: employeeData.operatesWednesday,
                        thursday: employeeData.operatesThursday,
                        friday: employeeData.operatesFriday,
                        saturday: employeeData.operatesSaturday,
                        sunday: employeeData.operatesSunday,
                      };
                      return dayMap[day] !== 0;
                    })
                    .map((day) => (
                      <label key={day} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={selectedDays[day]}
                          onChange={() => handleDayToggle(day)}
                          style={{ marginRight: '0.5rem', cursor: 'pointer' }}
                        />
                        <span>{t(translations.calendar.daysLong[day], language)}</span>
                      </label>
                    ))}
                </div>
              </div>
            )}

            {errorMessage && (
              <div style={{
                marginBottom: '1rem',
                padding: '0.75rem',
                backgroundColor: '#fee2e2',
                color: '#dc2626',
                borderRadius: '0.375rem',
                fontSize: '0.875rem'
              }}>
                {errorMessage}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                onClick={handleModalClose}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#e5e7eb',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: '500',
                }}
              >
                {t(translations.calendar.close, language)}
              </button>
              <button
                onClick={handleMassBookingSubmit}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: '500',
                }}
              >
                {t(translations.calendar.submit, language)}
              </button>
            </div>
          </div>
        </div>
      )}

      {showBookingModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}
          onClick={handleBookingModalClose}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '0.5rem',
              padding: '2rem',
              maxWidth: '500px',
              width: '90%',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.5rem', fontWeight: '600' }}>
              {t(translations.calendar.book, language)} - {formatBookingDate(selectedBookingDate)}
            </h3>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                {t(translations.calendar.stop, language)} *
              </label>
              <select
                value={bookingStop}
                onChange={(e) => setBookingStop(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                }}
              >
                <option value="">{t(translations.calendar.selectStop, language)}</option>
                {stops && stops.map((stop) => (
                  <option key={stop.stopCode} value={stop.stopCode}>
                    {stop.stopName}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                {t(translations.calendar.direction, language)} *
              </label>
              <select
                value={bookingDirection}
                onChange={(e) => setBookingDirection(e.target.value as 'both' | 'outbound' | 'inbound')}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                }}
              >
                <option value="both">{t(translations.calendar.outboundAndInbound, language)}</option>
                <option value="outbound">{t(translations.calendar.onlyOutbound, language)}</option>
                <option value="inbound">{t(translations.calendar.onlyInbound, language)}</option>
              </select>
            </div>

            {bookingErrorMessage && (
              <div style={{
                marginBottom: '1rem',
                padding: '0.75rem',
                backgroundColor: '#fee2e2',
                color: '#dc2626',
                borderRadius: '0.375rem',
                fontSize: '0.875rem'
              }}>
                {bookingErrorMessage}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                onClick={handleBookingModalClose}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#e5e7eb',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: '500',
                }}
              >
                {t(translations.calendar.close, language)}
              </button>
              <button
                onClick={handleBookingSubmit}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: '500',
                }}
              >
                {t(translations.calendar.submit, language)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
