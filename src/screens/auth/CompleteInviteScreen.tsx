import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, TextInput as RNTextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { AuthStackParamList } from '../../navigation/types';
import { Ionicons } from '@expo/vector-icons';
import { CustomAlert } from '../../components/common/CustomAlert';
import { authApi } from '../../api/auth.api';
import { useAppDispatch } from '../../hooks/redux';
import { login } from '../../store/slices/authSlice';

type CompleteInviteScreenRouteProp = RouteProp<AuthStackParamList, 'CompleteInvite'>;
type CompleteInviteScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'CompleteInvite'>;

export const CompleteInviteScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<CompleteInviteScreenNavigationProp>();
  const route = useRoute<CompleteInviteScreenRouteProp>();
  const dispatch = useAppDispatch();

  const { email } = route.params;

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [firstNameTh, setFirstNameTh] = useState('');
  const [lastNameTh, setLastNameTh] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [inviteData, setInviteData] = useState<any>(null);

  // Alert state
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ type: 'error' as 'success' | 'error', message: '' });

  useEffect(() => {
    if (email) {
      verifyEmail();
    }
  }, [email]);

  const verifyEmail = async () => {
    if (!email) return;
    
    setVerifying(true);
    try {
      const result = await authApi.verifyInviteEmail(email);
      if (result.success) {
        setInviteData(result);
      } else {
        setAlertConfig({ type: 'error', message: result.message || 'ไม่พบคำเชิญสำหรับอีเมลนี้' });
        setShowAlert(true);
        setTimeout(() => {
          navigation.goBack();
        }, 2000);
      }
    } catch (error) {
      setAlertConfig({ type: 'error', message: 'เกิดข้อผิดพลาดในการตรวจสอบอีเมล' });
      setShowAlert(true);
    } finally {
      setVerifying(false);
    }
  };

  const handlePhoneChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 10);
    setPhone(cleaned);
  };

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleComplete = async () => {
    // Validation
    if (!firstName.trim() || !lastName.trim()) {
      setAlertConfig({ type: 'error', message: 'กรุณากรอกชื่อ-นามสกุล' });
      setShowAlert(true);
      return;
    }
    if (password.length < 8) {
      setAlertConfig({ type: 'error', message: 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร' });
      setShowAlert(true);
      return;
    }
    if (password !== confirmPassword) {
      setAlertConfig({ type: 'error', message: 'รหัสผ่านไม่ตรงกัน' });
      setShowAlert(true);
      return;
    }
    if (phone && phone.length !== 10) {
      setAlertConfig({ type: 'error', message: 'กรุณากรอกเบอร์โทรศัพท์ 10 หลัก' });
      setShowAlert(true);
      return;
    }

    if (!email) {
      setAlertConfig({ type: 'error', message: 'ไม่พบอีเมล กรุณากลับไปกรอกอีเมลใหม่' });
      setShowAlert(true);
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.completeInvite({
        email,
        password,
        firstName,
        lastName,
        firstNameTh: firstNameTh || undefined,
        lastNameTh: lastNameTh || undefined,
        phone: phone || undefined,
      });

      if (response.success && response.token && response.user) {
        // Auto login with the credentials
        await dispatch(login({ 
          email: response.user.email, 
          password 
        })).unwrap();
        
        setAlertConfig({ type: 'success', message: 'สมัครสมาชิกสำเร็จ! กำลังเข้าสู่ระบบ...' });
        setShowAlert(true);
        // Navigation will be handled by auth state listener
      } else {
        setAlertConfig({ type: 'error', message: response.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก' });
        setShowAlert(true);
      }
    } catch (error: any) {
      setAlertConfig({ type: 'error', message: error.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง' });
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text variant="headlineSmall" style={{ color: theme.colors.secondary, marginBottom: 16 }}>
          กำลังตรวจสอบลิงก์เชิญ...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View style={styles.logoIcon}>
            <Ionicons name="person-add" size={32} color="white" />
          </View>
          <Text variant="headlineMedium" style={styles.headerTitle}>กรอกข้อมูล</Text>
          <Text variant="bodyMedium" style={styles.headerSubtitle}>
            กรอกข้อมูลเพื่อสร้างบัญชีของคุณ
          </Text>
        </View>
      </View>

      {/* Form */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.formContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Email Display (Read-only) */}
          <View style={styles.inputGroup}>
            <Text variant="labelMedium" style={styles.inputLabel}>อีเมล</Text>
            <View style={[styles.inputWrapper, styles.readOnlyInput]}>
              <Ionicons name="mail-outline" size={20} color={theme.colors.custom.neutral[500]} style={styles.inputIcon} />
              <Text variant="bodyMedium" style={styles.readOnlyText}>
                {email || 'ไม่พบอีเมล'}
              </Text>
            </View>
          </View>

          {/* Name Row */}
          <View style={styles.nameRow}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text variant="labelMedium" style={styles.inputLabel}>ชื่อ (ภาษาอังกฤษ)</Text>
              <View style={styles.inputWrapper}>
                <RNTextInput
                  style={styles.input}
                  placeholder="First Name"
                  placeholderTextColor={theme.colors.custom.neutral[500]}
                  value={firstName}
                  onChangeText={setFirstName}
                />
              </View>
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
              <Text variant="labelMedium" style={styles.inputLabel}>นามสกุล (ภาษาอังกฤษ)</Text>
              <View style={styles.inputWrapper}>
                <RNTextInput
                  style={styles.input}
                  placeholder="Last Name"
                  placeholderTextColor={theme.colors.custom.neutral[500]}
                  value={lastName}
                  onChangeText={setLastName}
                />
              </View>
            </View>
          </View>

          {/* Thai Name Row */}
          <View style={styles.nameRow}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text variant="labelMedium" style={styles.inputLabel}>ชื่อ (ภาษาไทย)</Text>
              <View style={styles.inputWrapper}>
                <RNTextInput
                  style={styles.input}
                  placeholder="ชื่อ"
                  placeholderTextColor={theme.colors.custom.neutral[500]}
                  value={firstNameTh}
                  onChangeText={setFirstNameTh}
                />
              </View>
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
              <Text variant="labelMedium" style={styles.inputLabel}>นามสกุล (ภาษาไทย)</Text>
              <View style={styles.inputWrapper}>
                <RNTextInput
                  style={styles.input}
                  placeholder="นามสกุล"
                  placeholderTextColor={theme.colors.custom.neutral[500]}
                  value={lastNameTh}
                  onChangeText={setLastNameTh}
                />
              </View>
            </View>
          </View>

          {/* Phone */}
          <View style={styles.inputGroup}>
            <Text variant="labelMedium" style={styles.inputLabel}>เบอร์โทรศัพท์ (ไม่บังคับ)</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="call-outline" size={20} color={theme.colors.custom.neutral[500]} style={styles.inputIcon} />
              <RNTextInput
                style={styles.input}
                placeholder="0812345678"
                placeholderTextColor={theme.colors.custom.neutral[500]}
                value={phone}
                onChangeText={handlePhoneChange}
                keyboardType="phone-pad"
                maxLength={10}
              />
              {phone.length === 10 && (
                <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
              )}
            </View>
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text variant="labelMedium" style={styles.inputLabel}>รหัสผ่าน</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color={theme.colors.custom.neutral[500]} style={styles.inputIcon} />
              <RNTextInput
                style={styles.input}
                placeholder="อย่างน้อย 8 ตัวอักษร"
                placeholderTextColor={theme.colors.custom.neutral[500]}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={theme.colors.custom.neutral[500]}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={styles.inputGroup}>
            <Text variant="labelMedium" style={styles.inputLabel}>ยืนยันรหัสผ่าน</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color={theme.colors.custom.neutral[500]} style={styles.inputIcon} />
              <RNTextInput
                style={styles.input}
                placeholder="กรอกรหัสผ่านอีกครั้ง"
                placeholderTextColor={theme.colors.custom.neutral[500]}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={theme.colors.custom.neutral[500]}
                />
              </TouchableOpacity>
            </View>
            {confirmPassword.length > 0 && password === confirmPassword && (
              <View style={styles.matchBadge}>
                <Ionicons name="checkmark-circle" size={14} color="#22C55E" />
                <Text variant="labelSmall" style={{ color: '#22C55E', marginLeft: 4 }}>รหัสผ่านตรงกัน</Text>
              </View>
            )}
          </View>

          {/* Complete Button */}
          <TouchableOpacity
            style={[styles.completeButton, loading && styles.buttonDisabled]}
            onPress={handleComplete}
            disabled={loading}
          >
            {loading ? (
              <Text variant="labelLarge" style={{ color: 'white' }}>กำลังดำเนินการ...</Text>
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="white" style={{ marginRight: 8 }} />
                <Text variant="labelLarge" style={{ color: 'white' }}>สร้างบัญชี</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F0',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: theme.colors.secondary,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerContent: {
    alignItems: 'center',
  },
  logoIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    color: 'white',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.8)',
  },
  formContainer: {
    flex: 1,
    marginTop: -20,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 40,
  },
  nameRow: {
    flexDirection: 'row',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    color: theme.colors.secondary,
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  readOnlyInput: {
    backgroundColor: theme.colors.custom.neutral[100],
  },
  readOnlyText: {
    flex: 1,
    color: theme.colors.custom.neutral[600],
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.secondary,
  },
  matchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    marginLeft: 4,
  },
  completeButton: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});

