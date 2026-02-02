import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { MainTabParamList } from '../../navigation/types';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { otApi, OTRequest } from '../../api/ot.api';
import { useLanguage } from '../../utils/i18n';

export const OTScreen = () => {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();
  const [isLoading, setIsLoading] = useState(false);
  const [otHistory, setOTHistory] = useState<OTRequest[]>([]);

  const fetchOTData = async () => {
    setIsLoading(true);
    try {
      const data = await otApi.getOTHistory();
      setOTHistory(data);
    } catch (error) {
      console.error('Failed to fetch OT history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOTData();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchOTData();
    }, [])
  );

  const handleRefresh = () => {
    fetchOTData();
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return '#22C55E';
      case 'pending': return '#EAB308';
      case 'rejected': return '#EF4444';
      case 'cancelled': return theme.colors.custom.neutral[500];
      default: return theme.colors.custom.neutral[500];
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return '#DCFCE7';
      case 'pending': return '#FEF3C7';
      case 'rejected': return '#FEE2E2';
      case 'cancelled': return '#F3F4F6';
      default: return '#F3F4F6';
    }
  };

  // Calculate totals
  const totalOTHours = otHistory
    .filter(ot => ot.status === 'Approved')
    .reduce((sum, ot) => sum + ot.hours, 0);

  return (
    <View style={styles.container}>
      {/* Dark Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text variant="labelLarge" style={styles.headerTitle}>{t('otTitle')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text variant="displaySmall" style={styles.summaryValue}>{totalOTHours}</Text>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('totalOTHours')}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text variant="displaySmall" style={styles.summaryValue}>
                {otHistory.filter(ot => ot.status === 'Pending').length}
              </Text>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('pendingApproval')}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text variant="displaySmall" style={styles.summaryValue}>
                {otHistory.filter(ot => ot.status === 'Approved').length}
              </Text>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('approved')}</Text>
            </View>
          </View>
        </View>

        {/* Request OT Button */}
        <TouchableOpacity
          style={styles.requestButton}
          onPress={() => navigation.navigate('OTRequest' as any)}
        >
          <Ionicons name="add-circle-outline" size={24} color="white" />
          <Text variant="labelLarge" color="white" style={{ marginLeft: 8 }}>
            ขอทำ OT
          </Text>
        </TouchableOpacity>

        {/* OT History Section */}
        <View style={styles.section}>
          <Text variant="labelLarge" style={styles.sectionTitle}>ประวัติ OT</Text>

          {otHistory.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="time-outline" size={48} color={theme.colors.custom.neutral[500]} />
              <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={{ marginTop: 12 }}>
                ไม่มีประวัติ OT
              </Text>
            </View>
          ) : (
            otHistory.map((item) => (
              <View key={item.id} style={styles.historyItem}>
                <View style={styles.dateColumn}>
                  <Text variant="displaySmall" style={styles.dateNumber}>
                    {dayjs(item.date).format('DD')}
                  </Text>
                  <Text variant="labelSmall" style={styles.dayName}>
                    {dayjs(item.date).format('ddd').toUpperCase()}
                  </Text>
                </View>
                <View style={styles.itemDivider} />
                <View style={styles.itemContent}>
                  <View style={styles.itemHeader}>
                    <Text variant="bodyLarge" style={styles.itemTitle}>
                      {item.typeTh || item.type}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusBgColor(item.status) }]}>
                      <Text variant="labelSmall" style={{ color: getStatusColor(item.status), fontWeight: '600' }}>
                        {item.status === 'Pending' ? t('pendingApproval') : item.status === 'Approved' ? t('approved') : t('rejected')}
                      </Text>
                    </View>
                  </View>
                  <Text variant="bodySmall" color={theme.colors.custom.neutral[600]}>
                    {item.startTime} - {item.endTime} ({item.hours} {t('hrs')})
                  </Text>
                  <Text variant="bodySmall" color={theme.colors.custom.neutral[500]} numberOfLines={1}>
                    {item.reason}
                  </Text>
                </View>
              </View>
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontWeight: 'bold',
    color: theme.colors.secondary,
    marginBottom: 4,
  },
  summaryDivider: {
    width: 1,
    height: '100%',
    backgroundColor: theme.colors.custom.neutral[200],
  },
  requestButton: {
    flexDirection: 'row',
    backgroundColor: theme.colors.secondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
  },
  sectionTitle: {
    color: theme.colors.primary,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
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
    height: 50,
    backgroundColor: theme.colors.custom.neutral[200],
    marginHorizontal: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemTitle: {
    fontWeight: '600',
    color: theme.colors.secondary,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
});
