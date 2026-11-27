import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  LayoutAnimation,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { payrollApi, Payslip } from '../../api/payroll.api';

const MONTHS_TH = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
];

const money = (value: number) =>
  (value || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const PayslipScreen = () => {
  const navigation = useNavigation();
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const data = await payrollApi.getMyPayslips();
      setPayslips(data);
      setError(null);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'โหลดสลิปเงินเดือนไม่สำเร็จ');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = (id: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((current) => (current === id ? null : id));
  };

  const [openingPdf, setOpeningPdf] = useState<number | null>(null);

  const openPdf = async (id: number) => {
    setOpeningPdf(id);
    try {
      const link = await payrollApi.createShareLink(id);
      await Linking.openURL(link.url);
    } catch (error: any) {
      Alert.alert('เปิดไฟล์ไม่สำเร็จ', error?.response?.data?.message || 'ลองใหม่อีกครั้ง');
    } finally {
      setOpeningPdf(null);
    }
  };

  const renderItem = ({ item }: { item: Payslip }) => {
    const isOpen = expanded === item.id;
    const monthLabel = MONTHS_TH[item.month - 1] ?? item.month;

    return (
      <TouchableOpacity activeOpacity={0.9} style={styles.card} onPress={() => toggle(item.id)}>
        <View style={styles.cardHeader}>
          <View>
            <Text variant="titleMedium">
              {monthLabel} {item.year + 543}
            </Text>
            <Text variant="bodySmall" color={theme.colors.custom.neutral[600]}>
              {item.status === 'PAID' ? 'จ่ายแล้ว' : 'อนุมัติแล้ว'}
            </Text>
          </View>
          <View style={styles.amountBox}>
            <Text variant="bodySmall" color={theme.colors.custom.neutral[600]}>
              สุทธิ
            </Text>
            <Text variant="titleMedium" color={theme.colors.primary}>
              {money(item.netSalary)}
            </Text>
          </View>
        </View>

        {isOpen && (
          <View style={styles.detail}>
            <Row label="เงินเดือนฐาน" value={item.baseSalary} />
            {item.overtime > 0 && <Row label={`ค่าล่วงเวลา (${item.overtimeHours} ชม.)`} value={item.overtime} />}
            {item.allowances > 0 && <Row label="เบี้ยเลี้ยง/รายได้อื่น" value={item.allowances} />}
            {item.bonus > 0 && <Row label="โบนัส" value={item.bonus} />}
            {item.unpaidLeaveDeduction > 0 && (
              <Row label="หักวันลา/ขาดงาน" value={-item.unpaidLeaveDeduction} />
            )}
            {item.lateDeduction > 0 && <Row label="หักมาสาย" value={-item.lateDeduction} />}
            <Row label="รวมก่อนหัก" value={item.grossSalary} bold />
            <Row label="ประกันสังคม" value={-item.socialSecurity} />
            <Row label="ภาษีหัก ณ ที่จ่าย" value={-item.personalIncomeTax} />
            <View style={styles.divider} />
            <Row label="รับสุทธิ" value={item.netSalary} bold highlight />

            <TouchableOpacity style={styles.pdfButton} onPress={() => openPdf(item.id)} disabled={openingPdf === item.id}>
              {openingPdf === item.id ? (
                <ActivityIndicator size="small" color={theme.colors.primary} />
              ) : (
                <>
                  <Ionicons name="document-text-outline" size={16} color={theme.colors.primary} />
                  <Text variant="bodySmall" color={theme.colors.primary} style={{ marginLeft: 6 }}>
                    เปิดสลิป PDF
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.chevron}>
          <Ionicons
            name={isOpen ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={theme.colors.custom.neutral[500]}
          />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
        <Text variant="headlineSmall" style={styles.headerTitle}>
          สลิปเงินเดือน
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          data={payslips}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="document-text-outline" size={48} color={theme.colors.custom.neutral[500]} />
              <Text variant="bodyMedium" color={theme.colors.custom.neutral[600]} style={{ marginTop: 12 }}>
                {error || 'ยังไม่มีสลิปเงินเดือน'}
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const Row = ({
  label,
  value,
  bold,
  highlight,
}: {
  label: string;
  value: number;
  bold?: boolean;
  highlight?: boolean;
}) => (
  <View style={styles.row}>
    <Text variant="bodySmall" color={theme.colors.custom.neutral[700]}>
      {label}
    </Text>
    <Text
      variant="bodySmall"
      color={highlight ? theme.colors.primary : theme.colors.custom.neutral[800]}
      style={bold ? styles.bold : undefined}
    >
      {money(value)}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center' },
  list: { padding: 16, gap: 12, paddingBottom: 32 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amountBox: { alignItems: 'flex-end' },
  detail: { marginTop: 14, borderTopWidth: 1, borderTopColor: '#F1F1F1', paddingTop: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  bold: { fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#F1F1F1', marginVertical: 8 },
  pdfButton: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: 10,
    paddingVertical: 10,
  },
  chevron: { position: 'absolute', right: 14, bottom: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
});
