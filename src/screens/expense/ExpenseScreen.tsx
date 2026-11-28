import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Image, Modal } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import { expenseApi, Expense } from '../../api/expense.api';
import { useLanguage } from '../../utils/i18n';
import { API_URL } from '../../config';
import { ScreenHeader } from '../../components/layout/ScreenHeader';
import { formatDateByLocale } from '../../utils/date';
import dayjs from 'dayjs';

// ไฟล์แนบถูกเสิร์ฟจาก root ของ backend (ไม่ใช่ /api)
const FILE_BASE_URL = API_URL.replace(/\/api\/?$/, '');

// backend เก็บ category เป็น code (OFFICE_SUPPLIES) แต่ key ใน translations เป็น camelCase
const EXPENSE_CATEGORY_KEYS: Record<string, string> = {
  TRAVEL: 'travel',
  FOOD: 'food',
  OFFICE_SUPPLIES: 'officeSupplies',
  ACCOMMODATION: 'accommodation',
  OTHER: 'other',
};

// Helper for status colors
const getStatusColor = (status: string) => {
  switch (status) {
    case 'APPROVED': return theme.colors.custom.status.success;
    case 'PAID': return theme.colors.custom.status.info;
    case 'REJECTED': return theme.colors.custom.status.error;
    default: return theme.colors.custom.status.warning;
  }
};

const getStatusBgColor = (status: string) => {
  switch (status) {
    case 'APPROVED': return 'rgba(18,169,133,0.10)';
    case 'PAID': return 'rgba(57,152,232,0.10)';
    case 'REJECTED': return 'rgba(226,85,99,0.10)';
    default: return 'rgba(233,162,59,0.12)';
  }
};

export const ExpenseScreen = () => {
  const navigation = useNavigation<any>();
  const { t, locale } = useLanguage();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);

  const fetchExpenses = async () => {
    setIsLoading(true);
    try {
      const data = await expenseApi.getMyExpenses();
      setExpenses(data);
    } catch (error) {
      console.log('Failed to fetch expenses', error);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchExpenses();
    }, [])
  );

  const renderItem = ({ item }: { item: Expense }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <Ionicons name="receipt-outline" size={24} color={theme.colors.primary} />
        </View>
        <View style={styles.cardContent}>
          <Text variant="labelLarge" style={styles.amount}>
            {item.amount.toLocaleString()} THB
          </Text>
          <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
            {formatDateByLocale(locale, dayjs(item.date))}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusBgColor(item.status) }]}>
          <Text variant="labelSmall" style={{ color: getStatusColor(item.status), fontWeight: '600' }}>
            {t(`status.${item.status.toLowerCase()}`)}
          </Text>
        </View>
      </View>
      
      <View style={styles.cardBody}>
        <Text variant="labelMedium" style={{ marginBottom: 4 }}>
            {t(`expense.cat.${EXPENSE_CATEGORY_KEYS[item.category] ?? 'other'}`)}
        </Text>
        <Text variant="bodySmall" color={theme.colors.custom.neutral[600]}>
            {item.description || t('expense.noDescription')}
        </Text>
      </View>

      {item.receiptUrl && (
        <TouchableOpacity 
            style={styles.receiptButton}
            onPress={() => setSelectedReceipt(item.receiptUrl!)}
        >
            <Ionicons name="image-outline" size={16} color={theme.colors.primary} />
            <Text variant="labelSmall" style={{ color: theme.colors.primary, marginLeft: 4 }}>{t('expense.viewReceipt')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScreenHeader
        title={t('expense.title')}
        onBack={() => navigation.navigate('Home')}
        right={
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('CreateExpense')}
            accessibilityRole="button"
            accessibilityLabel={t('expense.addNew')}
          >
            <Ionicons name="add" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
        }
      />

      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchExpenses} />
        }
        ListEmptyComponent={
            <View style={styles.emptyState}>
                <Ionicons name="wallet-outline" size={64} color="#D1D5DB" />
                <Text variant="bodyMedium" color="#6B7280" style={{ marginTop: 16 }}>{t('expense.noClaims')}</Text>
            </View>
        }
      />

      <Modal 
        visible={!!selectedReceipt} 
        transparent={true}
        onRequestClose={() => setSelectedReceipt(null)}
      >
        <View style={styles.modalContainer}>
            <TouchableOpacity 
                style={styles.closeButton} 
                onPress={() => setSelectedReceipt(null)}
            >
                <Ionicons name="close-circle" size={32} color="white" />
            </TouchableOpacity>
            {selectedReceipt && (
                <Image 
                    source={{ uri: `${FILE_BASE_URL}${selectedReceipt}` }} 
                    style={styles.fullImage}
                    resizeMode="contain"
                />
            )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.custom.canvas,
  },
  header: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 20,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: 'white',
    fontWeight: 'bold',
  },
  backButton: {
    padding: 4,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: theme.colors.custom.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: theme.colors.custom.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.custom.border,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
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
  amount: {
    color: theme.colors.secondary,
    fontWeight: 'bold',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  cardBody: {
    paddingLeft: 52,
  },
  receiptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    alignSelf: 'flex-end',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 100
  },
  modalContainer: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.9)',
      justifyContent: 'center',
      alignItems: 'center'
  },
  fullImage: {
      width: '100%',
      height: '80%',
  },
  closeButton: {
      position: 'absolute',
      top: 50,
      right: 20,
      zIndex: 10
  }
});
