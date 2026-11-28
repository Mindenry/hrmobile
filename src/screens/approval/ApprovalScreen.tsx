import React, { useEffect, useState, useCallback } from 'react';
import { useLanguage } from '../../utils/i18n';
import { View, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, RefreshControl, ScrollView, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { leaveApi, LeaveRequestWithUser } from '../../api/leave.api';
import { otApi, OTRequestWithUser } from '../../api/ot.api';
import { expenseApi } from '../../api/expense.api';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { ScreenHeader } from '../../components/layout/ScreenHeader';
import { haptics } from '../../utils/haptics';

type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected';
type RequestType = 'Leave' | 'OT' | 'Makeup' | 'Expense';
type TabType = 'myRequests' | 'forApproval';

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
  employeeName?: string;
  department?: string;
}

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
  { key: 'expense', value: 'Expense' },
];

export const ApprovalScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { t, locale } = useLanguage();

  // Get user role from Redux store
  const user = useSelector((state: RootState) => state.auth.user);
  const userRole = user?.role?.toUpperCase() || 'EMPLOYEE';
  const canApprove = ['CEO', 'HR_ADMIN', 'MANAGER'].includes(userRole);

  // Active Tab
  const [activeTab, setActiveTab] = useState<TabType>('myRequests');

  // My Requests State
  const [myRequests, setMyRequests] = useState<RequestItem[]>([]);

  // For Approval State (CEO/Manager only)
  const [pendingRequests, setPendingRequests] = useState<RequestItem[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);

  const [selectedItem, setSelectedItem] = useState<RequestItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  // Backends return statuses in different casings (PENDING, Pending, REJECTED)
  const normalizeStatus = (status: string): ApprovalStatus => {
    switch (String(status || '').toUpperCase()) {
      case 'APPROVED':
        return 'Approved';
      case 'REJECTED':
      case 'CANCELLED':
        return 'Rejected';
      default:
        return 'Pending';
    }
  };

  // Fetch My Requests
  const fetchMyRequests = async () => {
    try {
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
          status: normalizeStatus(item.status),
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
          status: normalizeStatus(item.status),
          reason: item.reason,
          submittedAt: item.submittedAt || item.date,
        })),
      ];

      allRequests.sort((a, b) =>
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      );

      setMyRequests(allRequests);
    } catch (error) {
      console.log('Failed to fetch my requests:', error);
    }
  };

  // Fetch Pending Requests for Approval (CEO/Manager only)
  const fetchPendingRequests = async () => {
    if (!canApprove) return;

    try {
      const leaveAll = await leaveApi.getAllPending();
      const otAll = await otApi.getAllPendingOT();
      const expenseAll = await expenseApi.getAllPending();

      const allPending: RequestItem[] = [
        ...leaveAll.map(item => ({
          id: item.id,
          type: 'Leave' as RequestType,
          typeTh: item.typeTh || item.type,
          applicationType: 'Leave Application',
          startDate: item.startDate,
          endDate: item.endDate,
          status: normalizeStatus(item.status),
          reason: item.reason,
          submittedAt: item.submittedAt || item.startDate,
          employeeName: item.employeeName,
          department: item.department,
        })),
        ...otAll.map(item => ({
          id: item.id,
          type: 'OT' as RequestType,
          typeTh: item.typeTh || item.type,
          applicationType: 'Overtime Application',
          startDate: item.date,
          endDate: item.date,
          status: normalizeStatus(item.status),
          reason: item.reason,
          submittedAt: item.submittedAt || item.date,
          employeeName: item.employeeName,
        })),
        ...expenseAll.map(item => ({
          id: item.id.toString(),
          type: 'Expense' as RequestType,
          typeTh: 'เบิกจ่าย',
          applicationType: 'Expense Claim',
          startDate: item.date,
          endDate: item.date,
          status: normalizeStatus(item.status),
          reason: `${item.category}: ${item.description} (${item.amount} THB)`,
          submittedAt: item.date, // or createdAt
          employeeName: item.user ? `${item.user.firstName} ${item.user.lastName}` : 'Unknown',
          department: item.user?.department || 'Unknown',
        })),
      ];

      allPending.sort((a, b) =>
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      );

      // /leaves/all and /ot/all return every request, so keep only the ones awaiting approval
      setPendingRequests(allPending.filter((item) => item.status === 'Pending'));
    } catch (error) {
      console.log('Failed to fetch pending requests:', error);
    }
  };

  const fetchData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        fetchMyRequests(),
        fetchPendingRequests(),
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  // Get the data based on active tab
  const currentData = activeTab === 'myRequests' ? myRequests : pendingRequests;

  // Apply filters to current data
  const filteredRequests = currentData.filter((item) => {
    const matchesSearch = (item.typeTh || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.reason || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.employeeName || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const matchesType = typeFilter === 'All' || item.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Pending count for badge
  const pendingCount = pendingRequests.filter(r => r.status === 'Pending').length;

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
      case 'Approved': return theme.colors.custom.status.success;
      case 'Pending': return theme.colors.custom.status.warning;
      case 'Rejected': return theme.colors.custom.status.error;
      default: return '#6B7280';
    }
  };

  const getStatusBgColor = (status: ApprovalStatus) => {
    switch (status) {
      case 'Approved': return 'rgba(18, 169, 133, 0.12)';
      case 'Pending': return 'rgba(233, 162, 59, 0.14)';
      case 'Rejected': return 'rgba(226, 85, 99, 0.12)';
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
      case 'Expense': return 'receipt-outline';
      default: return 'document-outline';
    }
  };

  // Approve/Reject handlers
  const handleApprove = async () => {
    if (!selectedItem) return;

    setIsApproving(true);
    try {
      let result: any = { success: false };
      if (selectedItem.type === 'Leave') {
        result = await leaveApi.approveRequest(selectedItem.id);
      } else if (selectedItem.type === 'OT') {
        result = await otApi.approveOT(selectedItem.id);
      } else if (selectedItem.type === 'Expense') {
        result = await expenseApi.updateStatus(selectedItem.id, 'APPROVED');
        // Add manual success check if generic updateStatus doesn't match standard result format, 
        // but assuming it returns the object, we might need to wrap it.
        // Actually expenseApi.updateStatus returns the object, not {success: true}
        // So we might need to fix this logic below.
        if (result && result.status === 'APPROVED') {
             result = { success: true };
        } else {
             result = { success: false, message: 'Failed to approve expense' };
        }
      }

      if (result.success) {
        haptics.success();
        Alert.alert(t('approved'), t('requestApprovedSuccess') || 'Request approved successfully');
        setShowDetailModal(false);
        fetchData(); // Refresh data
      } else {
        haptics.error();
        Alert.alert('Error', result.message || 'Failed to approve');
      }
    } catch (error) {
      haptics.error();
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    if (!selectedItem) return;

    Alert.alert(
      t('confirmReject') || 'Confirm Reject',
      t('confirmRejectMessage') || 'Are you sure you want to reject this request?',
      [
        { text: t('cancel') || 'Cancel', style: 'cancel' },
        {
          text: t('reject') || 'Reject',
          style: 'destructive',
          onPress: async () => {
            setIsApproving(true);
            try {
              let result: any = { success: false };
              if (selectedItem.type === 'Leave') {
                result = await leaveApi.rejectRequest(selectedItem.id);
              } else if (selectedItem.type === 'OT') {
                result = await otApi.rejectOT(selectedItem.id);
              } else if (selectedItem.type === 'Expense') {
                result = await expenseApi.updateStatus(selectedItem.id, 'REJECTED');
                 if (result && result.status === 'REJECTED') {
                     result = { success: true };
                } else {
                     result = { success: false, message: 'Failed to reject expense' };
                }
              }

              if (result.success) {
                haptics.success();
                Alert.alert(t('rejected'), t('requestRejectedSuccess') || 'Request rejected');
                setShowDetailModal(false);
                fetchData();
              } else {
                haptics.error();
                Alert.alert('Error', result.message || 'Failed to reject');
              }
            } catch (error) {
              haptics.error();
              Alert.alert('Error', 'An unexpected error occurred');
            } finally {
              setIsApproving(false);
            }
          },
        },
      ]
    );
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
            {item.type === 'Leave' ? t('leave') : item.type === 'OT' ? t('ot') : item.type === 'Expense' ? 'Expense' : item.typeTh}
          </Text>
          {/* Show employee name if viewing For Approval tab */}
          {activeTab === 'forApproval' && item.employeeName && (
            <Text variant="bodySmall" style={{ color: theme.colors.primary, fontWeight: '600' }}>
              {item.employeeName}
            </Text>
          )}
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
      <ScreenHeader
        title={canApprove ? t('approvals') || 'Approvals' : t('myRequests')}
        showBack={false}
      />

      {/* Tab Bar (only for CEO/Manager) */}
      {canApprove && (
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'myRequests' && styles.tabActive]}
            onPress={() => setActiveTab('myRequests')}
          >
            <Text
              variant="labelMedium"
              style={activeTab === 'myRequests' ? styles.tabTextActive : styles.tabText}
            >
              {t('myRequests') || 'My Requests'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'forApproval' && styles.tabActive]}
            onPress={() => setActiveTab('forApproval')}
          >
            <View style={styles.tabWithBadge}>
              <Text
                variant="labelMedium"
                style={activeTab === 'forApproval' ? styles.tabTextActive : styles.tabText}
              >
                {t('forApproval') || 'For Approval'}
              </Text>
              {pendingCount > 0 && (
                <View style={styles.badge}>
                  <Text variant="labelSmall" style={styles.badgeText}>{pendingCount}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>
      )}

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
              {activeTab === 'forApproval' ? (t('noPendingRequests') || 'No pending requests') : t('noRequests')}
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
              <Ionicons name="chevron-back" size={20} color={theme.colors.custom.neutral[800]} />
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
              {/* Employee Name (For Approval Tab) */}
              {activeTab === 'forApproval' && selectedItem.employeeName && (
                <View style={styles.employeeCard}>
                  <Ionicons name="person-circle-outline" size={40} color={theme.colors.primary} />
                  <View style={{ marginLeft: 12 }}>
                    <Text variant="labelLarge" style={{ color: theme.colors.secondary }}>
                      {selectedItem.employeeName}
                    </Text>
                    <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                      {selectedItem.department}
                    </Text>
                  </View>
                </View>
              )}

              <View style={styles.detailRow}>
                <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                  {t('requestTypeLabel')}
                </Text>
                <Text variant="bodyMedium" style={styles.detailValue}>
                  {selectedItem.type === 'Leave'
                    ? t('leave')
                    : selectedItem.type === 'OT'
                      ? t('ot')
                      : selectedItem.type === 'Expense'
                        ? t('expenseTypeLabel')
                        : selectedItem.typeTh}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                  {selectedItem.type === 'Leave' || selectedItem.type === 'Makeup'
                    ? t('startDateLabel')
                    : t('requestDateLabel')}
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

              {/* Approve/Reject Buttons (CEO/Manager only, Pending status only) */}
              {canApprove && activeTab === 'forApproval' && selectedItem.status === 'Pending' && (
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.rejectButton]}
                    onPress={handleReject}
                    disabled={isApproving}
                  >
                    <Ionicons name="close-circle" size={20} color="#fff" />
                    <Text variant="labelMedium" style={styles.actionButtonText}>
                      {t('reject') || 'Reject'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.approveButton]}
                    onPress={handleApprove}
                    disabled={isApproving}
                  >
                    <Ionicons name="checkmark-circle" size={20} color="#fff" />
                    <Text variant="labelMedium" style={styles.actionButtonText}>
                      {t('approve') || 'Approve'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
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
    backgroundColor: theme.colors.custom.canvas,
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.custom.surface,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.custom.border,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: theme.colors.primary,
  },
  tabText: {
    color: theme.colors.custom.neutral[600],
  },
  tabTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  tabWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badge: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  filterContainer: {
    backgroundColor: theme.colors.custom.surface,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.custom.border,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.custom.surfaceMuted,
    borderRadius: 10,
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
    backgroundColor: theme.colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: theme.colors.custom.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.custom.border,
  },
  modalBackButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.custom.surfaceMuted,
  },
  modalHeaderTitle: {
    color: theme.colors.custom.neutral[800],
    fontWeight: '700',
  },
  modalScroll: {
    flex: 1,
  },
  modalBody: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 16,
  },
  employeeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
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
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  approveButton: {
    backgroundColor: theme.colors.custom.status.success,
  },
  rejectButton: {
    backgroundColor: theme.colors.custom.status.error,
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
