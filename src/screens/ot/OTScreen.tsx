import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { MainTabParamList } from '../../navigation/types';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';

// Mock OT history data
const mockOTHistory = [
  { id: '1', date: '2025-03-15', startTime: '18:00', endTime: '21:00', hours: 3, type: 'Normal OT', status: 'Approved', reason: 'Project deadline' },
  { id: '2', date: '2025-03-10', startTime: '09:00', endTime: '13:00', hours: 4, type: 'Weekend OT', status: 'Pending', reason: 'Client meeting preparation' },
  { id: '3', date: '2025-03-05', startTime: '18:00', endTime: '22:00', hours: 4, type: 'Normal OT', status: 'Approved', reason: 'Bug fixes' },
  { id: '4', date: '2025-02-28', startTime: '18:00', endTime: '20:00', hours: 2, type: 'Normal OT', status: 'Rejected', reason: 'Testing' },
];

export const OTScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();
  const [isLoading, setIsLoading] = useState(false);

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1000);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return '#22C55E';
      case 'pending': return '#EAB308';
      case 'rejected': return '#EF4444';
      default: return theme.colors.custom.neutral[500];
    }
  };

  // Calculate totals
  const totalOTHours = mockOTHistory
    .filter(ot => ot.status === 'Approved')
    .reduce((sum, ot) => sum + ot.hours, 0);

  return (
    <View style={styles.container}>
      {/* Dark Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text variant="labelLarge" style={styles.headerTitle}>OT (Overtime)</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />}
      >
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text variant="displaySmall" style={styles.summaryValue}>{totalOTHours}</Text>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>Total OT Hours</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text variant="displaySmall" style={styles.summaryValue}>
                {mockOTHistory.filter(ot => ot.status === 'Pending').length}
              </Text>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>Pending</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text variant="displaySmall" style={styles.summaryValue}>
                {mockOTHistory.filter(ot => ot.status === 'Approved').length}
              </Text>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>Approved</Text>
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
            Request OT
          </Text>
        </TouchableOpacity>

        {/* OT History Section */}
        <View style={styles.section}>
          <Text variant="labelLarge" style={styles.sectionTitle}>OT History</Text>

          {mockOTHistory.length === 0 ? (
            <View style={styles.emptyState}>
              <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]}>
                No OT requests yet
              </Text>
            </View>
          ) : (
            mockOTHistory.map((item) => (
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
                      {item.type}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                      <Text variant="labelSmall" style={styles.statusText}>
                        {item.status}
                      </Text>
                    </View>
                  </View>
                  <Text variant="bodySmall" color={theme.colors.custom.neutral[600]}>
                    {item.startTime} - {item.endTime} ({item.hours} hrs)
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
  statusText: {
    color: 'white',
    fontWeight: '600',
  },
});
