import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, TextInput, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { fetchLeaveData } from '../../store/slices/leaveSlice';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';

import { useLanguage } from '../../utils/i18n';

interface GroupedHistory {
  month: string;
  items: any[];
}

export const LeaveHistoryScreen = () => {
  const { t, locale } = useLanguage();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { history, isLoading } = useAppSelector((state) => state.leave);

  const statusOptions = [
    { value: 'All Status', label: t('allStatus') },
    { value: 'Approved', label: t('approved') },
    { value: 'Pending', label: t('pendingApproval') },
    { value: 'Rejected', label: t('rejected') },
    { value: 'Cancelled', label: t('cancelled') },
  ];

  const typeOptions = [
    { value: 'All Type', label: t('allType') },
    { value: 'Sick Leave', label: t('sickLeave') },
    { value: 'Leave', label: t('leave') },
    { value: 'Holiday Leave', label: t('holidayLeave') },
    { value: 'Business Leave', label: t('businessLeave') },
  ];

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All Status');
  const [selectedType, setSelectedType] = useState('All Type');
  const [showStatusPicker, setShowStatusPicker] = useState(false);
  const [showTypePicker, setShowTypePicker] = useState(false);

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

  // Filter history
  const filteredHistory = history.filter((item) => {
    const matchesSearch = !searchQuery ||
      item.reason?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.type?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = selectedStatus === 'All Status' ||
      item.status?.toLowerCase() === selectedStatus.toLowerCase();

    const matchesType = selectedType === 'All Type' ||
      item.type?.toLowerCase().includes(selectedType.toLowerCase());

    return matchesSearch && matchesStatus && matchesType;
  });

  // Group by month
  const groupedHistory: GroupedHistory[] = filteredHistory.reduce((groups: GroupedHistory[], item) => {
    const monthKey = dayjs(item.startDate).locale(locale).format('MMMM, YYYY');
    const existingGroup = groups.find((g) => g.month === monthKey);

    if (existingGroup) {
      existingGroup.items.push(item);
    } else {
      groups.push({ month: monthKey, items: [item] });
    }

    return groups;
  }, []);

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'approved': return '#22C55E';
      case 'pending': return '#EAB308';
      case 'rejected':
      case 'cancel':
      case 'cancelled': return '#EF4444';
      default: return theme.colors.custom.neutral[500];
    }
  };

  return (
    <View style={styles.container}>
      {/* Dark Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text variant="labelLarge" style={styles.headerTitle}>{t('leaveHistory')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.filterSection}>
        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={theme.colors.custom.neutral[500]} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('search')}
            placeholderTextColor={theme.colors.custom.neutral[500]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filter Dropdowns */}
        <View style={styles.dropdownRow}>
          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => {
              setShowStatusPicker(!showStatusPicker);
              setShowTypePicker(false);
            }}
          >
            <Text variant="bodySmall" style={styles.dropdownText}>
              {statusOptions.find(o => o.value === selectedStatus)?.label || selectedStatus}
            </Text>
            <Ionicons name="chevron-down" size={16} color={theme.colors.custom.neutral[500]} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => {
              setShowTypePicker(!showTypePicker);
              setShowStatusPicker(false);
            }}
          >
            <Text variant="bodySmall" style={styles.dropdownText}>
              {typeOptions.find(o => o.value === selectedType)?.label || selectedType}
            </Text>
            <Ionicons name="chevron-down" size={16} color={theme.colors.custom.neutral[500]} />
          </TouchableOpacity>
        </View>

        {/* Status Picker */}
        {showStatusPicker && (
          <View style={styles.pickerOptions}>
            {statusOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={styles.pickerOption}
                onPress={() => {
                  setSelectedStatus(option.value);
                  setShowStatusPicker(false);
                }}
              >
                <Text variant="bodySmall">{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Type Picker */}
        {showTypePicker && (
          <View style={styles.pickerOptions}>
            {typeOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={styles.pickerOption}
                onPress={() => {
                  setSelectedType(option.value);
                  setShowTypePicker(false);
                }}
              >
                <Text variant="bodySmall">{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchData} />}
      >
        {groupedHistory.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color={theme.colors.custom.neutral[500]} />
            <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={{ marginTop: 12 }}>
              {t('noLeaveHistory')}
            </Text>
          </View>
        ) : (
          groupedHistory.map((group) => (
            <View key={group.month} style={styles.monthSection}>
              <Text variant="labelLarge" style={styles.monthTitle}>{group.month}</Text>

              {group.items.map((item) => {
                const startDay = dayjs(item.startDate).format('D');
                const endDay = dayjs(item.endDate).format('D');
                const dayDisplay = startDay === endDay ? startDay : `${startDay}-${endDay}`;
                const dayOfWeek = dayjs(item.startDate).locale(locale).format('ddd').toUpperCase();

                return (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.historyItem}
                    onPress={() => {
                      // @ts-ignore
                      navigation.navigate('LeaveDetail', { leaveId: item.id });
                    }}
                  >
                    <View style={styles.dateColumn}>
                      <Text variant="displaySmall" style={styles.dateNumber}>
                        {dayDisplay}
                      </Text>
                      <Text variant="labelSmall" style={styles.dayName}>
                        {dayOfWeek}
                      </Text>
                    </View>
                    <View style={styles.itemDivider} />
                    <View style={styles.itemContent}>
                      <Text variant="bodyLarge" style={styles.itemTitle}>
                        {typeOptions.find(o => o.value === item.type)?.label || item.type}
                      </Text>
                      <Text variant="bodySmall" color={theme.colors.custom.neutral[600]}>
                        {item.reason}
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                      <Text variant="labelSmall" style={styles.statusText}>
                        {statusOptions.find(o => o.value === item.status)?.label || item.status}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))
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
  filterSection: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.custom.neutral[100],
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 8,
    fontSize: 14,
    color: theme.colors.secondary,
  },
  dropdownRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dropdown: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownText: {
    color: theme.colors.secondary,
  },
  pickerOptions: {
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    marginTop: 8,
    backgroundColor: 'white',
  },
  pickerOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  monthSection: {
    marginBottom: 20,
  },
  monthTitle: {
    color: theme.colors.primary,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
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
