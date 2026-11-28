import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TextInput, TouchableOpacity, Image, Platform, Alert, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { expenseApi, ExpenseLineItem } from '../../api/expense.api';
import { useLanguage } from '../../utils/i18n';
import { haptics } from '../../utils/haptics';

// Categories matching backend/web
const getCategories = (t: any) => [
  { label: t('expense.cat.travel'), value: 'TRAVEL' },
  { label: t('expense.cat.food'), value: 'FOOD' },
  { label: t('expense.cat.officeSupplies'), value: 'OFFICE_SUPPLIES' },
  { label: t('expense.cat.accommodation'), value: 'ACCOMMODATION' },
  { label: t('expense.cat.other'), value: 'OTHER' },
];

export const CreateExpenseScreen = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const { t } = useLanguage();
    
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const CATEGORIES = getCategories(t);
    const [category, setCategory] = useState(CATEGORIES[0].value);
    const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [lineItems, setLineItems] = useState<ExpenseLineItem[]>([]);
    const [isScanning, setIsScanning] = useState(false);

    const handleScan = async () => {
        Alert.alert(
            t('expense.scanOption', 'Scan Receipt'),
            t('expense.scanDesc', 'Choose source to scan'),
            [
                { text: t('expense.gallery'), onPress: () => processScan('gallery') },
                { text: t('expense.camera'), onPress: () => processScan('camera') },
                { text: t('cancel'), style: 'cancel' }
            ]
        );
    };

    const processScan = async (source: 'gallery' | 'camera') => {
        try {
            let result;
            if (source === 'gallery') {
                result = await ImagePicker.launchImageLibraryAsync({
                    mediaTypes: ImagePicker.MediaTypeOptions.Images,
                    allowsEditing: true,
                    aspect: [4, 3],
                    quality: 0.7,
                });
            } else {
                const permission = await ImagePicker.requestCameraPermissionsAsync();
                if (permission.status !== 'granted') {
                    Alert.alert(t('alertError'), t('alertPermission'));
                    return;
                }
                result = await ImagePicker.launchCameraAsync({
                    allowsEditing: true,
                    aspect: [4, 3],
                    quality: 0.7,
                });
            }

            if (!result.canceled && result.assets[0]) {
                const asset = result.assets[0];
                setImage(asset);
                setIsScanning(true);

                // Prepare for upload
                const formData = new FormData();
                const uri = Platform.OS === 'ios' ? asset.uri.replace('file://', '') : asset.uri;
                const filename = uri.split('/').pop() || 'receipt.jpg';
                const match = /\.(\w+)$/.exec(filename);
                const type = match ? `image/${match[1]}` : `image/jpeg`;
                
                // @ts-ignore
                formData.append('image', { uri, name: filename, type });

                // Call OCR API
                try {
                    const ocrResult = await expenseApi.scanReceipt(formData);
                    console.log('=== OCR Result ===');
                    console.log('Success:', ocrResult.success);
                    console.log('Amount:', ocrResult.amount);
                    console.log('Merchant Name:', ocrResult.merchantName);
                    console.log('Line Items:', ocrResult.lineItems);
                    console.log('Line Items Count:', ocrResult.lineItems?.length || 0);
                    console.log('Full Result:', JSON.stringify(ocrResult, null, 2));
                    
                    if (ocrResult.success) {
                        // ตั้งค่ารายการสินค้า
                        if (ocrResult.lineItems && ocrResult.lineItems.length > 0) {
                            console.log(`✅ Found ${ocrResult.lineItems.length} line items!`);
                            setLineItems(ocrResult.lineItems);
                            
                            // คำนวณยอดรวมจากรายการสินค้า
                            const totalAmount = ocrResult.lineItems.reduce((sum, item) => sum + item.amount, 0);
                            setAmount(totalAmount.toFixed(2));
                            
                            // ตั้งค่า category จากรายการแรก (หรือ majority)
                            const categories = ocrResult.lineItems.map(item => item.category);
                            const mostCommonCategory = categories.reduce((a, b, i, arr) => 
                                arr.filter(v => v === a).length >= arr.filter(v => v === b).length ? a : b
                            );
                            setCategory(mostCommonCategory);
                            
                            // ตั้งค่า description จากรายการสินค้า
                            const itemsDescription = ocrResult.lineItems
                                .map(item => `${item.itemName} x${item.quantity}`)
                                .join(', ');
                            setDescription(itemsDescription);
                            
                            Alert.alert(
                                "✅ OCR สำเร็จ", 
                                `พบ ${ocrResult.lineItems.length} รายการ\nยอดรวม: ${totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท\n\nกรุณาตรวจสอบและแก้ไขรายการก่อนส่ง`,
                                [{ text: "ตกลง" }]
                            );
                        } else {
                            // ไม่มี lineItems แต่มี amount
                            console.log('⚠️ No line items found, but amount exists');
                            if (ocrResult.amount > 0) {
                                setAmount(ocrResult.amount.toString());
                                
                                // ตั้งค่า description จาก merchant name
                                if (ocrResult.merchantName) {
                                    setDescription(ocrResult.merchantName);
                                }
                                
                                Alert.alert(
                                    "⚠️ OCR บางส่วน", 
                                    `พบยอดรวม: ${ocrResult.amount.toLocaleString('th-TH')} บาท\nแต่ไม่พบรายการสินค้า\n\nกรุณากรอกรายละเอียดเพิ่มเติม\n\n(ตรวจสอบ backend logs เพื่อดูว่าทำไมไม่ดึงรายการได้)`,
                                    [{ text: "ตกลง" }]
                                );
                            } else {
                                Alert.alert(
                                    "❌ OCR ไม่สำเร็จ", 
                                    "ไม่สามารถดึงข้อมูลอัตโนมัติได้\nกรุณากรอกข้อมูลด้วยตนเอง",
                                    [{ text: "ตกลง" }]
                                );
                            }
                        }
                    } else {
                        Alert.alert(
                            "❌ OCR ไม่สำเร็จ", 
                            "ไม่สามารถอ่านใบเสร็จได้\nกรุณาลองใหม่อีกครั้งหรือกรอกข้อมูลด้วยตนเอง",
                            [{ text: "ตกลง" }]
                        );
                    }
                } catch (err: any) {
                    console.log("OCR Failed:", err);
                    Alert.alert(
                        "❌ OCR ผิดพลาด", 
                        `ไม่สามารถประมวลผลรูปภาพได้\n${err?.message || 'กรุณาลองใหม่อีกครั้ง'}`,
                        [{ text: "ตกลง" }]
                    );
                } finally {
                    setIsScanning(false);
                }
            }
        } catch (error) {
            console.log(error);
            setIsScanning(false);
        }
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7,
        });

        if (!result.canceled) {
            setImage(result.assets[0]);
        }
    };

    const takePhoto = async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (permission.status !== 'granted') {
            Alert.alert(t('alertError'), t('alertPermission'));
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7,
        });

        if (!result.canceled) {
            setImage(result.assets[0]);
        }
    };

    const handleSubmit = async () => {
        if (!amount) {
            Alert.alert(t('expense.missingFields'), 'กรุณากรอกจำนวนเงิน');
            return;
        }

        setIsSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('amount', amount);
            formData.append('category', category);
            formData.append('description', description || '');
            formData.append('date', new Date().toISOString());

            // เพิ่มรายการสินค้า
            if (lineItems.length > 0) {
                formData.append('lineItems', JSON.stringify(lineItems));
            }

            if (image) {
                const uri = Platform.OS === 'ios' ? image.uri.replace('file://', '') : image.uri;
                const filename = uri.split('/').pop() || 'receipt.jpg';
                const match = /\.(\w+)$/.exec(filename);
                const type = match ? `image/${match[1]}` : `image`;

                // @ts-ignore
                formData.append('receipt', { uri, name: filename, type });
            }

            await expenseApi.create(formData);
            Alert.alert(t('alertSuccess'), t('expense.submitSuccess'));
            haptics.success();
            navigation.navigate('Expense');
        } catch (error) {
            console.log(error);
            Alert.alert(t('alertError'), t('expense.submitError'));
            haptics.error();
        } finally {
            setIsSubmitting(false);
        }
    };

    const updateLineItem = (index: number, field: keyof ExpenseLineItem, value: any) => {
        const updated = [...lineItems];
        updated[index] = { ...updated[index], [field]: value };
        // ถ้าแก้ไข amount, quantity, หรือ unitPrice ให้คำนวณใหม่
        if (field === 'quantity' || field === 'unitPrice') {
            updated[index].amount = updated[index].quantity * updated[index].unitPrice;
        }
        setLineItems(updated);
        // อัพเดทยอดรวม
        const total = updated.reduce((sum, item) => sum + item.amount, 0);
        setAmount(total.toFixed(2));
    };

    const removeLineItem = (index: number) => {
        const updated = lineItems.filter((_, i) => i !== index);
        setLineItems(updated);
        const total = updated.reduce((sum, item) => sum + item.amount, 0);
        setAmount(total.toFixed(2));
    };

    return (
        <View style={styles.container}>
            <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
                <TouchableOpacity onPress={() => navigation.navigate('Expense')} style={styles.backButton}>
                    <Ionicons name="close" size={28} color="white" />
                </TouchableOpacity>
                <Text variant="headlineSmall" style={styles.headerTitle}>{t('expense.newClaim')}</Text>
                <View style={{ width: 32 }} />
            </View>
            
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.formGroup}>
                    <Text variant="labelMedium" style={styles.label}>{t('expense.amountLabel')}</Text>
                    <TextInput 
                        style={styles.input}
                        keyboardType="numeric"
                        placeholder="0.00"
                        value={amount}
                        onChangeText={setAmount}
                    />
                </View>

                <View style={styles.formGroup}>
                    <Text variant="labelMedium" style={styles.label}>{t('expense.category')}</Text>
                    <View style={styles.categoryContainer}>
                        {CATEGORIES.map((cat) => (
                            <TouchableOpacity 
                                key={cat.value} 
                                style={[
                                    styles.categoryChip, 
                                    category === cat.value && styles.categoryChipActive
                                ]}
                                onPress={() => setCategory(cat.value)}
                            >
                                <Text 
                                    variant="bodySmall" 
                                    style={category === cat.value ? styles.categoryTextActive : styles.categoryText}
                                >
                                    {cat.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.formGroup}>
                    <Text variant="labelMedium" style={styles.label}>{t('expense.description')}</Text>
                    <TextInput 
                        style={[styles.input, styles.textArea]}
                        multiline
                        placeholder={t('expense.descPlaceholder')}
                        value={description}
                        onChangeText={setDescription}
                    />
                </View>

                {lineItems.length > 0 ? (
                    <View style={styles.formGroup}>
                        <View style={styles.lineItemsHeader}>
                            <View>
                                <Text variant="labelMedium" style={styles.label}>
                                    📋 รายการสินค้า ({lineItems.length} รายการ)
                                </Text>
                                <Text variant="bodySmall" style={styles.lineItemsSubtitle}>
                                    ยอดรวม: {lineItems.reduce((sum, item) => sum + item.amount, 0).toFixed(2)} ฿
                                </Text>
                            </View>
                            <TouchableOpacity 
                                onPress={() => {
                                    Alert.alert(
                                        'ยืนยัน',
                                        'ต้องการลบรายการทั้งหมดหรือไม่?',
                                        [
                                            { text: 'ยกเลิก', style: 'cancel' },
                                            { 
                                                text: 'ลบทั้งหมด', 
                                                style: 'destructive',
                                                onPress: () => {
                                                    setLineItems([]);
                                                    setAmount('');
                                                }
                                            }
                                        ]
                                    );
                                }}
                                style={styles.clearButtonContainer}
                            >
                                <Ionicons name="trash-outline" size={18} color="#EF4444" />
                                <Text variant="bodySmall" style={styles.clearButton}>ล้าง</Text>
                            </TouchableOpacity>
                        </View>
                        <ScrollView 
                            style={styles.lineItemsContainer} 
                            nestedScrollEnabled
                            showsVerticalScrollIndicator={true}
                        >
                            {lineItems.map((item, index) => (
                                <View key={index} style={styles.lineItemCard}>
                                    <View style={styles.lineItemHeader}>
                                        <Text variant="bodyMedium" style={styles.lineItemName} numberOfLines={2}>
                                            {item.itemName}
                                        </Text>
                                        <TouchableOpacity onPress={() => removeLineItem(index)}>
                                            <Ionicons name="close-circle" size={20} color="#EF4444" />
                                        </TouchableOpacity>
                                    </View>
                                    
                                    <View style={styles.lineItemRow}>
                                        <View style={styles.lineItemField}>
                                            <Text variant="bodySmall" style={styles.fieldLabel}>จำนวน</Text>
                                            <TextInput
                                                style={styles.lineItemInput}
                                                value={item.quantity.toString()}
                                                keyboardType="numeric"
                                                onChangeText={(val) => updateLineItem(index, 'quantity', parseFloat(val) || 1)}
                                            />
                                        </View>
                                        <View style={styles.lineItemField}>
                                            <Text variant="bodySmall" style={styles.fieldLabel}>ราคาต่อหน่วย</Text>
                                            <TextInput
                                                style={styles.lineItemInput}
                                                value={item.unitPrice.toFixed(2)}
                                                keyboardType="numeric"
                                                onChangeText={(val) => updateLineItem(index, 'unitPrice', parseFloat(val) || 0)}
                                            />
                                        </View>
                                        <View style={styles.lineItemField}>
                                            <Text variant="bodySmall" style={styles.fieldLabel}>รวม</Text>
                                            <Text variant="bodyMedium" style={styles.lineItemAmount}>
                                                {item.amount.toFixed(2)} ฿
                                            </Text>
                                        </View>
                                    </View>
                                    
                                    <View style={styles.lineItemRow}>
                                        <View style={styles.lineItemField}>
                                            <Text variant="bodySmall" style={styles.fieldLabel}>หมวดหมู่</Text>
                                            <View style={styles.categoryChips}>
                                                {CATEGORIES.map((cat) => (
                                                    <TouchableOpacity
                                                        key={cat.value}
                                                        style={[
                                                            styles.categoryChipSmall,
                                                            item.category === cat.value && styles.categoryChipSmallActive
                                                        ]}
                                                        onPress={() => updateLineItem(index, 'category', cat.value)}
                                                    >
                                                        <Text 
                                                            variant="bodySmall" 
                                                            style={item.category === cat.value ? styles.categoryTextSmallActive : styles.categoryTextSmall}
                                                        >
                                                            {cat.label}
                                                        </Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            ))}
                        </ScrollView>
                    </View>
                ) : (
                    <View style={styles.formGroup}>
                        <View style={styles.noLineItemsContainer}>
                            <Ionicons name="information-circle-outline" size={24} color="#6B7280" />
                            <Text variant="bodySmall" style={styles.noLineItemsText}>
                                ไม่พบรายการสินค้า{'\n'}
                                ระบบจะแสดงรายการที่นี่เมื่อ OCR ดึงข้อมูลได้
                            </Text>
                        </View>
                    </View>
                )}

                <View style={styles.formGroup}>
                    <Text variant="labelMedium" style={styles.label}>{t('expense.receipt')}</Text>
                    
                    <TouchableOpacity 
                        style={[styles.scanButton, isScanning && styles.disabledButton]} 
                        onPress={handleScan}
                        disabled={isScanning}
                    >
                        {isScanning ? (
                            <ActivityIndicator size="small" color="white" />
                        ) : (
                            <Ionicons name="scan-outline" size={20} color="white" />
                        )}
                        <Text variant="labelMedium" style={styles.scanButtonText}>
                            {isScanning ? "Scanning..." : t('expense.scanReceipt', 'Scan Receipt (Auto-fill)')}
                        </Text>
                    </TouchableOpacity>

                    {image ? (
                        <View style={styles.previewContainer}>
                            <Image source={{ uri: image.uri }} style={styles.previewImage} />
                            <TouchableOpacity 
                                style={styles.removeImageButton}
                                onPress={() => setImage(null)}
                            >
                                <Ionicons name="trash" size={20} color="white" />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.imageButtons}>
                            <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                                <Ionicons name="image-outline" size={24} color={theme.colors.primary} />
                                <Text variant="bodySmall" color={theme.colors.primary}>{t('expense.gallery')}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.imageButton} onPress={takePhoto}>
                                <Ionicons name="camera-outline" size={24} color={theme.colors.primary} />
                                <Text variant="bodySmall" color={theme.colors.primary}>{t('expense.camera')}</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                <TouchableOpacity 
                    style={[styles.submitButton, isSubmitting && styles.disabledButton]}
                    onPress={handleSubmit}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text variant="labelLarge" style={styles.submitButtonText}>{t('expense.submitClaim')}</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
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
    content: {
        padding: 20,
    },
    formGroup: {
        marginBottom: 20,
    },
    label: {
        color: theme.colors.secondary,
        marginBottom: 8,
        fontWeight: '600'
    },
    input: {
        backgroundColor: 'white',
        borderRadius: 8,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        fontSize: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    categoryChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#E5E7EB',
    },
    categoryChipActive: {
        backgroundColor: theme.colors.primary,
    },
    categoryText: {
        color: '#4B5563',
    },
    categoryTextActive: {
        color: 'white',
        fontWeight: '600'
    },
    imageButtons: {
        flexDirection: 'row',
        gap: 16,
    },
    imageButton: {
        flex: 1,
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.primary,
        borderStyle: 'dashed',
    },
    previewContainer: {
        position: 'relative',
        borderRadius: 12,
        overflow: 'hidden',
    },
    previewImage: {
        width: '100%',
        height: 200,
        backgroundColor: 'black',
    },
    removeImageButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        padding: 8,
        borderRadius: 20,
    },
    submitButton: {
        backgroundColor: theme.colors.primary,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 20,
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    disabledButton: {
        opacity: 0.7
    },
    submitButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    scanButton: {
        backgroundColor: '#4B5563', // Gray-600
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
        gap: 8,
    },
    scanButtonText: {
        color: 'white',
        fontWeight: '600',
    },
    lineItemsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    lineItemsSubtitle: {
        color: '#6B7280',
        marginTop: 4,
        fontWeight: '600',
    },
    clearButtonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        padding: 6,
        borderRadius: 6,
        backgroundColor: '#FEF2F2',
    },
    clearButton: {
        color: '#EF4444',
        fontWeight: '600',
        fontSize: 12,
    },
    lineItemsContainer: {
        maxHeight: 450,
        marginTop: 8,
    },
    lineItemCard: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    lineItemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    lineItemName: {
        flex: 1,
        fontWeight: '600',
        color: '#1F2937',
        marginRight: 8,
    },
    lineItemRow: {
        flexDirection: 'row',
        marginBottom: 8,
        gap: 8,
    },
    lineItemField: {
        flex: 1,
    },
    fieldLabel: {
        color: '#6B7280',
        marginBottom: 4,
        fontSize: 12,
    },
    lineItemInput: {
        backgroundColor: '#F9FAFB',
        borderRadius: 6,
        padding: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        fontSize: 14,
    },
    lineItemAmount: {
        fontWeight: '600',
        color: theme.colors.primary,
        paddingTop: 8,
    },
    categoryChips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 4,
    },
    categoryChipSmall: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        backgroundColor: '#F3F4F6',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    categoryChipSmallActive: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
    categoryTextSmall: {
        color: '#6B7280',
        fontSize: 11,
    },
    categoryTextSmallActive: {
        color: 'white',
        fontSize: 11,
        fontWeight: '600',
    },
    noLineItemsContainer: {
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderStyle: 'dashed',
    },
    noLineItemsText: {
        color: '#6B7280',
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 20,
    },
});
