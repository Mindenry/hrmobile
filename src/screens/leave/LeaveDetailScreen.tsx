import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { fetchLeaveData } from '../../store/slices/leaveSlice';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { useLanguage } from '../../utils/i18n';

export const LeaveDetailScreen = () => {
  const { t, locale } = useLanguage();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const leaveId = route.params?.leaveId;

  const dispatch = useAppDispatch();
  const { history } = useAppSelector((state) => state.leave);
  const { user } = useAppSelector((state) => state.auth);
  
  // Refresh leave data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      // @ts-ignore
      dispatch(fetchLeaveData());
    }, [dispatch])
  );

  const leaveItem = history.find((item) => item.id === leaveId) || {
    id: '1',
    type: 'Sick Leave',
    startDate: '2025-03-16',
    endDate: '2025-03-16',
    startTime: 'Morning',
    endTime: 'Afternoon',
    status: 'Approved',
    reason: 'นัดหมอถ่าย Xray กระดูกข้อมือ',
    department: 'Software Development',
    position: 'UXUI Designer',
    submittedAt: '2025-03-15T09:13:00',
    approvedBy: 'Jane Smith',
    approvedAt: '2025-03-16T09:31:00'
  };

  const duration = dayjs(leaveItem.endDate).diff(dayjs(leaveItem.startDate), 'day') + 1;

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'approved': return '#22C55E';
      case 'pending': return '#EAB308';
      case 'rejected':
      case 'cancel': return '#EF4444';
      default: return theme.colors.custom.neutral[500];
    }
  };

  // Dynamic approval data
  const approvalData = {
    requester: {
      name: user?.firstName ? `${user.firstName} ${user.lastName}` : 'You',
      date: leaveItem.submittedAt ? dayjs(leaveItem.submittedAt).format('YYYY-MM-DD HH:mm') : '-',
    },
    approver: {
      name: leaveItem.approvedBy || 'Manager',
      status: leaveItem.status,
      date: leaveItem.approvedAt ? dayjs(leaveItem.approvedAt).format('YYYY-MM-DD HH:mm') : '-',
    },
    cc: [
      'HR Department', // Example static CCs as backend might not return them yet
    ],
  };

  return (
    <View style={styles.container}>
      {/* Dark Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text variant="labelLarge" style={styles.headerTitle}>{t('back')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        {/* Leave Information Card */}
        <View style={styles.card}>
          <Text variant="labelLarge" style={styles.sectionTitle}>{t('leaveInformation')}</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('department')}</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>{leaveItem.department || 'Software Development'}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('position')}</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>{leaveItem.position || 'UXUI Designer'}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('startDateLabel')}</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {dayjs(leaveItem.startDate).locale(locale).format('YYYY-MM-DD')} {dayjs(leaveItem.startDate).hour() < 12 ? 'Morning' : 'Afternoon'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('endDateLabel')}</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {dayjs(leaveItem.endDate).locale(locale).format('YYYY-MM-DD')} {dayjs(leaveItem.endDate).hour() < 12 ? 'Morning' : 'Afternoon'}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('duration')}</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>{duration} {t('days')}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('leaveTypeLabel')}</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>{leaveItem.type}</Text>
            </View>
          </View>

          <View style={{ marginTop: 12 }}>
            <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('reasonLabel')}</Text>
            <Text variant="bodyMedium" style={styles.infoValue}>{leaveItem.reason}</Text>
          </View>

          {/* Images */}
          <View style={{ marginTop: 12 }}>
            <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('imageLabel')}</Text>
            <View style={styles.imagesRow}>
              <View style={styles.imagePlaceholder}>
                <Ionicons name="image-outline" size={32} color={theme.colors.custom.neutral[500]} />
              </View>
              <View style={styles.imagePlaceholder}>
                <Ionicons name="image-outline" size={32} color={theme.colors.custom.neutral[500]} />
              </View>
            </View>
          </View>
        </View>

        {/* Leave Approval Card */}
        <View style={styles.card}>
          <View style={styles.approvalHeader}>
            <Text variant="labelLarge" style={styles.sectionTitle}>{t('leaveApproval')}</Text>
            <TouchableOpacity style={styles.closeButton}>
              <Ionicons name="close" size={20} color="white" />
            </TouchableOpacity>
          </View>

          {/* Approval Timeline */}
          <View style={styles.timeline}>
            {/* Requester */}
            <View style={styles.timelineItem}>
              <View style={styles.timelineDot} />
              <View style={styles.timelineLine} />
              <View style={styles.timelineContent}>
                <Text variant="labelSmall" color={theme.colors.primary}>{t('requester')}</Text>
                <View style={styles.timelineRow}>
                  <Text variant="bodyMedium" style={{ flex: 1 }}>{approvalData.requester.name}</Text>
                  <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>
                    {approvalData.requester.date}
                  </Text>
                </View>
              </View>
            </View>

            {/* Approval */}
            <View style={styles.timelineItem}>
              <View style={styles.timelineDot} />
              <View style={styles.timelineLine} />
              <View style={styles.timelineContent}>
                <Text variant="labelSmall" color={theme.colors.primary}>{t('approval')}</Text>
                <View style={styles.timelineRow}>
                  <Text variant="bodyMedium" style={{ flex: 1 }}>{approvalData.approver.name}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(approvalData.approver.status) }]}>
                    <Text variant="labelSmall" style={{ color: 'white' }}>{approvalData.approver.status}</Text>
                  </View>
                  <Text variant="labelSmall" color={theme.colors.custom.neutral[500]} style={{ marginLeft: 8 }}>
                    {approvalData.approver.date}
                  </Text>
                </View>
              </View>
            </View>

            {/* CC */}
            <View style={styles.timelineItem}>
              <View style={styles.timelineDot} />
              <View style={styles.timelineContent}>
                <Text variant="labelSmall" color={theme.colors.primary}>
                  {t('cc')}
                </Text>
                <View style={styles.ccGrid}>
                  {approvalData.cc.map((name, index) => (
                    <Text key={index} variant="bodySmall" style={styles.ccName}>{name}</Text>
                  ))}
                </View>
              </View>
            </View>
          </View>
        </View>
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
    paddingBottom: 40,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    color: theme.colors.primary,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  infoItem: {
    flex: 1,
  },
  infoValue: {
    marginTop: 4,
    fontWeight: '500',
    color: theme.colors.secondary,
  },
  imagesRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  imagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: theme.colors.custom.neutral[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  approvalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  closeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeline: {
    paddingLeft: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.primary,
    marginTop: 4,
  },
  timelineLine: {
    position: 'absolute',
    left: 4,
    top: 14,
    bottom: -16,
    width: 2,
    backgroundColor: theme.colors.primary,
  },
  timelineContent: {
    flex: 1,
    marginLeft: 12,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    flexWrap: 'wrap',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 8,
  },
  ccGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 8,
  },
  ccName: {
    width: '48%',
    color: theme.colors.secondary,
  },
});
