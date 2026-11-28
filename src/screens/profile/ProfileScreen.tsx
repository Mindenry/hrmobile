import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image, Modal, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { logout, setUser, fetchUser } from '../../store/slices/authSlice';
import { Ionicons } from '@expo/vector-icons';
import { CustomAlert } from '../../components/common/CustomAlert';
import { userApi } from '../../api/user.api';
import { useLanguage } from '../../utils/i18n';
import * as ImagePicker from 'expo-image-picker';
import { API_URL } from '../../config';


interface MenuItemType {
  icon: string;
  label: string;
  labelTH?: string;
  value?: string;
  onPress: () => void;
}

// Languages will be defined inside component to access t()

export const ProfileScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const { t, locale, changeLanguage } = useLanguage();
  
  const languages = [
    { code: 'en', name: t('english'), flag: '🇺🇸' },
    { code: 'th', name: t('thai'), flag: '🇹🇭' },
  ];

  // States for modals
  const [showPersonalInfo, setShowPersonalInfo] = useState(false);
  const [showSecurityPass, setShowSecurityPass] = useState(false);
  const [showLanguage, setShowLanguage] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ type: 'success' as 'success' | 'error', message: '' });
  const [uploading, setUploading] = useState(false);

  // ... (keep existing password states)
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ... (keep existing OTP states)
  const [forgotPasswordMode, setForgotPasswordMode] = useState<'none' | 'email' | 'sms'>('none');
  const [otpCode, setOtpCode] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);

  // ... (keep existing phone states)
  const [phoneNumber, setPhoneNumber] = useState('0812345678');
  const [isEditingPhone, setIsEditingPhone] = useState(false);

  // New Form Data State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    firstNameTh: '',
    lastNameTh: '',
    phone: ''
  });

  // Refresh user data when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      // Fetch latest user data from server
      if (user?.id) {
        dispatch(fetchUser());
      }
    }, [dispatch, user?.id])
  );

  React.useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        firstNameTh: user.firstNameTh || '',
        lastNameTh: user.lastNameTh || '',
        phone: user.phone || ''
      });

      // Auto-open if missing info (Onboarding Logic)
      if (!user.firstName || !user.lastName || !user.phone) {
        setShowPersonalInfo(true);
        setIsEditingPhone(true);
        // Optionally show an alert explaining why
        // Alert.alert('Welcome', 'Please complete your profile information.');
      }
    }
  }, [user]);

  const handleLogout = () => {
    dispatch(logout());
  };

  const handleImagePick = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', t('galleryPermissionRequired'));
        return;
      }

      // Pick image
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled && result.assets[0].uri) {
        setUploading(true);
        const imageUri = result.assets[0].uri;

        // Upload
        const uploadRes = await userApi.uploadAvatar(imageUri);

        if (uploadRes.success && uploadRes.url) {
          // Update profile with new image URL
          if (user?.id) {
            // Normalize URL - ensure it's a relative path for storage
            let imageUrl = uploadRes.url;
            
            // If URL is absolute, extract relative path
            if (imageUrl.startsWith('http')) {
              // Remove localhost or any host, keep only the path
              try {
                const urlObj = new URL(imageUrl);
                imageUrl = urlObj.pathname;
              } catch (e) {
                // If URL parsing fails, try to extract path manually
                const match = imageUrl.match(/\/uploads\/.*/);
                if (match) {
                  imageUrl = match[0];
                } else {
                  // Fallback: remove everything before /uploads
                  imageUrl = imageUrl.replace(/^https?:\/\/[^\/]+/, '');
                }
              }
            }
            
            // Ensure it starts with /
            if (!imageUrl.startsWith('/')) {
              imageUrl = '/' + imageUrl;
            }
            
            console.log('Normalized image URL for storage:', imageUrl);
            
            const updateRes = await userApi.updateProfile(parseInt(user.id), { profileImage: imageUrl });

            if (updateRes.success && updateRes.user) {
              // Refresh user data to get updated profile image
              dispatch(fetchUser());
              setAlertConfig({ type: 'success', message: t('uploadSuccess') || 'อัปโหลดรูปภาพสำเร็จ' });
              setShowAlert(true);
            } else {
              setAlertConfig({ type: 'error', message: updateRes.message || t('uploadFailed') || 'อัปโหลดรูปภาพไม่สำเร็จ' });
              setShowAlert(true);
            }
          }
        } else {
          setAlertConfig({ type: 'error', message: uploadRes.message || t('uploadFailed') || 'อัปโหลดรูปภาพไม่สำเร็จ' });
          setShowAlert(true);
        }
      }
    } catch (error) {
      console.log('Pick image error', error);
      setAlertConfig({ type: 'error', message: t('error') });
      setShowAlert(true);
    } finally {
      setUploading(false);
    }
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setAlertConfig({ type: 'error', message: t('fillAllFields') });
      setShowAlert(true);
      return;
    }
    if (newPassword !== confirmPassword) {
      setAlertConfig({ type: 'error', message: 'รหัสผ่านใหม่ไม่ตรงกัน' });
      setShowAlert(true);
      return;
    }
    if (newPassword.length < 8) {
      setAlertConfig({ type: 'error', message: t('passwordCondition') });
      setShowAlert(true);
      return;
    }
    // Success
    setAlertConfig({ type: 'success', message: t('changePasswordSuccess') });
    setShowAlert(true);
    setShowSecurityPass(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setForgotPasswordMode('none');
    setOtpCode('');
    setOtpVerified(false);
  };

  const handleSendOTP = (method: 'email' | 'sms') => {
    setForgotPasswordMode(method);
    setOtpCountdown(60);
    const countdown = setInterval(() => {
      setOtpCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdown);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleVerifyOTP = () => {
    if (otpCode.length !== 6) {
      setAlertConfig({ type: 'error', message: 'กรุณากรอก OTP 6 หลัก' });
      setShowAlert(true);
      return;
    }
    // Mock verify - in real app would call API
    setOtpVerified(true);
    setAlertConfig({ type: 'success', message: 'ยืนยัน OTP สำเร็จ กรุณาตั้งรหัสผ่านใหม่' });
    setShowAlert(true);
  };

  const handleResetPasswordWithOTP = () => {
    if (newPassword.length < 8) {
      setAlertConfig({ type: 'error', message: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร' });
      setShowAlert(true);
      return;
    }
    if (newPassword !== confirmPassword) {
      setAlertConfig({ type: 'error', message: 'รหัสผ่านใหม่ไม่ตรงกัน' });
      setShowAlert(true);
      return;
    }
    // Success
    setAlertConfig({ type: 'success', message: 'รีเซ็ตรหัสผ่านสำเร็จ' });
    setShowAlert(true);
    setShowSecurityPass(false);
    setForgotPasswordMode('none');
    setOtpCode('');
    setOtpVerified(false);
    setNewPassword('');
    setConfirmPassword('');
  };

  const handlePhoneChange = (text: string) => {
    // Only allow numbers and limit to 10 digits
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 10);
    setPhoneNumber(cleaned);
  };

  const handleLanguageChange = (langCode: string) => {
    changeLanguage(langCode);
    setAlertConfig({ type: 'success', message: langCode === 'th' ? t('languageChangedToThai') : t('languageChangedToEnglish') });
    setShowAlert(true);
    setShowLanguage(false);
  };

  const menuItems: MenuItemType[] = [
    {
      icon: 'person-outline',
      label: t('personalInfo'),
      labelTH: 'ข้อมูลส่วนตัว', // Removing this as we use t() now
      onPress: () => setShowPersonalInfo(true),
    },
    {
      icon: 'document-text-outline',
      label: t('payslip'),
      labelTH: 'สลิปเงินเดือน',
      onPress: () => (navigation as any).navigate('Payslip'),
    },
    {
      icon: 'lock-closed-outline',
      label: t('security'),
      labelTH: 'เปลี่ยนรหัสผ่าน',
      onPress: () => setShowSecurityPass(true),
    },
    {
      icon: 'globe-outline',
      label: t('language'),
      labelTH: 'ภาษา',
      value: locale === 'th' ? t('thai') : t('english'),
      onPress: () => setShowLanguage(true),
    },
  ];

  return (
    <View style={styles.container}>
      {/* Dark Header with Avatar */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <View style={styles.headerContent}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              {user?.profileImage ? (
                <Image
                  key={user.profileImage} // Force re-render when image changes
                  source={{ 
                    uri: (() => {
                      // Build full URL for image
                      let imageUrl = user.profileImage;
                      
                      // If it's already a full URL, check for localhost and replace
                      if (imageUrl.startsWith('http')) {
                        // Replace localhost with actual server IP for mobile
                        if (imageUrl.includes('localhost') || imageUrl.includes('127.0.0.1')) {
                          const baseUrl = API_URL.replace('/api', '');
                          imageUrl = imageUrl.replace(/https?:\/\/localhost:\d+/, baseUrl);
                          imageUrl = imageUrl.replace(/https?:\/\/127\.0\.0\.1:\d+/, baseUrl);
                        }
                        return imageUrl;
                      }
                      
                      // If it's a relative path, build full URL
                      const baseUrl = API_URL.replace('/api', '');
                      const imagePath = imageUrl.startsWith('/') 
                        ? imageUrl 
                        : '/' + imageUrl;
                      const fullUrl = baseUrl + imagePath;
                      console.log('Loading profile image:', fullUrl);
                      return fullUrl;
                    })(),
                    cache: 'reload' // Force reload to show updated image
                  }}
                  style={{ width: 100, height: 100, borderRadius: 50 }}
                  onError={(error) => {
                    console.log('Image load error:', error.nativeEvent.error);
                    console.log('Failed URL:', user.profileImage);
                  }}
                  onLoad={() => {
                    console.log('Image loaded successfully:', user.profileImage);
                  }}
                />
              ) : (
                <Text variant="displaySmall" style={styles.avatarText}>
                  {user?.firstName?.charAt(0) || 'U'}
                </Text>
              )}
            </View>
            <TouchableOpacity style={styles.editAvatarBtn} onPress={handleImagePick} disabled={uploading}>
              {uploading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons name="camera" size={14} color="white" />
              )}
            </TouchableOpacity>
          </View>
          <Text variant="titleLarge" style={styles.userName}>
            {user?.firstName} {user?.lastName}
          </Text>
          <Text variant="bodyMedium" style={styles.userEmail}>
            {user?.email}
          </Text>
          <View style={styles.roleBadge}>
            <Text variant="labelSmall" style={styles.roleText}>
              {(() => {
                if (!user?.position) return '-';
                if (typeof user.position === 'string') return user.position;
                if (typeof user.position === 'object') {
                  return locale === 'th' && user.position.nameTh 
                    ? user.position.nameTh 
                    : user.position.name || '-';
                }
                return '-';
              })()}
            </Text>
          </View>
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Menu Card */}
        <View style={styles.menuCard}>
          <Text variant="labelMedium" style={styles.menuTitle}>{t('settings').toUpperCase()}</Text>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.menuItem,
                index === menuItems.length - 1 && styles.menuItemLast
              ]}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.menuIconContainer}>
                <Ionicons name={item.icon as any} size={22} color={theme.colors.primary} />
              </View>
              <View style={styles.menuTextContainer}>
                <Text variant="bodyLarge" style={styles.menuLabel}>{item.label}</Text>
              </View>
              <View style={styles.menuRight}>
                {item.value && (
                  <Text variant="bodyMedium" style={styles.menuValue}>{item.value}</Text>
                )}
                <Ionicons name="chevron-forward" size={20} color={theme.colors.custom.neutral[500]} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>
            TakoHR v1.0.0
          </Text>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={22} color="#EF4444" />
          <Text variant="bodyLarge" style={styles.logoutText}>{t('logout')}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Personal Info Modal */}
      <Modal visible={showPersonalInfo} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          {/* Dark Header */}
          <View style={[styles.modalHeader, { paddingTop: insets.top + 20 }]}>
            <TouchableOpacity 
              onPress={() => {
                setShowPersonalInfo(false);
                setIsEditingPhone(false);
              }}
              style={styles.modalCloseButton}
            >
              <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>
            <Text variant="labelLarge" style={styles.modalHeaderTitle}>{t('personalInfo')}</Text>
            <TouchableOpacity 
              onPress={async () => {
                if (isEditingPhone) {
                  // Save Action
                  try {
                    if (!user?.id) return;

                    const updateData = {
                      firstName: formData.firstName,
                      lastName: formData.lastName,
                      firstNameTh: formData.firstNameTh,
                      lastNameTh: formData.lastNameTh,
                      phone: formData.phone
                    };

                    const response = await userApi.updateProfile(parseInt(user.id), updateData);

                    if (response.success && response.user) {
                      dispatch(setUser(response.user));
                      setIsEditingPhone(false);
                      Alert.alert('Success', 'บันทึกข้อมูลเรียบร้อยแล้ว');
                    } else {
                      Alert.alert('Error', 'บันทึกข้อมูลไม่สำเร็จ');
                    }
                  } catch (err) {
                    Alert.alert('Error', 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
                  }
                } else {
                  setIsEditingPhone(true);
                }
              }}
              style={styles.modalActionButton}
            >
              <Text variant="labelLarge" style={styles.modalActionText}>
                {isEditingPhone ? t('save') : t('edit')}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} keyboardShouldPersistTaps="handled">
            <View style={styles.infoCard}>
              <View style={styles.infoAvatarSection}>
                <View style={styles.infoAvatar}>
                  {user?.profileImage ? (
                    <Image
                      key={user.profileImage} // Force re-render when image changes
                      source={{ 
                        uri: (() => {
                          let imageUrl = user.profileImage;
                          
                          // If it's already a full URL, check for localhost and replace
                          if (imageUrl.startsWith('http')) {
                            // Replace localhost with actual server IP for mobile
                            if (imageUrl.includes('localhost') || imageUrl.includes('127.0.0.1')) {
                              const baseUrl = API_URL.replace('/api', '');
                              imageUrl = imageUrl.replace(/https?:\/\/localhost:\d+/, baseUrl);
                              imageUrl = imageUrl.replace(/https?:\/\/127\.0\.0\.1:\d+/, baseUrl);
                            }
                            return imageUrl;
                          }
                          
                          // If it's a relative path, build full URL
                          const baseUrl = API_URL.replace('/api', '');
                          const imagePath = imageUrl.startsWith('/') 
                            ? imageUrl 
                            : '/' + imageUrl;
                          const fullUrl = baseUrl + imagePath;
                          console.log('Loading info avatar:', fullUrl);
                          return fullUrl;
                        })(),
                        cache: 'reload'
                      }}
                      style={{ width: 80, height: 80, borderRadius: 40 }}
                      onError={(error) => {
                        console.log('Info avatar load error:', error.nativeEvent.error);
                        console.log('Failed URL:', user.profileImage);
                      }}
                      onLoad={() => {
                        console.log('Info avatar loaded successfully');
                      }}
                    />
                  ) : (
                    <Text variant="displayMedium" style={styles.avatarText}>
                      {user?.firstName?.charAt(0) || 'U'}
                    </Text>
                  )}
                </View>
              </View>

              {!isEditingPhone ? (
                <>
                  <InfoRow label={t('email')} value={user?.email || '-'} />
                  <InfoRow label={t('englishName')} value={`${user?.firstName || '-'} ${user?.lastName || '-'}`} />
                  <InfoRow label={t('thaiName')} value={`${user?.firstNameTh || '-'} ${user?.lastNameTh || '-'}`} />
                  <InfoRow label={t('phoneNumber')} value={user?.phone || '-'} />
                </>
              ) : (
                <View style={{ gap: 16 }}>
                  <Text variant="labelMedium" color={theme.colors.custom.neutral[500]}>{t('email')}</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: '#f0f0f0', color: '#888' }]}
                    value={user?.email}
                    editable={false}
                  />

                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Text variant="labelMedium" color={theme.colors.custom.neutral[500]} style={{ marginBottom: 4 }}>{t('firstName')} *</Text>
                      <TextInput
                        style={styles.input}
                        value={formData.firstName}
                        onChangeText={(t) => setFormData({ ...formData, firstName: t })}
                        placeholder={t('firstNamePlaceholder')}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text variant="labelMedium" color={theme.colors.custom.neutral[500]} style={{ marginBottom: 4 }}>{t('lastName')} *</Text>
                      <TextInput
                        style={styles.input}
                        value={formData.lastName}
                        onChangeText={(t) => setFormData({ ...formData, lastName: t })}
                        placeholder={t('lastNamePlaceholder')}
                      />
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Text variant="labelMedium" color={theme.colors.custom.neutral[500]} style={{ marginBottom: 4 }}>{t('firstNameThai')}</Text>
                      <TextInput
                        style={styles.input}
                        value={formData.firstNameTh}
                        onChangeText={(t) => setFormData({ ...formData, firstNameTh: t })}
                        placeholder={t('firstNameThaiPlaceholder')}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text variant="labelMedium" color={theme.colors.custom.neutral[500]} style={{ marginBottom: 4 }}>{t('lastNameThai')}</Text>
                      <TextInput
                        style={styles.input}
                        value={formData.lastNameTh}
                        onChangeText={(t) => setFormData({ ...formData, lastNameTh: t })}
                        placeholder={t('lastNameThaiPlaceholder')}
                      />
                    </View>
                  </View>

                  <View>
                    <Text variant="labelMedium" color={theme.colors.custom.neutral[500]} style={{ marginBottom: 4 }}>{t('phoneNumber')}</Text>
                    <TextInput
                      style={styles.input}
                      value={formData.phone}
                      onChangeText={(t) => setFormData({ ...formData, phone: t })}
                      placeholder="08X-XXX-XXXX"
                      keyboardType="phone-pad"
                      maxLength={10}
                    />
                  </View>
                </View>
              )}

              <View style={{ height: 1, backgroundColor: '#eee', marginVertical: 16 }} />

              <InfoRow label="รหัสพนักงาน" value={user?.employeeId || '-'} />
              {/* Note: I am assuming user object has employeeId from backend response, added to auth check if needed */}
              <InfoRow 
                label="แผนก" 
                value={(() => {
                  if (!user?.department) return '-';
                  if (typeof user.department === 'string') return user.department;
                  if (typeof user.department === 'object') {
                    return locale === 'th' && user.department.nameTh 
                      ? user.department.nameTh 
                      : user.department.name || '-';
                  }
                  return '-';
                })()} 
              />
              <InfoRow 
                label="ตำแหน่ง" 
                value={(() => {
                  if (!user?.position) return '-';
                  if (typeof user.position === 'string') return user.position;
                  if (typeof user.position === 'object') {
                    return locale === 'th' && user.position.nameTh 
                      ? user.position.nameTh 
                      : user.position.name || '-';
                  }
                  return '-';
                })()} 
              />
              <InfoRow label="วันที่เริ่มงาน" value={user?.startDate ? new Date(user.startDate).toLocaleDateString() : '-'} />
            </View>
          </ScrollView>
        </View>
      </Modal >

      {/* Security Pass Modal */}
      <Modal visible={showSecurityPass} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          {/* Dark Header */}
          <View style={[styles.modalHeader, { paddingTop: insets.top + 20 }]}>
            <TouchableOpacity 
              onPress={() => {
                setShowSecurityPass(false);
                setForgotPasswordMode('none');
                setOtpCode('');
                setOtpVerified(false);
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
              }}
              style={styles.modalCloseButton}
            >
              <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>
            <Text variant="labelLarge" style={styles.modalHeaderTitle}>
              {forgotPasswordMode !== 'none' ? t('resetPassword') : t('changePassword')}
            </Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView style={styles.modalContent} keyboardShouldPersistTaps="handled">
            <View style={styles.securityCard}>
              <View style={styles.securityIconContainer}>
                <Ionicons
                  name={forgotPasswordMode !== 'none' ? "key-outline" : "shield-checkmark"}
                  size={48}
                  color={theme.colors.primary}
                />
              </View>

              {/* Normal Change Password Mode */}
              {forgotPasswordMode === 'none' && (
                <>
                  <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={styles.securityHint}>
                    {t('passwordCondition')}
                  </Text>

                  {/* Current Password */}
                  <View style={styles.inputGroup}>
                    <Text variant="labelMedium" style={styles.inputLabel}>{t('currentPassword')}</Text>
                    <View style={styles.passwordInput}>
                      <TextInput
                        style={styles.input}
                        placeholder={t('enterCurrentPassword')}
                        placeholderTextColor={theme.colors.custom.neutral[500]}
                        secureTextEntry={!showCurrentPassword}
                        value={currentPassword}
                        onChangeText={setCurrentPassword}
                      />
                      <TouchableOpacity onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                        <Ionicons
                          name={showCurrentPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={22}
                          color={theme.colors.custom.neutral[500]}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* New Password */}
                  <View style={styles.inputGroup}>
                    <Text variant="labelMedium" style={styles.inputLabel}>รหัสผ่านใหม่</Text>
                    <View style={styles.passwordInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="กรอกรหัสผ่านใหม่"
                        placeholderTextColor={theme.colors.custom.neutral[500]}
                        secureTextEntry={!showNewPassword}
                        value={newPassword}
                        onChangeText={setNewPassword}
                      />
                      <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                        <Ionicons
                          name={showNewPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={22}
                          color={theme.colors.custom.neutral[500]}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Confirm Password */}
                  <View style={styles.inputGroup}>
                    <Text variant="labelMedium" style={styles.inputLabel}>{t('confirmPassword')}</Text>
                    <View style={styles.passwordInput}>
                      <TextInput
                        style={styles.input}
                        placeholder={t('enterConfirmPassword')}
                        placeholderTextColor={theme.colors.custom.neutral[500]}
                        secureTextEntry={!showConfirmPassword}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                      />
                      <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                        <Ionicons
                          name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={22}
                          color={theme.colors.custom.neutral[500]}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity style={styles.saveButton} onPress={handleChangePassword}>
                    <Text variant="labelLarge" style={styles.saveButtonText}>{t('saveNewPassword')}</Text>
                  </TouchableOpacity>

                  {/* Forgot Password Section */}
                  <View style={styles.forgotSection}>
                    <View style={styles.forgotDivider}>
                      <View style={styles.dividerLine} />
                      <Text variant="labelSmall" color={theme.colors.custom.neutral[500]} style={styles.forgotDividerText}>
                        {t('forgotPassword')}
                      </Text>
                      <View style={styles.dividerLine} />
                    </View>

                    <Text variant="bodySmall" color={theme.colors.custom.neutral[500]} style={styles.forgotHint}>
                      {t('selectOTP')}
                    </Text>

                    {/* Email Option */}
                    <TouchableOpacity
                      style={styles.forgotOption}
                      onPress={() => handleSendOTP('email')}
                    >
                      <View style={styles.forgotIconContainer}>
                        <Ionicons name="mail-outline" size={22} color={theme.colors.primary} />
                      </View>
                      <View style={styles.forgotTextContainer}>
                        <Text variant="labelMedium" style={styles.forgotLabel}>{t('sendOTPEmail')}</Text>
                        <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                          {user?.email ? `${user.email.substring(0, 3)}***@${user.email.split('@')[1]}` : 'jo***@example.com'}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color={theme.colors.custom.neutral[500]} />
                    </TouchableOpacity>

                    {/* Phone Option */}
                    <TouchableOpacity
                      style={styles.forgotOption}
                      onPress={() => handleSendOTP('sms')}
                    >
                      <View style={styles.forgotIconContainer}>
                        <Ionicons name="phone-portrait-outline" size={22} color={theme.colors.primary} />
                      </View>
                      <View style={styles.forgotTextContainer}>
                        <Text variant="labelMedium" style={styles.forgotLabel}>{t('sendOTPSMS')}</Text>
                        <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                          {phoneNumber.replace(/(\d{3})(\d{3})(\d{4})/, '$1-***-$3')}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color={theme.colors.custom.neutral[500]} />
                    </TouchableOpacity>
                  </View>
                </>
              )}

              {/* OTP Entry Mode */}
              {forgotPasswordMode !== 'none' && !otpVerified && (
                <>
                  <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={styles.securityHint}>
                    {t('enterOTP')} {'\n'}
                    {forgotPasswordMode === 'email'
                      ? (user?.email ? `${user.email.substring(0, 3)}***@${user.email.split('@')[1]}` : 'jo***@example.com')
                      : phoneNumber.replace(/(\d{3})(\d{3})(\d{4})/, '$1-***-$3')
                    }
                  </Text>

                  {/* OTP Input */}
                  <View style={styles.inputGroup}>
                    <Text variant="labelMedium" style={styles.inputLabel}>รหัส OTP</Text>
                    <View style={styles.passwordInput}>
                      <TextInput
                        style={[styles.input, { letterSpacing: 8, fontSize: 20, textAlign: 'center' }]}
                        placeholder="000000"
                        placeholderTextColor={theme.colors.custom.neutral[500]}
                        value={otpCode}
                        onChangeText={(text) => setOtpCode(text.replace(/[^0-9]/g, '').slice(0, 6))}
                        keyboardType="number-pad"
                        maxLength={6}
                        autoFocus
                      />
                    </View>
                  </View>

                  {/* Countdown */}
                  <View style={styles.otpCountdownContainer}>
                    {otpCountdown > 0 ? (
                      <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                        {t('resendOTPIn')} {otpCountdown}
                      </Text>
                    ) : (
                      <TouchableOpacity onPress={() => handleSendOTP(forgotPasswordMode)}>
                        <Text variant="bodySmall" color={theme.colors.primary} style={{ fontWeight: '600' }}>
                          {t('resendOTP')}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <TouchableOpacity style={styles.saveButton} onPress={handleVerifyOTP}>
                    <Text variant="labelLarge" style={styles.saveButtonText}>{t('verifyOTP')}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => {
                      setForgotPasswordMode('none');
                      setOtpCode('');
                    }}
                  >
                    <Ionicons name="arrow-back" size={18} color={theme.colors.custom.neutral[500]} />
                    <Text variant="labelMedium" color={theme.colors.custom.neutral[500]} style={{ marginLeft: 6 }}>
                      {t('back')}
                    </Text>
                  </TouchableOpacity>
                </>
              )}

              {/* New Password after OTP Verified */}
              {forgotPasswordMode !== 'none' && otpVerified && (
                <>
                  <View style={styles.otpSuccessBadge}>
                    <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
                    <Text variant="labelMedium" style={{ color: '#22C55E', marginLeft: 6 }}>
                      {t('otpVerified')}
                    </Text>
                  </View>

                  <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={styles.securityHint}>
                    {t('setupNewPassword')}
                  </Text>

                  {/* New Password */}
                  <View style={styles.inputGroup}>
                    <Text variant="labelMedium" style={styles.inputLabel}>รหัสผ่านใหม่</Text>
                    <View style={styles.passwordInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="กรอกรหัสผ่านใหม่"
                        placeholderTextColor={theme.colors.custom.neutral[500]}
                        secureTextEntry={!showNewPassword}
                        value={newPassword}
                        onChangeText={setNewPassword}
                      />
                      <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                        <Ionicons
                          name={showNewPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={22}
                          color={theme.colors.custom.neutral[500]}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Confirm Password */}
                  <View style={styles.inputGroup}>
                    <Text variant="labelMedium" style={styles.inputLabel}>{t('confirmPassword')}</Text>
                    <View style={styles.passwordInput}>
                      <TextInput
                        style={styles.input}
                        placeholder={t('enterConfirmPassword')}
                        placeholderTextColor={theme.colors.custom.neutral[500]}
                        secureTextEntry={!showConfirmPassword}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                      />
                      <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                        <Ionicons
                          name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={22}
                          color={theme.colors.custom.neutral[500]}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity style={styles.saveButton} onPress={handleResetPasswordWithOTP}>
                    <Text variant="labelLarge" style={styles.saveButtonText}>{t('saveNewPassword')}</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal >

      {/* Language Modal */}
      <Modal visible={showLanguage} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          {/* Dark Header */}
          <View style={[styles.modalHeader, { paddingTop: insets.top + 20 }]}>
            <TouchableOpacity onPress={() => setShowLanguage(false)} style={styles.modalCloseButton}>
              <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>
            <Text variant="labelLarge" style={styles.modalHeaderTitle}>{t('selectLanguage')}</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Content */}
          <View style={styles.modalContent}>
            <View style={styles.languageCard}>
              {languages.map((lang, index) => (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.languageItem,
                    index < languages.length - 1 && styles.languageItemBorder,
                    locale === lang.code && styles.languageItemActive
                  ]}
                  onPress={() => handleLanguageChange(lang.code)}
                  activeOpacity={0.7}
                >
                  <View style={styles.languageLeft}>
                    <Text style={styles.languageFlag}>{lang.flag}</Text>
                    <View style={styles.languageTextContainer}>
                      <Text variant="bodyLarge" style={styles.languageCode}>
                        {lang.code === 'en' ? 'US' : 'TH'}
                      </Text>
                      <Text variant="bodyMedium" style={styles.languageName}>
                        {lang.name}
                      </Text>
                    </View>
                  </View>
                  {locale === lang.code && (
                    <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Alert */}
      < CustomAlert
        visible={showAlert}
        type={alertConfig.type}
        message={alertConfig.message}
        onClose={() => setShowAlert(false)}
      />
    </View >
  );
};

// Info Row Component
const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.infoRow}>
    <Text variant="labelMedium" color={theme.colors.custom.neutral[500]}>{label}</Text>
    <Text variant="bodyMedium" style={styles.infoValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.custom.canvas,
  },
  header: {
    backgroundColor: theme.colors.secondary,
    paddingBottom: 30,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarText: {
    color: 'white',
    fontWeight: 'bold',
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.secondary,
  },
  userName: {
    color: 'white',
    fontWeight: '600',
    marginBottom: 4,
  },
  userEmail: {
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 12,
  },
  roleBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleText: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
    marginTop: -20,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  menuCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  menuTitle: {
    color: theme.colors.custom.neutral[500],
    marginBottom: 12,
    marginLeft: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: theme.colors.custom.primary.light + '30',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuLabel: {
    color: theme.colors.secondary,
    fontWeight: '500',
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuValue: {
    color: theme.colors.primary,
    marginRight: 8,
    fontWeight: '500',
  },
  appInfo: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  logoutText: {
    color: '#EF4444',
    marginLeft: 8,
    fontWeight: '500',
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.custom.canvas,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 20,
    backgroundColor: theme.colors.secondary,
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalHeaderTitle: {
    color: 'white',
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  modalActionButton: {
    width: 60,
    alignItems: 'flex-end',
  },
  modalActionText: {
    color: 'white',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },

  // Info Card Styles
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
  },
  infoAvatarSection: {
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  infoAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  infoValue: {
    color: theme.colors.secondary,
    fontWeight: '500',
  },

  // Security Card Styles
  securityCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
  },
  securityIconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  securityHint: {
    textAlign: 'center',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    color: theme.colors.secondary,
    marginBottom: 8,
  },
  passwordInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.secondary,
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
  },

  // Language Card Styles
  languageCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'white',
  },
  languageItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  languageItemActive: {
    backgroundColor: theme.colors.custom.primary.lighter + '40',
  },
  languageLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  languageFlag: {
    fontSize: 32,
    marginRight: 16,
  },
  languageTextContainer: {
    flex: 1,
  },
  languageCode: {
    color: theme.colors.secondary,
    fontWeight: '600',
    marginBottom: 2,
  },
  languageName: {
    color: theme.colors.custom.neutral[600],
    fontWeight: '400',
  },

  // Forgot Password Styles
  forgotSection: {
    marginTop: 24,
    paddingTop: 8,
  },
  forgotDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.custom.neutral[200],
  },
  forgotDividerText: {
    marginHorizontal: 12,
  },
  forgotHint: {
    textAlign: 'center',
    marginBottom: 16,
  },
  forgotOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
  },
  forgotIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.colors.custom.primary.light + '30',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  forgotTextContainer: {
    flex: 1,
  },
  forgotLabel: {
    color: theme.colors.secondary,
    fontWeight: '500',
    marginBottom: 2,
  },

  // Editable Phone Styles
  infoRowEditable: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  phoneEditContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  phoneInput: {
    fontSize: 14,
    color: theme.colors.secondary,
    fontWeight: '500',
    minWidth: 120,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.primary,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  editPhoneBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: theme.colors.custom.neutral[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },

  // OTP Styles
  otpCountdownContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 12,
  },
  otpSuccessBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DCFCE7',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginBottom: 16,
  },
});
