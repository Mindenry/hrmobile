import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Platform
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { CustomAlert } from '../../components/common/CustomAlert';
import { theme } from '../../utils/theme';
import { useAppDispatch } from '../../hooks/redux';
import { submitLeaveRequest } from '../../store/slices/leaveSlice';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { useLanguage } from '../../utils/i18n';
import { formatDateByLocale } from '../../utils/date';

const leaveTypeOptions = [
  { value: 'Sick Leave', labelKey: 'sickLeave' },
  { value: 'Annual Leave', labelKey: 'holidayLeave' },
  { value: 'Personal Leave', labelKey: 'personalLeave' },
  { value: 'Maternity Leave', labelKey: 'maternityLeave' },
];

export const LeaveRequestScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const { t, locale } = useLanguage();

  const initialLeaveType = route.params?.leaveType || 'Other';
  const isOtherLeave = initialLeaveType === 'Other';

  const [leaveType, setLeaveType] = useState(isOtherLeave ? '' : initialLeaveType);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [reason, setReason] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    type: 'success' | 'error';
    message: string;
  }>({ type: 'success', message: '' });

  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    return dayjs(endDate).diff(dayjs(startDate), 'day') + 1;
  };

  const leaveTypeLabel = (value: string) => {
    const option = leaveTypeOptions.find((item) => item.value === value);
    return option ? t(option.labelKey) : value;
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setAlertConfig({ type: 'error', message: t('photoPermission') });
      setShowAlert(true);
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImages([...images, result.assets[0].uri]);
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!leaveType) {
      setAlertConfig({ type: 'error', message: t('selectLeaveType') });
      setShowAlert(true);
      return;
    }
    if (!startDate || !endDate) {
      setAlertConfig({ type: 'error', message: t('selectDates') });
      setShowAlert(true);
      return;
    }
    if (!reason.trim()) {
      setAlertConfig({ type: 'error', message: t('enterReason') });
      setShowAlert(true);
      return;
    }

    setLoading(true);
    try {
      await dispatch(submitLeaveRequest({
        type: leaveType,
        startDate: dayjs(startDate).format('YYYY-MM-DD'),
        endDate: dayjs(endDate).format('YYYY-MM-DD'),
        reason: reason.trim(),
      }) as any).unwrap();

      setAlertConfig({ type: 'success', message: t('leaveSubmitted') });
      setShowAlert(true);
    } catch (error) {
      setAlertConfig({ type: 'error', message: t('leaveSubmitFailed') });
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAlertClose = () => {
    setShowAlert(false);
    if (alertConfig.type === 'success') {
      navigation.goBack();
    }
  };

  const getQuotaInfo = () => {
    return null;
  };

  return (
    <View style={styles.container}>
      {/* Dark Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text variant="labelLarge" style={styles.headerTitle}>
          {isOtherLeave ? t('otherLeave') : leaveTypeLabel(leaveType)}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Form Card */}
        <View style={styles.formCard}>
          {/* Leave Type Dropdown (for Other Leave) */}
          {isOtherLeave && (
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowTypePicker(!showTypePicker)}
            >
              <Text
                variant="bodyMedium"
                color={leaveType ? theme.colors.secondary : theme.colors.custom.neutral[500]}
              >
                {leaveType ? leaveTypeLabel(leaveType) : t('chooseLeaveType')}
              </Text>
              <Ionicons name="chevron-down" size={20} color={theme.colors.custom.neutral[500]} />
            </TouchableOpacity>
          )}

          {showTypePicker && (
            <View style={styles.pickerOptions}>
              {leaveTypeOptions.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={styles.pickerOption}
                  onPress={() => {
                    setLeaveType(type.value);
                    setShowTypePicker(false);
                  }}
                >
                  <Text variant="bodyMedium">{t(type.labelKey)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Date Pickers */}
          <View style={styles.dateFields}>
            <View style={styles.dateField}>
              <Text variant="labelMedium" style={styles.fieldLabel}>{t('startDate')}</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setShowStartPicker(true)}
              >
                <Text
                  variant="bodyMedium"
                  color={startDate ? theme.colors.secondary : theme.colors.custom.neutral[500]}
                >
                  {startDate ? formatDateByLocale(locale, dayjs(startDate)) : t('chooseDate')}
                </Text>
                <Ionicons name="calendar-outline" size={20} color={theme.colors.custom.neutral[500]} />
              </TouchableOpacity>
            </View>

            <View style={styles.dateField}>
              <Text variant="labelMedium" style={styles.fieldLabel}>{t('endDate')}</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setShowEndPicker(true)}
              >
                <Text
                  variant="bodyMedium"
                  color={endDate ? theme.colors.secondary : theme.colors.custom.neutral[500]}
                >
                  {endDate ? formatDateByLocale(locale, dayjs(endDate)) : t('chooseDate')}
                </Text>
                <Ionicons name="calendar-outline" size={20} color={theme.colors.custom.neutral[500]} />
              </TouchableOpacity>
            </View>
          </View>

          <Text variant="bodyMedium" color={theme.colors.custom.neutral[600]} style={styles.daySummary}>
            {t('totalDays')}: {calculateDays() || 0} {t('days')}
          </Text>

          {showStartPicker && (
            <DateTimePicker
              value={startDate || new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event: any, date: Date | undefined) => {
                setShowStartPicker(false);
                if (date) {
                  setStartDate(date);
                  if (endDate && dayjs(endDate).isBefore(dayjs(date), 'day')) {
                    setEndDate(null);
                  }
                }
              }}
            />
          )}

          {showEndPicker && (
            <DateTimePicker
              value={endDate || startDate || new Date()}
              mode="date"
              minimumDate={startDate || undefined}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event: any, date: Date | undefined) => {
                setShowEndPicker(false);
                if (date) setEndDate(date);
              }}
            />
          )}

          {/* Reason Text Area */}
          <TextInput
            style={styles.reasonInput}
            placeholder={t('leaveReasonPlaceholder')}
            placeholderTextColor={theme.colors.custom.neutral[500]}
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />

          {/* Add Picture */}
          <Text variant="labelMedium" style={styles.addPictureLabel}>{t('addPicture')}</Text>
          <View style={styles.imagesRow}>
            {images.map((uri, index) => (
              <View key={index} style={styles.imageContainer}>
                <Image source={{ uri }} style={styles.image} />
                <TouchableOpacity
                  style={styles.removeImage}
                  onPress={() => removeImage(index)}
                >
                  <Ionicons name="close-circle" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ))}
            {images.length < 5 && (
              <TouchableOpacity style={styles.addImageButton} onPress={pickImage}>
                <Ionicons name="add" size={28} color={theme.colors.custom.neutral[500]} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <View style={[styles.bottomButtons, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text variant="labelLarge" color="white">
            {loading ? t('submitting') : t('submitRequest')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text variant="labelLarge" color={theme.colors.secondary}>{t('cancel')}</Text>
        </TouchableOpacity>
      </View>

      {/* Custom Alert */}
      <CustomAlert
        visible={showAlert}
        type={alertConfig.type}
        message={alertConfig.message}
        onClose={handleAlertClose}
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 200,
  },
  quotaCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  quotaText: {
    fontWeight: 'bold',
    color: theme.colors.secondary,
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
  },
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
  },
  pickerOptions: {
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    marginBottom: 16,
    backgroundColor: 'white',
  },
  pickerOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  dateFields: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  dateField: {
    flex: 1,
  },
  fieldLabel: {
    color: theme.colors.secondary,
    marginBottom: 6,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  dateInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    padding: 14,
  },
  daySummary: {
    marginBottom: 16,
  },
  daysBox: {
    width: 70,
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  reasonInput: {
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    padding: 14,
    minHeight: 120,
    fontSize: 16,
    color: theme.colors.secondary,
    marginBottom: 16,
  },
  addPictureLabel: {
    color: theme.colors.secondary,
    marginBottom: 12,
  },
  imagesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removeImage: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: 'white',
    borderRadius: 10,
  },
  addImageButton: {
    width: 80,
    height: 80,
    borderWidth: 2,
    borderColor: theme.colors.custom.neutral[200],
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    padding: 16,
    gap: 12,
  },
  submitButton: {
    backgroundColor: theme.colors.secondary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: theme.colors.secondary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
});
