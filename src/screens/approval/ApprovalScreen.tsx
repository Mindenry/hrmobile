import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../utils/i18n';
import { View, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, RefreshControl, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { leaveApi } from '../../api/leave.api';
import { otApi } from '../../api/ot.api';

type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected';
type RequestType = 'Leave' | 'OT' | 'Makeup';

interface RequestItem {
  id: string;
  type: RequestType;
  typeTh: string;
  applicationType: string;
  startDate: string;
  endDate: string;
  status: ApprovalStatus;
  reason: string;
  submittedAt: string;
}

// Move filters inside component or use keys
const filterStatusOptions = [
  { key: 'allStatus', value: 'All' },
  { key: 'pendingApproval', value: 'Pending' },
  { key: 'approved', value: 'Approved' },
  { key: 'rejected', value: 'Rejected' },
];

const filterTypeOptions = [
  { key: 'allType', value: 'All' },
  { key: 'leave', value: 'Leave' },
  { key: 'ot', value: 'OT' },
  { key: 'workHours', value: 'Makeup' },
];

export const ApprovalScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { t, locale } = useLanguage();

  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Store the actual value (All, Pending, etc.) instead of the display label
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);

  const [selectedItem, setSelectedItem] = useState<RequestItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Get all user's requests from API
      const leaveHistory = await leaveApi.getHistory();
      const otHistory = await otApi.getOTHistory();

      const allRequests: RequestItem[] = [
        ...leaveHistory.map(item => ({
          id: item.id,
          type: 'Leave' as RequestType,
          typeTh: item.typeTh || item.type,
          applicationType: 'Leave Application',
          startDate: item.startDate,
          endDate: item.endDate,
          status: item.status as ApprovalStatus,
          reason: item.reason,
          submittedAt: item.submittedAt || item.startDate,
        })),
        ...otHistory.map(item => ({
          id: item.id,
          type: 'OT' as RequestType,
          typeTh: item.typeTh || item.type,
          applicationType: 'Overtime Application',
          startDate: item.date,
          endDate: item.date,
          status: item.status as ApprovalStatus,
          reason: item.reason,
          submittedAt: item.submittedAt || item.date,
        })),
      ];

      // Sort by submitted date
      allRequests.sort((a, b) =>
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      );

      setRequests(allRequests);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredRequests = requests.filter((item) => {
    // Search both Thai type and generic reason
    const matchesSearch = (item.typeTh || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.reason || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const matchesType = typeFilter === 'All' || item.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const formatThaiDate = (dateStr: string) => {
    const date = dayjs(dateStr);
    if (locale === 'th') {
        const beYear = date.year() + 543;
        return `${date.format('DD/MM/')}${beYear}`;
    }
    return date.format('DD/MM/YYYY');
  };

  const getStatusColor = (status: ApprovalStatus) => {
    switch (status) {
      case 'Approved': return '#22C55E';
      case 'Pending': return '#F59E0B';
      case 'Rejected': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getStatusBgColor = (status: ApprovalStatus) => {
    switch (status) {
      case 'Approved': return '#DCFCE7';
      case 'Pending': return '#FEF3C7';
      case 'Rejected': return '#FEE2E2';
      default: return '#F3F4F6';
    }
  };

  const getStatusText = (status: ApprovalStatus) => {
    switch (status) {
      case 'Approved': return t('approved');
      case 'Pending': return t('pendingApproval');
      case 'Rejected': return t('rejected');
      default: return status;
    }
  };

  const getTypeIcon = (type: RequestType) => {
    switch (type) {
      case 'Leave': return 'document-text-outline';
      case 'OT': return 'time-outline';
      case 'Makeup': return 'calendar-outline';
      default: return 'document-outline';
    }
  };

  const renderItem = ({ item }: { item: RequestItem }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        setSelectedItem(item);
        setShowDetailModal(true);
      }}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <Ionicons name={getTypeIcon(item.type) as any} size={24} color={theme.colors.primary} />
        </View>
        <View style={styles.cardContent}>
          <Text variant="labelLarge" style={styles.cardTitle}>
            {/* Show localized type if possible, or fallback to Thai/English from backend */}
            {item.type === 'Leave' ? t('leave') : item.type === 'OT' ? t('ot') : item.typeTh} 
          </Text>
          <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
            {formatThaiDate(item.startDate)}
            {item.endDate !== item.startDate && ` - ${formatThaiDate(item.endDate)}`}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusBgColor(item.status) }]}>
          <Text variant="labelSmall" style={{ color: getStatusColor(item.status), fontWeight: '600' }}>
            {getStatusText(item.status)}
          </Text>
        </View>
      </View>
      <Text variant="bodySmall" color={theme.colors.custom.neutral[600]} numberOfLines={2} style={styles.reason}>
        {item.reason}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 30 }]}>
        <Text variant="headlineSmall" style={styles.headerTitle}>{t('myRequests')}</Text>
      </View>

      {/* Search & Filters */}
      <View style={styles.filterContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={theme.colors.custom.neutral[500]} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('search')}
            placeholderTextColor={theme.colors.custom.neutral[500]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.filterRow}>
          {/* Status Filter */}
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => {
              const next = !showStatusDropdown;
              setShowStatusDropdown(next);
              setShowTypeDropdown(false);
            }}
          >
            <Text variant="bodySmall" color={theme.colors.secondary}>
              {filterStatusOptions.find(o => o.value === statusFilter)?.key
                ? t(filterStatusOptions.find(o => o.value === statusFilter)!.key)
                : statusFilter}
            </Text>
            <Ionicons name="chevron-down" size={16} color={theme.colors.secondary} />
          </TouchableOpacity>

          {/* Type Filter */}
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => {
              const next = !showTypeDropdown;
              setShowTypeDropdown(next);
              setShowStatusDropdown(false);
            }}
          >
            <Text variant="bodySmall" color={theme.colors.secondary}>
              {filterTypeOptions.find(o => o.value === typeFilter)?.key
                ? t(filterTypeOptions.find(o => o.value === typeFilter)!.key)
                : typeFilter}
            </Text>
            <Ionicons name="chevron-down" size={16} color={theme.colors.secondary} />
          </TouchableOpacity>
        </View>

        {/* Single dropdown panel under filters */}
        {(showStatusDropdown || showTypeDropdown) && (
          <View style={styles.dropdownPanel}>
            {(showStatusDropdown ? filterStatusOptions : filterTypeOptions).map(option => (
              <TouchableOpacity
                key={option.value}
                style={styles.dropdownItem}
                onPress={() => {
                  if (showStatusDropdown) {
                    setStatusFilter(option.value);
                    setShowStatusDropdown(false);
                  } else {
                    setTypeFilter(option.value);
                    setShowTypeDropdown(false);
                  }
                }}
              >
                <Text variant="bodyMedium">{t(option.key)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Request List */}
      <FlatList
        data={filteredRequests}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchData} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color={theme.colors.custom.neutral[500]} />
            <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={{ marginTop: 12 }}>
              {t('noRequests')}
            </Text>
          </View>
        }
      />

      {/* Detail Modal */}
      <Modal
        visible={showDetailModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDetailModal(false)}
      >
        <View style={styles.modalSheet}>
          {/* Header */}
          <View style={[styles.modalHeader, { paddingTop: insets.top + 20 }]}>
            <TouchableOpacity
              style={styles.modalBackButton}
              onPress={() => setShowDetailModal(false)}
            >
              <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>
            <Text variant="labelLarge" style={styles.modalHeaderTitle}>
              {t('requestDetails')}
            </Text>
            <View style={{ width: 40 }} />
          </View>

          {selectedItem && (
            <ScrollView
              style={styles.modalScroll}
              contentContainerStyle={styles.modalBody}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.detailRow}>
                <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                  {t('leaveTypeLabel') || t('otType')}
                </Text>
                <Text variant="bodyMedium" style={styles.detailValue}>
                  {selectedItem.type === 'Leave'
                    ? t('leave')
                    : selectedItem.type === 'OT'
                    ? t('ot')
                    : selectedItem.typeTh}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                  {t('startDateLabel')}
                </Text>
                <Text variant="bodyMedium" style={styles.detailValue}>
                  {formatThaiDate(selectedItem.startDate)}
                  {selectedItem.endDate !== selectedItem.startDate &&
                    ` - ${formatThaiDate(selectedItem.endDate)}`}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                  {t('approval')}
                </Text>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusBgColor(selectedItem.status) },
                  ]}
                >
                  <Text
                    variant="labelSmall"
                    style={{ color: getStatusColor(selectedItem.status), fontWeight: '600' }}
                  >
                    {getStatusText(selectedItem.status)}
                  </Text>
                </View>
              </View>
              <View style={styles.detailRow}>
                <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                  {t('reason')}
                </Text>
                <Text
                  variant="bodyMedium"
                  style={{ ...styles.detailValue, flex: 1, textAlign: 'right' }}
                >
                  {selectedItem.reason}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                  {t('submittedDate')}
                </Text>
                <Text variant="bodyMedium" style={styles.detailValue}>
                  {formatThaiDate(selectedItem.submittedAt)}
                </Text>
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F0',
  },
  header: {
    backgroundColor: theme.colors.secondary,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    color: 'white',
    fontWeight: 'bold',
  },
  filterContainer: {
    backgroundColor: 'white',
    padding: 16,
    marginHorizontal: 16,
    marginTop: -10,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    marginLeft: 8,
    fontSize: 14,
    color: theme.colors.secondary,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownPanel: {
    marginTop: 8,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.colors.custom.primary.lighter,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    color: theme.colors.secondary,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  reason: {
    marginLeft: 52,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  modalSheet: {
    flex: 1,
    backgroundColor: '#FFF5F0',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: theme.colors.secondary,
  },
  modalTitle: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  modalBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeaderTitle: {
    color: 'white',
    fontWeight: 'bold',
  },
  modalScroll: {
    flex: 1,
  },
  modalBody: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  detailValue: {
    color: theme.colors.secondary,
    fontWeight: '500',
    textAlign: 'right',
  },
  closeModalButton: {
    backgroundColor: theme.colors.secondary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
});
