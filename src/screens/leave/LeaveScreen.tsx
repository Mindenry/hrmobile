import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { fetchLeaveData } from '../../store/slices/leaveSlice';
import { MainTabParamList } from '../../navigation/types';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../utils/i18n';
import { ScreenHeader } from '../../components/layout/ScreenHeader';

interface LeaveTypeCard {
  id: string;
  type: string;
  count: number;
  total?: number;
  color: string;
}

// Default colors for leave types
const getLeaveTypeColor = (type: string): string => {
  const typeLower = type.toLowerCase();
  if (typeLower.includes('sick')) return '#3B7A73';
  if (typeLower.includes('holiday')) return '#6B7280';
  if (typeLower.includes('annual') || typeLower === 'leave') return theme.colors.secondary;
  return theme.colors.primary;
};

export const LeaveScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();
  const dispatch = useAppDispatch();
  const { t, locale } = useLanguage();
  const { balances, history, isLoading } = useAppSelector((state) => state.leave);

  // Convert balances to LeaveTypeCard format
  const leaveTypes: LeaveTypeCard[] = balances.length > 0 
    ? balances.map((balance) => ({
        id: balance.id,
        type: balance.nameTh || balance.name,
        count: balance.remaining || 0, // Show remaining days, default to 0
        total: balance.quota || undefined,
        color: balance.color || getLeaveTypeColor(balance.name),
      }))
    : [
        // Default empty state if no balances
        { id: 'sick', type: t('sickLeave'), count: 0, color: '#3B7A73' },
        { id: 'leave', type: t('holidayLeave'), count: 0, color: theme.colors.secondary },
        { id: 'holiday', type: t('businessLeave'), count: 0, color: '#6B7280' },
      ];

  const fetchData = async () => {
    // @ts-ignore
    await dispatch(fetchLeaveData());
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchData();
    }, [dispatch])
  );

  const handleLeaveTypePress = (type: string) => {
    // @ts-ignore
    navigation.navigate('LeaveRequest', { leaveType: type });
  };

  const handleOtherLeavePress = () => {
    // @ts-ignore
    navigation.navigate('LeaveRequest', { leaveType: 'Other' });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return '#22C55E';
      case 'pending': return '#EAB308';
      case 'rejected':
      case 'cancel': return '#EF4444';
      default: return theme.colors.custom.neutral[500];
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return t('status.approved');
      case 'pending': return t('status.pending');
      case 'rejected': return t('status.rejected');
      case 'cancel':
      case 'cancelled': return t('status.cancelled');
      default: return status;
    }
  };

  const weekday = (dateString: string) => {
    const day = new Date(dateString).getDay();
    const th = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
    const en = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    return locale === 'th' ? th[day] : en[day];
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title={t('leave')} />

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchData} tintColor={theme.colors.primary} />}
      >
        {/* Pick Leave Type Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="labelLarge" style={styles.sectionTitle}>{t('pickLeaveType')}</Text>
            <TouchableOpacity onPress={() => navigation.navigate('LeaveHistory' as any)}>
              <Ionicons name="time-outline" size={24} color={theme.colors.secondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.typeCardsGrid}>
            {leaveTypes.map((item) => (
              <TouchableOpacity 
                key={item.id}
                style={styles.typeCard}
                onPress={() => handleLeaveTypePress(item.type)}
              >
                <View style={styles.typeHeader}>
                  <View style={[styles.typeDot, { backgroundColor: item.color }]} />
                  <Text style={styles.typeMeta}>คงเหลือ</Text>
                </View>
                <Text style={styles.typeCount}>
                  {item.count}
                  <Text style={styles.typeUnit}> วัน</Text>
                </Text>
                <Text style={styles.typeLabel} numberOfLines={1}>
                  {item.type}
                </Text>
              </TouchableOpacity>
            ))}
            
            {/* Other Leave Card */}
            <TouchableOpacity 
              style={[styles.typeCard, styles.otherLeaveCard]}
              onPress={handleOtherLeavePress}
            >
              <View style={styles.typeHeader}>
                <Ionicons name="add" size={16} color={theme.colors.primary} />
                <Text style={styles.typeMeta}>เพิ่มเติม</Text>
              </View>
              <Text style={styles.otherLeaveTitle}>{t('otherLeave')}</Text>
              <Text style={styles.typeLabel}>เลือกประเภทอื่น</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Leave Follow Up Section */}
        <View style={styles.section}>
          <Text variant="labelLarge" style={styles.sectionTitle}>{t('leaveFollowUp')}</Text>

          {history.length === 0 ? (
            <View style={styles.emptyState}>
              <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]}>
                {t('noLeaveRequests')}
              </Text>
            </View>
          ) : (
            history.slice(0, 5).map((item) => (
              <TouchableOpacity 
                key={item.id} 
                style={styles.followUpItem}
                onPress={() => {
                  // @ts-ignore
                  navigation.navigate('LeaveDetail', { leaveId: item.id });
                }}
              >
                <View style={styles.dateColumn}>
                  <Text variant="displaySmall" style={styles.dateNumber}>
                    {item.startDate.split('-')[2]}
                  </Text>
                  <Text variant="labelSmall" style={styles.dayName}>
                    {weekday(item.startDate)}
                  </Text>
                </View>
                <View style={styles.itemDivider} />
                <View style={styles.itemContent}>
                  <Text variant="bodyLarge" style={styles.itemTitle}>
                    {item.type}
                  </Text>
                  <Text variant="bodySmall" color={theme.colors.custom.neutral[600]}>
                    {item.reason}
                  </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                  <Text variant="labelSmall" style={styles.statusText}>
                    {getStatusLabel(item.status)}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.custom.canvas,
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  section: {
    backgroundColor: theme.colors.custom.surface,
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.custom.border,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    color: theme.colors.custom.neutral[800],
    fontWeight: '700',
  },
  typeCardsContainer: {
    gap: 12,
  },
  typeCardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  typeCard: {
    width: '48.5%',
    minHeight: 104,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.custom.border,
    backgroundColor: theme.colors.custom.surface,
    padding: 13,
    justifyContent: 'space-between',
  },
  typeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  typeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  typeMeta: {
    color: theme.colors.custom.neutral[500],
    fontSize: 11.5,
  },
  typeCount: {
    color: theme.colors.custom.neutral[800],
    fontWeight: '700',
    fontSize: 26,
    lineHeight: 32,
    fontVariant: ['tabular-nums'],
  },
  typeUnit: {
    color: theme.colors.custom.neutral[500],
    fontSize: 12,
    fontWeight: '500',
  },
  typeLabel: {
    color: theme.colors.custom.neutral[600],
    fontSize: 12.5,
    marginTop: 2,
  },
  otherLeaveCard: {
    borderStyle: 'dashed',
    backgroundColor: theme.colors.custom.primary.lighter,
    borderColor: theme.colors.custom.primary.light,
  },
  otherLeaveTitle: {
    color: theme.colors.custom.primary.pressed,
    fontSize: 18,
    fontWeight: '700',
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  followUpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.custom.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    backgroundColor: theme.colors.custom.surface,
  },
  dateColumn: {
    width: 50,
    alignItems: 'center',
  },
  dateNumber: {
    fontWeight: 'bold',
    color: theme.colors.primary,
    fontSize: 22,
  },
  dayName: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  itemDivider: {
    width: 2,
    height: 40,
    backgroundColor: theme.colors.custom.neutral[200],
    marginHorizontal: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontWeight: '600',
    color: theme.colors.secondary,
    marginBottom: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusText: {
    color: 'white',
    fontWeight: '600',
  },
});
