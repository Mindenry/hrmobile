import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image, Modal, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { logout } from '../../store/slices/authSlice';
import { Ionicons } from '@expo/vector-icons';
import { CustomAlert } from '../../components/common/CustomAlert';

type MenuItemType = {
  icon: string;
  label: string;
  labelTH: string;
  value?: string;
  onPress: () => void;
};

const languages = [
  { code: 'th', name: 'ไทย', flag: '🇹🇭' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
];

export const ProfileScreen = () => {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  
  // States for modals
  const [showPersonalInfo, setShowPersonalInfo] = useState(false);
  const [showSecurityPass, setShowSecurityPass] = useState(false);
  const [showLanguage, setShowLanguage] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('th');
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ type: 'success' as 'success' | 'error', message: '' });

  // Security password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // OTP forgot password states
  const [forgotPasswordMode, setForgotPasswordMode] = useState<'none' | 'email' | 'sms'>('none');
  const [otpCode, setOtpCode] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);

  // Personal Info editable state
  const [phoneNumber, setPhoneNumber] = useState('0812345678');
  const [isEditingPhone, setIsEditingPhone] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setAlertConfig({ type: 'error', message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
      setShowAlert(true);
      return;
    }
    if (newPassword !== confirmPassword) {
      setAlertConfig({ type: 'error', message: 'รหัสผ่านใหม่ไม่ตรงกัน' });
      setShowAlert(true);
      return;
    }
    if (newPassword.length < 8) {
      setAlertConfig({ type: 'error', message: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร' });
      setShowAlert(true);
      return;
    }
    // Success
    setAlertConfig({ type: 'success', message: 'เปลี่ยนรหัสผ่านสำเร็จ' });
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
    setSelectedLanguage(langCode);
    setAlertConfig({ type: 'success', message: langCode === 'th' ? 'เปลี่ยนภาษาเป็นภาษาไทยแล้ว' : 'Language changed to English' });
    setShowAlert(true);
    setShowLanguage(false);
  };

  const menuItems: MenuItemType[] = [
    {
      icon: 'person-outline',
      label: 'Personal Information',
      labelTH: 'ข้อมูลส่วนตัว',
      onPress: () => setShowPersonalInfo(true),
    },
    {
      icon: 'lock-closed-outline',
      label: 'Security Pass',
      labelTH: 'เปลี่ยนรหัสผ่าน',
      onPress: () => setShowSecurityPass(true),
    },
    {
      icon: 'globe-outline',
      label: 'Language',
      labelTH: 'ภาษา',
      value: selectedLanguage === 'th' ? 'ไทย' : 'English',
      onPress: () => setShowLanguage(true),
    },
  ];

  return (
    <View style={styles.container}>
      {/* Dark Header with Avatar */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerContent}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text variant="displaySmall" style={styles.avatarText}>
                {user?.firstName?.charAt(0) || 'U'}
              </Text>
            </View>
            <TouchableOpacity style={styles.editAvatarBtn}>
              <Ionicons name="camera" size={14} color="white" />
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
              {user?.role || 'Employee'}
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
          <Text variant="labelMedium" style={styles.menuTitle}>ACCOUNT SETTINGS</Text>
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
                <Text variant="bodyLarge" style={styles.menuLabel}>{item.labelTH}</Text>
                <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{item.label}</Text>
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
          <Text variant="bodyLarge" style={styles.logoutText}>ออกจากระบบ</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Personal Info Modal */}
      <Modal visible={showPersonalInfo} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modalContainer, { paddingTop: insets.top }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => {
              setShowPersonalInfo(false);
              setIsEditingPhone(false);
            }}>
              <Ionicons name="close" size={28} color={theme.colors.secondary} />
            </TouchableOpacity>
            <Text variant="titleMedium" style={styles.modalTitle}>ข้อมูลส่วนตัว</Text>
            <View style={{ width: 28 }} />
          </View>
          
          <ScrollView style={styles.modalContent} keyboardShouldPersistTaps="handled">
            <View style={styles.infoCard}>
              <View style={styles.infoAvatarSection}>
                <View style={styles.infoAvatar}>
                  <Text variant="displayMedium" style={styles.avatarText}>
                    {user?.firstName?.charAt(0) || 'U'}
                  </Text>
                </View>
              </View>
              
              <InfoRow label="ชื่อ-นามสกุล" value={`${user?.firstName} ${user?.lastName}`} />
              <InfoRow label="อีเมล" value={user?.email || '-'} />
              
              {/* Editable Phone Number - moved up */}
              <View style={styles.infoRowEditable}>
                <Text variant="labelMedium" color={theme.colors.custom.neutral[500]}>เบอร์โทรศัพท์</Text>
                <View style={styles.phoneEditContainer}>
                  {isEditingPhone ? (
                    <TextInput
                      style={styles.phoneInput}
                      value={phoneNumber}
                      onChangeText={handlePhoneChange}
                      keyboardType="phone-pad"
                      placeholder="กรอกเบอร์โทรศัพท์"
                      maxLength={10}
                      autoFocus
                    />
                  ) : (
                    <Text variant="bodyMedium" style={styles.infoValue}>
                      {phoneNumber.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')}
                    </Text>
                  )}
                  <TouchableOpacity 
                    style={styles.editPhoneBtn}
                    onPress={() => {
                      if (isEditingPhone) {
                        if (phoneNumber.length !== 10) {
                          setAlertConfig({ type: 'error', message: 'กรุณากรอกเบอร์โทรศัพท์ 10 หลัก' });
                          setShowAlert(true);
                          return;
                        }
                        setIsEditingPhone(false);
                        setAlertConfig({ type: 'success', message: 'บันทึกเบอร์โทรศัพท์แล้ว' });
                        setShowAlert(true);
                      } else {
                        setIsEditingPhone(true);
                      }
                    }}
                  >
                    <Ionicons 
                      name={isEditingPhone ? "checkmark" : "pencil"} 
                      size={18} 
                      color={isEditingPhone ? "#22C55E" : theme.colors.primary} 
                    />
                  </TouchableOpacity>
                </View>
              </View>
              
              <InfoRow label="รหัสพนักงาน" value="EMP-001" />
              <InfoRow label="แผนก" value="Software Development" />
              <InfoRow label="ตำแหน่ง" value={user?.role || 'Employee'} />
              <InfoRow label="วันที่เริ่มงาน" value="01/06/2024" />
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Security Pass Modal */}
      <Modal visible={showSecurityPass} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modalContainer, { paddingTop: insets.top }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => {
              setShowSecurityPass(false);
              setForgotPasswordMode('none');
              setOtpCode('');
              setOtpVerified(false);
              setCurrentPassword('');
              setNewPassword('');
              setConfirmPassword('');
            }}>
              <Ionicons name="close" size={28} color={theme.colors.secondary} />
            </TouchableOpacity>
            <Text variant="titleMedium" style={styles.modalTitle}>
              {forgotPasswordMode !== 'none' ? 'รีเซ็ตรหัสผ่าน' : 'เปลี่ยนรหัสผ่าน'}
            </Text>
            <View style={{ width: 28 }} />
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
                    รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร
                  </Text>

                  {/* Current Password */}
                  <View style={styles.inputGroup}>
                    <Text variant="labelMedium" style={styles.inputLabel}>รหัสผ่านปัจจุบัน</Text>
                    <View style={styles.passwordInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="กรอกรหัสผ่านปัจจุบัน"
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
                    <Text variant="labelMedium" style={styles.inputLabel}>ยืนยันรหัสผ่านใหม่</Text>
                    <View style={styles.passwordInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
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
                    <Text variant="labelLarge" style={styles.saveButtonText}>บันทึกรหัสผ่านใหม่</Text>
                  </TouchableOpacity>

                  {/* Forgot Password Section */}
                  <View style={styles.forgotSection}>
                    <View style={styles.forgotDivider}>
                      <View style={styles.dividerLine} />
                      <Text variant="labelSmall" color={theme.colors.custom.neutral[500]} style={styles.forgotDividerText}>
                        ลืมรหัสผ่าน?
                      </Text>
                      <View style={styles.dividerLine} />
                    </View>
                    
                    <Text variant="bodySmall" color={theme.colors.custom.neutral[500]} style={styles.forgotHint}>
                      เลือกช่องทางรับรหัส OTP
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
                        <Text variant="labelMedium" style={styles.forgotLabel}>ส่ง OTP ผ่านอีเมล</Text>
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
                        <Text variant="labelMedium" style={styles.forgotLabel}>ส่ง OTP ผ่าน SMS</Text>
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
                    กรุณากรอกรหัส OTP 6 หลักที่ส่งไปยัง{'\n'}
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
                        ส่ง OTP อีกครั้งใน {otpCountdown} วินาที
                      </Text>
                    ) : (
                      <TouchableOpacity onPress={() => handleSendOTP(forgotPasswordMode)}>
                        <Text variant="bodySmall" color={theme.colors.primary} style={{ fontWeight: '600' }}>
                          ส่ง OTP อีกครั้ง
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <TouchableOpacity style={styles.saveButton} onPress={handleVerifyOTP}>
                    <Text variant="labelLarge" style={styles.saveButtonText}>ยืนยัน OTP</Text>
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
                      กลับ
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
                      ยืนยัน OTP สำเร็จ
                    </Text>
                  </View>

                  <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={styles.securityHint}>
                    กรุณาตั้งรหัสผ่านใหม่ (อย่างน้อย 8 ตัวอักษร)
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
                    <Text variant="labelMedium" style={styles.inputLabel}>ยืนยันรหัสผ่านใหม่</Text>
                    <View style={styles.passwordInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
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
                    <Text variant="labelLarge" style={styles.saveButtonText}>บันทึกรหัสผ่านใหม่</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Language Modal */}
      <Modal visible={showLanguage} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modalContainer, { paddingTop: insets.top }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowLanguage(false)}>
              <Ionicons name="close" size={28} color={theme.colors.secondary} />
            </TouchableOpacity>
            <Text variant="titleMedium" style={styles.modalTitle}>เลือกภาษา</Text>
            <View style={{ width: 28 }} />
          </View>
          
          <View style={styles.modalContent}>
            <View style={styles.languageCard}>
              {languages.map((lang) => (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.languageItem,
                    selectedLanguage === lang.code && styles.languageItemActive
                  ]}
                  onPress={() => handleLanguageChange(lang.code)}
                >
                  <Text style={styles.languageFlag}>{lang.flag}</Text>
                  <Text variant="bodyLarge" style={styles.languageName}>{lang.name}</Text>
                  {selectedLanguage === lang.code && (
                    <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Alert */}
      <CustomAlert
        visible={showAlert}
        type={alertConfig.type}
        message={alertConfig.message}
        onClose={() => setShowAlert(false)}
      />
    </View>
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
    backgroundColor: '#FFF5F0',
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
    backgroundColor: '#FFF5F0',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  modalTitle: {
    color: theme.colors.secondary,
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
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  languageItemActive: {
    backgroundColor: theme.colors.custom.primary.light + '20',
  },
  languageFlag: {
    fontSize: 28,
    marginRight: 16,
  },
  languageName: {
    flex: 1,
    color: theme.colors.secondary,
    fontWeight: '500',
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
