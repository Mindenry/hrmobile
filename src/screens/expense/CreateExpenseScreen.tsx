import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TextInput, TouchableOpacity, Image, Platform, Alert, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { expenseApi } from '../../api/expense.api';
import { useLanguage } from '../../utils/i18n';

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
                    if (ocrResult.success) {
                        if (ocrResult.amount > 0) {
                            setAmount(ocrResult.amount.toString());
                            Alert.alert("OCR Success", `Detected amount: ${ocrResult.amount.toLocaleString()} THB`);
                        } else {
                            Alert.alert("OCR Info", "Could not detect amount automatically.");
                        }
                    }
                } catch (err) {
                    console.error("OCR Failed:", err);
                    Alert.alert("OCR Failed", "Could not process receipt image.");
                } finally {
                    setIsScanning(false);
                }
            }
        } catch (error) {
            console.error(error);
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
        if (!amount || !description) {
            Alert.alert(t('expense.missingFields'), t('expense.validationError'));
            return;
        }

        setIsSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('amount', amount);
            formData.append('category', category);
            formData.append('description', description);
            formData.append('date', new Date().toISOString());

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
            navigation.navigate('Expense');
        } catch (error) {
            console.error(error);
            Alert.alert(t('alertError'), t('expense.submitError'));
        } finally {
            setIsSubmitting(false);
        }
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
});
