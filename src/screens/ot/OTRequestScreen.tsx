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
import { useNavigation } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { CustomAlert } from '../../components/common/CustomAlert';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { otApi } from '../../api/ot.api';
import { haptics } from '../../utils/haptics';

import { useLanguage } from '../../utils/i18n';

export const OTRequestScreen = () => {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const otTypeOptions = [
    { value: 'Weekday', label: t('otWeekday') },
    { value: 'Weekend', label: t('otWeekend') },
    { value: 'Holiday', label: t('otHoliday') },
  ];

  const [otType, setOtType] = useState('');
  const [otTypeTh, setOtTypeTh] = useState('');
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [date, setDate] = useState<Date | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [reason, setReason] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    type: 'success' | 'error';
    message: string;
  }>({ type: 'success', message: '' });

  const calculateHours = () => {
    if (!startTime || !endTime) return 0;
    const diffMs = endTime.getTime() - startTime.getTime();
    const hours = diffMs / (1000 * 60 * 60);
    return Math.max(0, hours).toFixed(1);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setAlertConfig({ type: 'error', message: t('alertPermission') });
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
    if (!otType) {
      setAlertConfig({ type: 'error', message: t('alertSelectType') });
      setShowAlert(true);
      return;
    }
    if (!date) {
      setAlertConfig({ type: 'error', message: t('alertSelectDate') });
      setShowAlert(true);
      return;
    }
    if (!startTime || !endTime) {
      setAlertConfig({ type: 'error', message: t('alertSelectTime') });
      setShowAlert(true);
      return;
    }
    if (!reason.trim()) {
      setAlertConfig({ type: 'error', message: t('alertReason') });
      setShowAlert(true);
      return;
    }

    setLoading(true);

    try {
      await otApi.submitOTRequest({
        date: dayjs(date).format('YYYY-MM-DD'),
        startTime: dayjs(startTime).format('HH:mm'),
        endTime: dayjs(endTime).format('HH:mm'),
        hours: parseFloat(calculateHours() as string) || 0,
        type: otType as any,
        typeTh: otTypeTh,
        reason: reason.trim(),
      });

      setAlertConfig({ type: 'success', message: t('otRequestSuccess') });
      haptics.success();
      setShowAlert(true);
    } catch (error) {
      setAlertConfig({ type: 'error', message: t('error') });
      haptics.error();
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

  return (
    <View style={styles.container}>
      {/* Dark Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text variant="labelLarge" style={styles.headerTitle}>{t('requestOT')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* OT Type Dropdown */}
        <TouchableOpacity
          style={styles.dropdown}
          onPress={() => setShowTypePicker(!showTypePicker)}
        >
          <Text
            variant="bodyMedium"
            color={otTypeTh ? theme.colors.secondary : theme.colors.custom.neutral[500]}
          >
            {otTypeTh || t('selectOTType')}
          </Text>
          <Ionicons name="chevron-down" size={20} color={theme.colors.custom.neutral[500]} />
        </TouchableOpacity>

        {showTypePicker && (
          <View style={styles.pickerOptions}>
            {otTypeOptions.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={styles.pickerOption}
                onPress={() => {
                  setOtType(type.value);
                  setOtTypeTh(type.label);
                  setShowTypePicker(false);
                }}
              >
                <Text variant="bodyMedium">{type.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Form Card */}
        <View style={styles.formCard}>
          {/* Date Picker */}
          <TouchableOpacity
            style={styles.inputRow}
            onPress={() => setShowDatePicker(true)}
          >
            <Text
              variant="bodyMedium"
              color={date ? theme.colors.secondary : theme.colors.custom.neutral[500]}
            >
              {date ? dayjs(date).format('YYYY-MM-DD') : t('selectDate')}
            </Text>
            <Ionicons name="calendar-outline" size={20} color={theme.colors.custom.neutral[500]} />
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={date || new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event: any, selectedDate: Date | undefined) => {
                setShowDatePicker(false);
                if (selectedDate) setDate(selectedDate);
              }}
            />
          )}

          {/* Time Pickers Row */}
          <View style={styles.timeRow}>
            <TouchableOpacity
              style={styles.timeInput}
              onPress={() => setShowStartTimePicker(true)}
            >
              <Text
                variant="bodySmall"
                color={startTime ? theme.colors.secondary : theme.colors.custom.neutral[500]}
              >
                {startTime ? dayjs(startTime).format('HH:mm') : t('startTime')}
              </Text>
              <Ionicons name="time-outline" size={18} color={theme.colors.custom.neutral[500]} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.timeInput}
              onPress={() => setShowEndTimePicker(true)}
            >
              <Text
                variant="bodySmall"
                color={endTime ? theme.colors.secondary : theme.colors.custom.neutral[500]}
              >
                {endTime ? dayjs(endTime).format('HH:mm') : t('endTime')}
              </Text>
              <Ionicons name="time-outline" size={18} color={theme.colors.custom.neutral[500]} />
            </TouchableOpacity>

            <View style={styles.hoursBox}>
              <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                {calculateHours() || t('hrs')}
              </Text>
            </View>
          </View>

          {showStartTimePicker && (
            <DateTimePicker
              value={startTime || new Date()}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event: any, selectedTime: Date | undefined) => {
                setShowStartTimePicker(false);
                if (selectedTime) setStartTime(selectedTime);
              }}
            />
          )}

          {showEndTimePicker && (
            <DateTimePicker
              value={endTime || new Date()}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event: any, selectedTime: Date | undefined) => {
                setShowEndTimePicker(false);
                if (selectedTime) setEndTime(selectedTime);
              }}
            />
          )}

          {/* Reason Text Area */}
          <TextInput
            style={styles.reasonInput}
            placeholder={t('reason')}
            placeholderTextColor={theme.colors.custom.neutral[500]}
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />

          {/* Add Picture */}
          <Text variant="labelMedium" style={styles.addPictureLabel}>{t('attachImage')}</Text>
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
            {loading ? t('loading') : t('submit')}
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
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
  },
  pickerOptions: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    marginBottom: 16,
    marginTop: -8,
  },
  pickerOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
  },
  timeRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  timeInput: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    padding: 12,
  },
  hoursBox: {
    width: 60,
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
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
