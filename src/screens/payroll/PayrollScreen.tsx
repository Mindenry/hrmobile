import React, { useState, useEffect } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Linking,
    Platform
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { payrollApi, PayrollItem } from '../../api/payroll.api';
import { useLanguage } from '../../utils/i18n';
import 'dayjs/locale/th';


// documentTypes moved inside component or useMemo to use translations

export const PayrollScreen = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const { t, locale } = useLanguage();

    const documentTypes = [
        { value: 'all', label: t('selectDocType') },
        { value: 'payslip', label: t('payslip') },
        { value: 'tax', label: t('taxCert') },
        { value: 'bonus', label: t('bonusSlip') },
    ];

    const [payrollData, setPayrollData] = useState<PayrollItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [documentType, setDocumentType] = useState('all');
    const [showTypePicker, setShowTypePicker] = useState(false);
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [showStartDatePicker, setShowStartDatePicker] = useState(false);
    const [showEndDatePicker, setShowEndDatePicker] = useState(false);

    const fetchPayrollData = async () => {
        setIsLoading(true);
        try {
            const data = await payrollApi.getMyPayroll();

            // Filter by date if selected
            let filtered = data;
            if (startDate) {
                filtered = filtered.filter(item =>
                    new Date(item.generatedAt) >= startDate
                );
            }
            if (endDate) {
                filtered = filtered.filter(item =>
                    new Date(item.generatedAt) <= endDate
                );
            }

            setPayrollData(filtered);
        } catch (error) {
            console.error('Failed to fetch payroll data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPayrollData();
    }, [startDate, endDate]);

    // Refresh data when screen comes into focus
    useFocusEffect(
        React.useCallback(() => {
            fetchPayrollData();
        }, [startDate, endDate])
    );

    const handleViewPDF = (item: PayrollItem) => {
        // In real app, this would open the PDF
        // For now, just show a toast or navigate to a PDF viewer
        console.log('Opening PDF:', item.fileUrl);
        // Could use Linking.openURL or a PDF viewer library
    };

    const formatMonthYear = (month: number, year: number) => {
        // month is 1-12
        const date = dayjs().month(month - 1).year(year);
        if (locale === 'th') {
            return date.locale('th').format('MMMM') + ' ' + (year + 543);
        }
        return date.locale('en').format('MMMM YYYY');
    };

    return (
        <View style={styles.container}>
            {/* Dark Header */}
            <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color="white" />
                </TouchableOpacity>
                <Text variant="labelLarge" style={styles.headerTitle}>{t('payrollTitle')}</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                refreshControl={
                    <RefreshControl refreshing={isLoading} onRefresh={fetchPayrollData} />
                }
            >
                {/* Filter Card */}
                <View style={styles.filterCard}>
                    <Text variant="labelMedium" style={styles.filterLabel}>Choose Document type</Text>

                    {/* Document Type Picker */}
                    <TouchableOpacity
                        style={styles.dropdown}
                        onPress={() => setShowTypePicker(!showTypePicker)}
                    >
                        <Text
                            variant="bodyMedium"
                            color={documentType !== 'all' ? theme.colors.secondary : theme.colors.custom.neutral[500]}
                        >
                            {documentTypes.find(d => d.value === documentType)?.label}
                        </Text>
                        <Ionicons name="chevron-down" size={20} color={theme.colors.custom.neutral[500]} />
                    </TouchableOpacity>

                    {showTypePicker && (
                        <View style={styles.pickerOptions}>
                            {documentTypes.map((type) => (
                                <TouchableOpacity
                                    key={type.value}
                                    style={styles.pickerOption}
                                    onPress={() => {
                                        setDocumentType(type.value);
                                        setShowTypePicker(false);
                                    }}
                                >
                                    <Text variant="bodyMedium">{type.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    {/* Date Range Picker */}
                    <TouchableOpacity
                        style={styles.dropdown}
                        onPress={() => setShowStartDatePicker(true)}
                    >
                        <Text
                            variant="bodyMedium"
                            color={startDate ? theme.colors.secondary : theme.colors.custom.neutral[500]}
                        >
                            {startDate && endDate
                                ? `${dayjs(startDate).format('MM/YYYY')} - ${dayjs(endDate).format('MM/YYYY')}`
                                : 'เลือกช่วงเวลา'}
                        </Text>
                        <Ionicons name="calendar-outline" size={20} color={theme.colors.custom.neutral[500]} />
                    </TouchableOpacity>

                    {showStartDatePicker && (
                        <DateTimePicker
                            value={startDate || new Date()}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={(event, selectedDate) => {
                                setShowStartDatePicker(false);
                                if (selectedDate) {
                                    setStartDate(selectedDate);
                                    setShowEndDatePicker(true);
                                }
                            }}
                        />
                    )}

                    {showEndDatePicker && (
                        <DateTimePicker
                            value={endDate || new Date()}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={(event, selectedDate) => {
                                setShowEndDatePicker(false);
                                if (selectedDate) {
                                    setEndDate(selectedDate);
                                }
                            }}
                        />
                    )}
                </View>

                {/* Results Section */}
                <View style={styles.resultsSection}>
                    <Text variant="labelLarge" style={styles.resultsTitle}>ผลการค้นหา</Text>

                    {payrollData.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="document-text-outline" size={48} color={theme.colors.custom.neutral[500]} />
                            <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={{ marginTop: 12 }}>
                                ไม่พบเอกสาร
                            </Text>
                        </View>
                    ) : (
                        payrollData.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                style={styles.payrollItem}
                                onPress={() => handleViewPDF(item)}
                            >
                                <View style={styles.payrollRow}>
                                    <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                                        {t('payslip')}
                                    </Text>
                                    <Text variant="labelMedium" style={styles.periodValue}>
                                        {formatMonthYear(item.month, item.year)}
                                    </Text>
                                </View>
                                <View style={styles.payrollRow}>
                                    <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                                        Attachment
                                    </Text>
                                    <TouchableOpacity onPress={() => handleViewPDF(item)}>
                                        <Text variant="bodyMedium" style={styles.fileName}>
                                            {item.fileName}
                                        </Text>
                                    </TouchableOpacity>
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
    filterCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    filterLabel: {
        color: theme.colors.primary,
        fontWeight: '600',
        marginBottom: 12,
    },
    dropdown: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.custom.neutral[200],
        borderRadius: 8,
        padding: 14,
        marginBottom: 12,
    },
    pickerOptions: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: theme.colors.custom.neutral[200],
        borderRadius: 8,
        marginBottom: 12,
        marginTop: -8,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    pickerOption: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.custom.neutral[100],
    },
    resultsSection: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
    },
    resultsTitle: {
        color: theme.colors.primary,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    payrollItem: {
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.custom.neutral[100],
        paddingVertical: 12,
    },
    payrollRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    periodValue: {
        color: theme.colors.secondary,
        fontWeight: '600',
    },
    fileName: {
        color: theme.colors.primary,
        textDecorationLine: 'underline',
    },
});
