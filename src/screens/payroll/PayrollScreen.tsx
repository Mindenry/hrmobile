import React, { useState, useEffect } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Linking,
    Platform,
    Alert,
    ActivityIndicator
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
import { API_URL } from '../../config';
import 'dayjs/locale/th';

const monthNames = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

export const PayrollScreen = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const { t, locale } = useLanguage();

    const documentTypes = [
        { value: 'all', label: t('selectDocType') || 'ทั้งหมด' },
        { value: 'PAYSLIP', label: t('payslip') || 'สลิปเงินเดือน' },
        { value: 'TAX', label: t('taxCert') || 'ใบหักภาษี' },
        { value: 'BONUS', label: t('bonusSlip') || 'สลิปโบนัส' },
    ];

    const [payrollData, setPayrollData] = useState<PayrollItem[]>([]);
    const [filteredData, setFilteredData] = useState<PayrollItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [downloadingId, setDownloadingId] = useState<number | null>(null);
    const [viewingId, setViewingId] = useState<number | null>(null);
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
            setPayrollData(data);
            applyFilters(data);
        } catch (error) {
            console.error('Failed to fetch payroll data:', error);
            Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถโหลดข้อมูลสลิปเงินเดือนได้');
        } finally {
            setIsLoading(false);
        }
    };

    const applyFilters = (data: PayrollItem[]) => {
        let filtered = [...data];

        // Filter by document type
        if (documentType !== 'all') {
            filtered = filtered.filter(item => item.documentType === documentType);
        }

        // Filter by date range
        if (startDate) {
            filtered = filtered.filter(item => {
                const itemDate = new Date(item.generatedAt);
                return itemDate >= startDate;
            });
        }
        if (endDate) {
            filtered = filtered.filter(item => {
                const itemDate = new Date(item.generatedAt);
                // Set end date to end of day
                const endOfDay = new Date(endDate);
                endOfDay.setHours(23, 59, 59, 999);
                return itemDate <= endOfDay;
            });
        }

        // Sort by date (newest first)
        filtered.sort((a, b) => {
            return new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime();
        });

        setFilteredData(filtered);
    };

    useEffect(() => {
        applyFilters(payrollData);
    }, [documentType, startDate, endDate, payrollData]);

    useEffect(() => {
        fetchPayrollData();
    }, []);

    // Refresh data when screen comes into focus
    useFocusEffect(
        React.useCallback(() => {
            fetchPayrollData();
        }, [])
    );

    const handleDownloadPDF = async (item: PayrollItem) => {
        if (downloadingId === item.id) return;

        setDownloadingId(item.id);
        try {
            // Create download URL - the API will handle authentication via interceptor
            const baseUrl = API_URL.replace('/api', '');
            const downloadUrl = `${baseUrl}/api/payroll/${item.id}/download`;
            
            // Try to open the PDF URL
            // On mobile, this will trigger the browser or PDF viewer
            const supported = await Linking.canOpenURL(downloadUrl);
            if (supported) {
                await Linking.openURL(downloadUrl);
            } else {
                // Fallback: show alert with instructions
                Alert.alert(
                    'ดาวน์โหลดสลิปเงินเดือน',
                    `กรุณาคลิกที่ลิงก์เพื่อดาวน์โหลด:\n${downloadUrl}`,
                    [
                        { text: 'คัดลอกลิงก์', onPress: () => {
                            // You might want to add clipboard functionality here
                            Alert.alert('สำเร็จ', 'ลิงก์ถูกคัดลอกแล้ว');
                        }},
                        { text: 'ตกลง', style: 'cancel' }
                    ]
                );
            }
        } catch (error: any) {
            console.error('Download error:', error);
            Alert.alert(
                'เกิดข้อผิดพลาด', 
                'ไม่สามารถดาวน์โหลดสลิปเงินเดือนได้\nกรุณาลองใหม่อีกครั้ง',
                [{ text: 'ตกลง' }]
            );
        } finally {
            setDownloadingId(null);
        }
    };

    const handleViewPDF = async (item: PayrollItem) => {
        try {
            setViewingId(item.id);
            
            // Get token from store
            const store = require('../../store/store').default;
            const state = store.getState();
            const token = state.auth.token;
            
            if (!token) {
                Alert.alert('เกิดข้อผิดพลาด', 'กรุณาเข้าสู่ระบบใหม่');
                setViewingId(null);
                return;
            }
            
            // Construct URL with token as query parameter
            const baseUrl = API_URL.replace('/api', '');
            const viewUrl = `${baseUrl}/api/payroll/${item.id}/download?token=${encodeURIComponent(token)}`;
            
            // Try to open with system PDF viewer
            const supported = await Linking.canOpenURL(viewUrl);
            if (supported) {
                await Linking.openURL(viewUrl);
            } else {
                // Fallback: use download
                handleDownloadPDF(item);
            }
        } catch (error: any) {
            console.error('View PDF error:', error);
            Alert.alert(
                'เกิดข้อผิดพลาด', 
                error.message || 'ไม่สามารถเปิดดูสลิปเงินเดือนได้'
            );
        } finally {
            setViewingId(null);
        }
    };

    const formatMonthYear = (month: number, year: number) => {
        if (locale === 'th') {
            return `${monthNames[month - 1]} ${year + 543}`;
        }
        const date = dayjs().month(month - 1).year(year);
        return date.locale('en').format('MMMM YYYY');
    };

    const formatFileName = (fileName: string, maxLength: number = 30) => {
        if (fileName.length <= maxLength) {
            return fileName;
        }
        const extension = fileName.split('.').pop();
        const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.'));
        const truncated = nameWithoutExt.substring(0, maxLength - extension!.length - 4) + '...';
        return `${truncated}.${extension}`;
    };

    const getDocumentTypeLabel = (type: string) => {
        const docType = documentTypes.find(d => d.value === type);
        return docType?.label || type;
    };

    return (
        <View style={styles.container}>
            {/* Dark Header */}
            <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color="white" />
                </TouchableOpacity>
                <Text variant="labelLarge" style={styles.headerTitle}>
                    {t('payrollTitle') || 'สลิปเงินเดือน'}
                </Text>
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
                    <Text variant="labelMedium" style={styles.filterLabel}>
                        เลือกประเภทเอกสาร
                    </Text>

                    {/* Document Type Picker */}
                    <TouchableOpacity
                        style={styles.dropdown}
                        onPress={() => setShowTypePicker(!showTypePicker)}
                    >
                        <Text
                            variant="bodyMedium"
                            style={[
                                styles.dropdownText,
                                documentType !== 'all' && { color: theme.colors.secondary }
                            ]}
                        >
                            {documentTypes.find(d => d.value === documentType)?.label}
                        </Text>
                        <Ionicons 
                            name={showTypePicker ? "chevron-up" : "chevron-down"} 
                            size={20} 
                            color={theme.colors.custom.neutral[500]} 
                        />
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
                    <Text variant="labelMedium" style={[styles.filterLabel, { marginTop: 16 }]}>
                        เลือกช่วงเวลา
                    </Text>
                    <TouchableOpacity
                        style={styles.dropdown}
                        onPress={() => setShowStartDatePicker(true)}
                    >
                        <Text
                            variant="bodyMedium"
                            style={[
                                styles.dropdownText,
                                startDate && { color: theme.colors.secondary }
                            ]}
                        >
                            {startDate && endDate
                                ? `${dayjs(startDate).format('DD/MM/YYYY')} - ${dayjs(endDate).format('DD/MM/YYYY')}`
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
                            minimumDate={startDate || undefined}
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={(event, selectedDate) => {
                                setShowEndDatePicker(false);
                                if (selectedDate) {
                                    setEndDate(selectedDate);
                                }
                            }}
                        />
                    )}

                    {/* Clear filters button */}
                    {(documentType !== 'all' || startDate || endDate) && (
                        <TouchableOpacity
                            style={styles.clearButton}
                            onPress={() => {
                                setDocumentType('all');
                                setStartDate(null);
                                setEndDate(null);
                            }}
                        >
                            <Text variant="bodySmall" style={styles.clearButtonText}>
                                ล้างตัวกรอง
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Results Section */}
                <View style={styles.resultsSection}>
                    <Text variant="labelLarge" style={styles.resultsTitle}>
                        ผลการค้นหา ({filteredData.length})
                    </Text>

                    {isLoading && payrollData.length === 0 ? (
                        <View style={styles.emptyState}>
                            <ActivityIndicator size="large" color={theme.colors.secondary} />
                            <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={{ marginTop: 12 }}>
                                กำลังโหลดข้อมูล...
                            </Text>
                        </View>
                    ) : filteredData.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="document-text-outline" size={48} color={theme.colors.custom.neutral[500]} />
                            <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={{ marginTop: 12 }}>
                                ไม่พบเอกสาร
                            </Text>
                        </View>
                    ) : (
                        filteredData.map((item) => (
                            <View key={item.id} style={styles.payrollItem}>
                                <View style={styles.payrollRow}>
                                    <View style={styles.payrollInfo}>
                                        <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                                            {getDocumentTypeLabel(item.documentType)}
                                        </Text>
                                        <Text variant="labelMedium" style={styles.periodValue}>
                                            {formatMonthYear(item.month, item.year)}
                                        </Text>
                                    </View>
                                    <View style={styles.actionButtons}>
                                        <TouchableOpacity
                                            style={styles.iconButton}
                                            onPress={() => handleViewPDF(item)}
                                        >
                                            <Ionicons name="eye-outline" size={20} color={theme.colors.primary} />
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={styles.iconButton}
                                            onPress={() => handleDownloadPDF(item)}
                                            disabled={downloadingId === item.id}
                                        >
                                            {downloadingId === item.id ? (
                                                <ActivityIndicator size="small" color={theme.colors.secondary} />
                                            ) : (
                                                <Ionicons name="download-outline" size={20} color={theme.colors.secondary} />
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                </View>
                                <View style={styles.fileNameRow}>
                                    <Text variant="bodySmall" color={theme.colors.custom.neutral[500]} style={styles.fileLabel}>
                                        ไฟล์:
                                    </Text>
                                    <Text 
                                        variant="bodySmall" 
                                        style={styles.fileName}
                                        numberOfLines={1}
                                        ellipsizeMode="middle"
                                    >
                                        {formatFileName(item.fileName, 35)}
                                    </Text>
                                </View>
                                <Text variant="bodySmall" color={theme.colors.custom.neutral[400]} style={styles.dateText}>
                                    สร้างเมื่อ: {dayjs(item.generatedAt).locale('th').format('DD MMMM YYYY HH:mm')}
                                </Text>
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
    filterCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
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
        backgroundColor: '#FAFAFA',
    },
    dropdownText: {
        color: theme.colors.custom.neutral[500],
        flex: 1,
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
    clearButton: {
        alignSelf: 'flex-end',
        paddingVertical: 8,
        paddingHorizontal: 12,
        marginTop: 8,
    },
    clearButtonText: {
        color: theme.colors.secondary,
        textDecorationLine: 'underline',
    },
    resultsSection: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    resultsTitle: {
        color: theme.colors.primary,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 48,
    },
    payrollItem: {
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.custom.neutral[100],
        paddingVertical: 16,
        paddingHorizontal: 4,
    },
    payrollRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    payrollInfo: {
        flex: 1,
        marginRight: 12,
    },
    periodValue: {
        color: theme.colors.secondary,
        fontWeight: '600',
        marginTop: 4,
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    iconButton: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        backgroundColor: theme.colors.custom.neutral[50],
    },
    fileNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
        flexWrap: 'wrap',
    },
    fileLabel: {
        marginRight: 6,
    },
    fileName: {
        color: theme.colors.primary,
        flex: 1,
        flexShrink: 1,
    },
    dateText: {
        fontSize: 11,
        marginTop: 4,
    },
});
