import React, { useState, useEffect, useMemo } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { attendanceApi } from '../../api/attendance.api';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { useLanguage } from '../../utils/i18n';
import 'dayjs/locale/th';
const { width } = Dimensions.get('window');
const DAY_SIZE = (width - 80) / 7;


// Mock yearly holidays (2026)
const yearlyHolidays = [
  { date: '2026-01-01', key: "newYear" },
  { date: '2026-02-17', key: 'makhaBucha' },
  { date: '2026-04-06', key: 'chakri' },
  { date: '2026-04-13', key: 'songkran' },
  { date: '2026-04-14', key: 'songkran' },
  { date: '2026-04-15', key: 'songkran' },
  { date: '2026-05-01', key: 'laborDay' },
  { date: '2026-05-04', key: 'coronationDay' },
  { date: '2026-05-11', key: 'visakhaBucha' },
  { date: '2026-06-03', key: "queensBirthday" },
  { date: '2026-07-09', key: 'asanhaBucha' },
  { date: '2026-07-10', key: 'buddhistLent' },
  { date: '2026-07-28', key: "kingsBirthday" },
  { date: '2026-08-12', key: "mothersDay" },
  { date: '2026-10-13', key: 'kingBhumibol' },
  { date: '2026-10-23', key: 'chulalongkorn' },
  { date: '2026-12-05', key: "fathersDay" },
  { date: '2026-12-10', key: 'constitution' },
  { date: '2026-12-31', key: "newYearsEve" },
];

export const AttendanceScreen = () => {
  const { t, locale } = useLanguage();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [currentMonth, setCurrentMonth] = useState(dayjs());
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));

  const WEEKDAYS = locale === 'th'
    ? ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const [viewMode, setViewMode] = useState<'attendance' | 'calendar'>('attendance');
  const [loading, setLoading] = useState(false);
  const [attendanceData, setAttendanceData] = useState<Record<string, any>>({});

  // Stats calculation
  const stats = useMemo(() => {
    let absent = 0, late = 0, earlyLeave = 0, offSite = 0;
    Object.values(attendanceData).forEach((record: any) => {
      if (record.status === 'Absent') absent++;
      else if (record.status === 'Late') late++;
      // else if (record.status === 'early') earlyLeave++; 
    });
    return { absent, late, earlyLeave, offSite };
  }, [attendanceData]);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const data = await attendanceApi.getMonthlyAttendance(currentMonth.format('YYYY-MM'));
      // Transform data to match screen needs
      // The API returns Record<string, { status, timeIn, timeOut }>
      // We need to map it to local format
      const mapped: Record<string, any> = {};
      Object.keys(data).forEach(date => {
        const item = data[date];
        let type = 'work';
        if (item.status === 'Absent') type = 'absent';
        if (item.status === 'Leave') type = 'leave';

        mapped[date] = {
          type: type,
          clockIn: item.timeIn !== '-' ? item.timeIn : undefined,
          clockOut: item.timeOut !== '-' ? item.timeOut : undefined,
          status: item.status === 'Late' ? 'late' : 'ontime',
          // Default location for now as backend might not return it in monthly summary yet
          location: item.timeIn !== '-' ? 'Telecorp HQ' : undefined
        };
      });
      setAttendanceData(mapped);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [currentMonth]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchAttendance();
    }, [currentMonth])
  );

  const generateCalendarDays = () => {
    const firstDayOfMonth = currentMonth.startOf('month');
    const lastDayOfMonth = currentMonth.endOf('month');
    const startDate = firstDayOfMonth.subtract(firstDayOfMonth.day(), 'day');
    const days = [];

    let current = startDate;
    for (let i = 0; i < 42; i++) {
      days.push(current);
      current = current.add(1, 'day');
      if (current.isAfter(lastDayOfMonth) && current.day() === 0) break;
    }

    return days;
  };

  const isCurrentMonth = (date: dayjs.Dayjs) => date.month() === currentMonth.month();
  const isToday = (date: dayjs.Dayjs) => date.format('YYYY-MM-DD') === dayjs().format('YYYY-MM-DD');
  const isSelected = (date: dayjs.Dayjs) => date.format('YYYY-MM-DD') === selectedDate;

  const getDateIndicator = (dateStr: string) => {
    const record = attendanceData[dateStr];
    const holiday = yearlyHolidays.find(h => h.date === dateStr);

    if (holiday) return { color: '#3B82F6', type: 'holiday' };
    if (record?.type === 'leave') return { color: '#22C55E', type: 'leave' };
    if (record?.type === 'absent') return { color: '#EF4444', type: 'absent' };
    if (record?.status === 'late') return { color: '#EAB308', type: 'late' };
    if (record?.type === 'work') return { color: '#22C55E', type: 'work' };
    return null;
  };

  const getSelectedRecord = () => attendanceData[selectedDate] || null;
  const getSelectedHoliday = () => yearlyHolidays.find(h => h.date === selectedDate);

  const prevMonth = () => setCurrentMonth(currentMonth.subtract(1, 'month'));
  const nextMonth = () => setCurrentMonth(currentMonth.add(1, 'month'));
  const toggleView = () => setViewMode(viewMode === 'attendance' ? 'calendar' : 'attendance');

  const handleDayPress = (date: dayjs.Dayjs) => {
    if (isCurrentMonth(date)) {
      setSelectedDate(date.format('YYYY-MM-DD'));
    }
  };

  const renderSelectedDayInfo = () => {
    const record = getSelectedRecord();
    const holiday = getSelectedHoliday();

    // Holiday
    if (holiday) {
      return (
        <View style={styles.recordCard}>
          <View style={styles.holidayBanner}>
            <Ionicons name="calendar" size={24} color="#3B82F6" />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text variant="titleMedium" style={styles.holidayTitle}>{t(holiday.key)}</Text>
              <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>{t('holiday')}</Text>
            </View>
          </View>
        </View>
      );
    }

    // Leave
    if (record?.type === 'leave') {
      return (
        <View style={styles.recordCard}>
          <View style={styles.leaveBanner}>
            <Ionicons name="document-text" size={24} color="#22C55E" />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text variant="titleMedium" style={styles.leaveTitle}>{record.leaveType}</Text>
              <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>{record.leaveReason}</Text>
            </View>
            <View style={styles.leaveStatusBadge}>
              <Text variant="labelSmall" color="white">{t('approved')}</Text>
            </View>
          </View>
        </View>
      );
    }

    // Absent
    if (record?.type === 'absent') {
      return (
        <View style={styles.recordCard}>
          <View style={styles.absentBanner}>
            <Ionicons name="close-circle" size={24} color="#EF4444" />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text variant="titleMedium" style={{ color: '#EF4444' }}>{t('absent')}</Text>
              <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>{t('noClockIn')}</Text>
            </View>
          </View>
        </View>
      );
    }

    // Work day with clock in/out
    if (record?.type === 'work') {
      return (
        <View style={styles.recordCard}>
          <View style={styles.recordHeader}>
            <Text variant="bodyMedium" color={theme.colors.secondary}>Telecorp co. ltd</Text>
            <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]}>09:00 - 18:00</Text>
          </View>

          <View style={styles.timeRow}>
            <Text variant="bodyLarge" style={styles.timeLabel}>{t('clockInTime')}:</Text>
            <Text variant="titleLarge" style={StyleSheet.flatten([styles.timeValue, record.status === 'late' ? { color: '#EAB308' } : {}])}>
              {record.clockIn}
            </Text>
            {record.status === 'late' && (
              <View style={styles.lateBadge}>
                <Text variant="labelSmall" color="white">{t('late')}</Text>
              </View>
            )}
          </View>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={16} color={theme.colors.custom.neutral[500]} />
            <Text variant="labelSmall" color={theme.colors.custom.neutral[500]} style={styles.locationText}>
              {record.location}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.timeRow}>
            <Text variant="bodyLarge" style={styles.timeLabel}>{t('clockOutTime')}:</Text>
            <Text variant="titleLarge" style={styles.timeValue}>
              {record.clockOut}
            </Text>
          </View>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={16} color={theme.colors.custom.neutral[500]} />
            <Text variant="labelSmall" color={theme.colors.custom.neutral[500]} style={styles.locationText}>
              {record.location}
            </Text>
          </View>
        </View>
      );
    }

    // No record
    return (
      <View style={styles.recordCard}>
        <View style={styles.emptyRecord}>
          <Ionicons name="calendar-outline" size={32} color={theme.colors.custom.neutral[500]} />
          <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={{ marginTop: 8 }}>
            {t('noRecordFor')} {dayjs(selectedDate).locale(locale).format('D MMMM YYYY')}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Dark Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text variant="labelLarge" style={styles.headerTitle}>
          {viewMode === 'attendance' ? t('attendanceTitle') : t('calendar')}
        </Text>
        <TouchableOpacity onPress={toggleView}>
          <Text variant="labelMedium" style={styles.switchButton}>
            {t('switchTo')} {viewMode === 'attendance' ? t('calendar') : t('attendanceTitle')}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchAttendance} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Calendar Card */}
        <View style={styles.calendarCard}>
          {/* Month Navigation */}
          <View style={styles.monthNav}>
            <TouchableOpacity style={styles.navButton} onPress={prevMonth}>
              <Ionicons name="chevron-back" size={20} color="white" />
            </TouchableOpacity>
            <View style={styles.monthTitle}>
              <Text variant="titleLarge" style={styles.monthName}>
                {currentMonth.locale(locale).format('MMMM')}
              </Text>
              <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]}>
                {currentMonth.locale(locale).format(' YYYY')}
              </Text>
            </View>
            <TouchableOpacity style={styles.navButton} onPress={nextMonth}>
              <Ionicons name="chevron-forward" size={20} color="white" />
            </TouchableOpacity>
          </View>

          {/* Stats Row (Attendance mode only) */}
          {viewMode === 'attendance' && (
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text variant="titleMedium" color={theme.colors.primary}>{stats.absent}</Text>
                <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('absent').toUpperCase()}</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="titleMedium" color="#EF4444">{stats.late}</Text>
                <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('late').toUpperCase()}</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="titleMedium" color={theme.colors.primary}>{stats.earlyLeave}</Text>
                <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('earlyLeave').toUpperCase()}</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="titleMedium" color={theme.colors.primary}>{stats.offSite}</Text>
                <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('offSite').toUpperCase()}</Text>
              </View>
            </View>
          )}

          {/* Weekday Headers */}
          <View style={styles.weekdayRow}>
            {WEEKDAYS.map((day, i) => (
              <Text
                key={day}
                variant="labelSmall"
                style={StyleSheet.flatten([styles.weekdayText, i === 0 && styles.sundayText])}
              >
                {day}
              </Text>
            ))}
          </View>

          {/* Calendar Days */}
          <View style={styles.daysGrid}>
            {generateCalendarDays().map((date, index) => {
              const dateStr = date.format('YYYY-MM-DD');
              const isInMonth = isCurrentMonth(date);
              const isTodayDate = isToday(date);
              const isSelectedDate = isSelected(date);
              const indicator = getDateIndicator(dateStr);
              const isSunday = date.day() === 0;

              return (
                <TouchableOpacity
                  key={index}
                  style={styles.dayCell}
                  onPress={() => handleDayPress(date)}
                  disabled={!isInMonth}
                >
                  <View style={[
                    styles.dayContent,
                    isTodayDate && styles.todayCircle,
                    isSelectedDate && !isTodayDate && styles.selectedCircle,
                  ]}>
                    <Text
                      variant="bodyMedium"
                      style={StyleSheet.flatten([
                        styles.dayText,
                        !isInMonth && styles.otherMonthText,
                        isSunday && isInMonth && styles.sundayText,
                        (isTodayDate || isSelectedDate) && styles.selectedText,
                      ]) as any}
                    >
                      {date.date()}
                    </Text>
                  </View>
                  {indicator && isInMonth && (
                    <View style={[styles.dot, { backgroundColor: indicator.color }]} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Bottom Section */}
        {viewMode === 'attendance' ? (
          // Show selected day's record
          renderSelectedDayInfo()
        ) : (
          // Calendar mode: Show upcoming holidays only (filter out past dates)
          <View style={styles.holidayListCard}>
            <Text variant="labelMedium" color={theme.colors.custom.neutral[500]} style={styles.holidayListTitle}>
              {t('upcomingHolidays')} {currentMonth.locale(locale).format('YYYY')}
            </Text>
            {yearlyHolidays
              .filter(holiday => dayjs(holiday.date).isAfter(dayjs().subtract(1, 'day')))
              .map((holiday, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.holidayRow}
                  onPress={() => {
                    setSelectedDate(holiday.date);
                    setCurrentMonth(dayjs(holiday.date));
                  }}
                >
                  <View style={styles.holidayDot} />
                  <Text variant="bodyMedium" color={theme.colors.custom.neutral[600]} style={styles.holidayDate}>
                    {dayjs(holiday.date).format('DD/M/YYYY')}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyMedium" style={styles.holidayName}>{t(holiday.key)}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            {yearlyHolidays.filter(holiday => dayjs(holiday.date).isAfter(dayjs().subtract(1, 'day'))).length === 0 && (
              <View style={styles.emptyHolidays}>
                <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]}>
                  {t('noUpcomingHolidays')}
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F0',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 20,
    backgroundColor: theme.colors.secondary,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontWeight: '600',
  },
  switchButton: {
    color: theme.colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  calendarCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: theme.colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthTitle: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  monthName: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[200],
  },
  statItem: {
    alignItems: 'center',
  },
  weekdayRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  weekdayText: {
    width: DAY_SIZE,
    textAlign: 'center',
    color: theme.colors.secondary,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: DAY_SIZE,
    height: DAY_SIZE + 8,
    alignItems: 'center',
  },
  dayContent: {
    width: DAY_SIZE - 6,
    height: DAY_SIZE - 6,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: (DAY_SIZE - 6) / 2,
  },
  dayText: {
    color: theme.colors.secondary,
  },
  otherMonthText: {
    color: theme.colors.custom.neutral[200],
  },
  sundayText: {
    color: theme.colors.primary,
  },
  todayCircle: {
    backgroundColor: theme.colors.primary,
  },
  selectedCircle: {
    backgroundColor: theme.colors.custom.neutral[200],
  },
  selectedText: {
    color: 'white',
    fontWeight: 'bold',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 2,
  },
  recordCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[200],
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeLabel: {
    color: theme.colors.secondary,
    marginRight: 12,
  },
  timeValue: {
    color: theme.colors.secondary,
    fontWeight: 'bold',
  },
  lateBadge: {
    marginLeft: 8,
    backgroundColor: '#EAB308',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  locationText: {
    marginLeft: 6,
    flex: 1,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.custom.neutral[200],
    marginVertical: 16,
  },
  holidayBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
  },
  holidayTitle: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  leaveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
  },
  leaveTitle: {
    color: '#22C55E',
    fontWeight: '600',
  },
  leaveStatusBadge: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  absentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
  },
  emptyRecord: {
    alignItems: 'center',
    padding: 32,
  },
  holidayListCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
  },
  holidayListTitle: {
    marginBottom: 16,
  },
  holidayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  holidayDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3B82F6',
    marginRight: 12,
  },
  holidayDate: {
    width: 90,
  },
  holidayName: {
    color: theme.colors.secondary,
  },
  emptyHolidays: {
    alignItems: 'center',
    padding: 20,
  },
});
