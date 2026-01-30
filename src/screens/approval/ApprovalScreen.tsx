import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { fetchApprovals } from '../../store/slices/approvalSlice';
import { useAppDispatch } from '../../hooks/redux';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';

type ApprovalType = 'Leave Application' | 'Makeup Request' | 'Overtime Application' | 'Clock Out';
type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected';

// Mock data - user's own requests waiting for approval
const mockMyApprovals = [
  {
    id: '1',
    applicationType: 'Leave Application' as ApprovalType,
    employeeId: 'A298',
    employeeName: 'ศิวภัทร กรุงศรีเดชา',
    leaveType: 'Sick leave',
    submittedTime: '2026-01-30T06:15:00',
    startDate: '2026-02-06',
    endDate: '2026-02-06',
    status: 'Pending' as ApprovalStatus,
  },
  {
    id: '2',
    applicationType: 'Leave Application' as ApprovalType,
    employeeId: 'A301',
    employeeName: 'ศิวภัทร วิทูรตันจิราการ',
    leaveType: 'Business leave',
    submittedTime: '2026-01-30T13:14:00',
    startDate: '2026-02-06',
    endDate: '2026-02-07',
    startSession: 'Afternoon',
    endSession: 'Morning',
    status: 'Pending' as ApprovalStatus,
  },
  {
    id: '3',
    applicationType: 'Makeup Request' as ApprovalType,
    employeeId: 'A309',
    employeeName: 'พัฒน์ วัฒนศักดิ์มนตรี',
    leaveType: 'Clock Out',
    submittedTime: '2026-01-29T09:13:00',
    startDate: '2026-01-28',
    endDate: '2026-01-28',
    status: 'Pending' as ApprovalStatus,
  },
  {
    id: '4',
    applicationType: 'Overtime Application' as ApprovalType,
    employeeId: 'A313',
    employeeName: 'พิรัญ ชนะสมบัติ',
    leaveType: 'OT On holiday',
    submittedTime: '2026-01-29T09:13:00',
    startDate: '2026-01-28',
    endDate: '2026-01-28',
    status: 'Pending' as ApprovalStatus,
  },
  {
    id: '5',
    applicationType: 'Leave Application' as ApprovalType,
    employeeId: 'A320',
    employeeName: 'สมชาย ใจดี',
    leaveType: 'Annual leave',
    submittedTime: '2026-01-28T10:00:00',
    startDate: '2026-02-10',
    endDate: '2026-02-12',
    status: 'Pending' as ApprovalStatus,
  },
];

const statusFilters = ['All Status', 'Pending', 'Approved', 'Rejected'];
const typeFilters = ['All Type', 'Leave Application', 'Makeup Request', 'Overtime Application'];

export const ApprovalScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [typeFilter, setTypeFilter] = useState('All Type');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // @ts-ignore
    dispatch(fetchApprovals());
  }, []);

  const handleRefresh = async () => {
    setIsLoading(true);
    // @ts-ignore
    await dispatch(fetchApprovals());
    setIsLoading(false);
  };

  const filteredApprovals = mockMyApprovals.filter(item => {
    const matchesSearch = item.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.employeeId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || item.status === statusFilter;
    const matchesType = typeFilter === 'All Type' || item.applicationType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const formatThaiDate = (dateStr: string) => {
    const date = dayjs(dateStr);
    // Convert to Buddhist Era (BE) by adding 543 years
    const beYear = date.year() + 543;
    return `${date.format('DD/MM/')}${beYear}`;
  };

  const renderApprovalItem = ({ item }: { item: typeof mockMyApprovals[0] }) => {
    const hasSession = item.startSession || item.endSession;
    
    return (
      <View style={styles.card}>
        {/* Header Row */}
        <View style={styles.cardHeader}>
          <Text variant="titleMedium" style={styles.applicationType}>
            {item.applicationType}
          </Text>
          <View style={styles.statusBadge}>
            <Text variant="labelSmall" style={styles.statusText}>Wait for Approved</Text>
          </View>
        </View>

        {/* Employee Info */}
        <Text variant="bodyMedium" style={styles.employeeInfo}>
          {item.employeeId}   {item.employeeName}
        </Text>

        {/* Type and Submitted Time */}
        <View style={styles.detailRow}>
          <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>Type</Text>
          <Text variant="bodySmall" style={styles.detailValue}>{item.leaveType}</Text>
          <Text variant="labelSmall" color={theme.colors.custom.neutral[500]} style={{ marginLeft: 16 }}>Submitted Time</Text>
          <Text variant="bodySmall" style={styles.detailValue}>
            {formatThaiDate(item.submittedTime)} {dayjs(item.submittedTime).format('HH:mm')}
          </Text>
        </View>

        {/* Date Range */}
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={16} color={theme.colors.custom.neutral[500]} />
          <Text variant="bodySmall" style={styles.dateText}>
            {hasSession 
              ? `${formatThaiDate(item.startDate)} (${item.startSession}) - ${formatThaiDate(item.endDate)} (${item.endSession})`
              : formatThaiDate(item.startDate)
            }
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Dark Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text variant="labelLarge" style={styles.headerTitle}>My Approval</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search and Filters */}
      <View style={styles.filterContainer}>
        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={theme.colors.custom.neutral[500]} />
          <TextInput
            style={styles.searchInput}
            placeholder="ค้นหา"
            placeholderTextColor={theme.colors.custom.neutral[500]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filter Dropdowns */}
        <View style={styles.filterRow}>
          {/* Status Filter */}
          <TouchableOpacity 
            style={styles.dropdown}
            onPress={() => {
              setShowStatusDropdown(!showStatusDropdown);
              setShowTypeDropdown(false);
            }}
          >
            <Text variant="bodyMedium" style={styles.dropdownText}>{statusFilter}</Text>
            <Ionicons name="chevron-down" size={16} color={theme.colors.secondary} />
          </TouchableOpacity>

          {/* Type Filter */}
          <TouchableOpacity 
            style={styles.dropdown}
            onPress={() => {
              setShowTypeDropdown(!showTypeDropdown);
              setShowStatusDropdown(false);
            }}
          >
            <Text variant="bodyMedium" style={styles.dropdownText}>{typeFilter}</Text>
            <Ionicons name="chevron-down" size={16} color={theme.colors.secondary} />
          </TouchableOpacity>
        </View>

        {/* Status Dropdown Menu */}
        {showStatusDropdown && (
          <View style={[styles.dropdownMenu, { left: 0 }]}>
            {statusFilters.map((status) => (
              <TouchableOpacity
                key={status}
                style={styles.dropdownItem}
                onPress={() => {
                  setStatusFilter(status);
                  setShowStatusDropdown(false);
                }}
              >
                <Text variant="bodyMedium" style={statusFilter === status ? styles.dropdownItemActive : {}}>{status}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Type Dropdown Menu */}
        {showTypeDropdown && (
          <View style={[styles.dropdownMenu, { right: 0 }]}>
            {typeFilters.map((type) => (
              <TouchableOpacity
                key={type}
                style={styles.dropdownItem}
                onPress={() => {
                  setTypeFilter(type);
                  setShowTypeDropdown(false);
                }}
              >
                <Text variant="bodyMedium" style={typeFilter === type ? styles.dropdownItemActive : {}}>{type}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Approval List */}
      <FlatList
        data={filteredApprovals}
        keyExtractor={(item) => item.id}
        renderItem={renderApprovalItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={isLoading}
        onRefresh={handleRefresh}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="checkbox-outline" size={48} color={theme.colors.custom.neutral[500]} />
            <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={{ marginTop: 12 }}>
              No pending approvals
            </Text>
          </View>
        }
      />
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
  filterContainer: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    marginBottom: 8,
    position: 'relative',
    zIndex: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: theme.colors.secondary,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dropdown: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownText: {
    color: theme.colors.secondary,
  },
  dropdownMenu: {
    position: 'absolute',
    top: 110,
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 100,
    width: '48%',
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  dropdownItemActive: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  applicationType: {
    fontWeight: '600',
    color: theme.colors.secondary,
  },
  statusBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    color: '#D97706',
  },
  employeeInfo: {
    color: theme.colors.custom.neutral[600],
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  detailValue: {
    marginLeft: 6,
    color: theme.colors.secondary,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    marginLeft: 6,
    color: theme.colors.secondary,
  },
  empty: {
    alignItems: 'center',
    marginTop: 60,
  },
});
