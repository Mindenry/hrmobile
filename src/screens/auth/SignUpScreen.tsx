import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, TextInput as RNTextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { AuthStackParamList } from '../../navigation/types';
import { Ionicons } from '@expo/vector-icons';
import { CustomAlert } from '../../components/common/CustomAlert';
import { authApi } from '../../api/auth.api';

type SignUpScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'SignUp'>;

export const SignUpScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<SignUpScreenNavigationProp>();

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Alert state
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ type: 'error' as 'success' | 'error', message: '' });

  const handlePhoneChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 10);
    setPhone(cleaned);
  };

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleSignUp = async () => {
    // Validation
    if (!firstName.trim() || !lastName.trim()) {
      setAlertConfig({ type: 'error', message: 'กรุณากรอกชื่อ-นามสกุล' });
      setShowAlert(true);
      return;
    }
    if (!validateEmail(email)) {
      setAlertConfig({ type: 'error', message: 'กรุณากรอกอีเมลให้ถูกต้อง' });
      setShowAlert(true);
      return;
    }
    if (phone.length !== 10) {
      setAlertConfig({ type: 'error', message: 'กรุณากรอกเบอร์โทรศัพท์ 10 หลัก' });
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
    if (!agreedToTerms) {
      setAlertConfig({ type: 'error', message: 'กรุณายอมรับข้อกำหนดและเงื่อนไข' });
      setShowAlert(true);
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.register({
        firstName,
        lastName,
        email,
        phone,
        password
      });

      if (response.success) {
        // Navigate to pending approval screen or login
        navigation.navigate('PendingApproval', {
          email,
          phone: phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')
        });
      } else {
        setAlertConfig({ type: 'error', message: response.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก' });
        setShowAlert(true);
      }
    } catch (error) {
      setAlertConfig({ type: 'error', message: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง' });
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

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
          <Text variant="headlineMedium" style={styles.headerTitle}>สมัครสมาชิก</Text>
          <Text variant="bodyMedium" style={styles.headerSubtitle}>
            กรอกข้อมูลเพื่อสร้างบัญชีใหม่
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
          {/* Name Row */}
          <View style={styles.nameRow}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text variant="labelMedium" style={styles.inputLabel}>ชื่อ</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color={theme.colors.custom.neutral[500]} style={styles.inputIcon} />
                <RNTextInput
                  style={styles.input}
                  placeholder="ชื่อจริง"
                  placeholderTextColor={theme.colors.custom.neutral[500]}
                  value={firstName}
                  onChangeText={setFirstName}
                />
              </View>
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
              <Text variant="labelMedium" style={styles.inputLabel}>นามสกุล</Text>
              <View style={styles.inputWrapper}>
                <RNTextInput
                  style={styles.input}
                  placeholder="นามสกุล"
                  placeholderTextColor={theme.colors.custom.neutral[500]}
                  value={lastName}
                  onChangeText={setLastName}
                />
              </View>
            </View>
          </View>

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text variant="labelMedium" style={styles.inputLabel}>อีเมล</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color={theme.colors.custom.neutral[500]} style={styles.inputIcon} />
              <RNTextInput
                style={styles.input}
                placeholder="example@company.com"
                placeholderTextColor={theme.colors.custom.neutral[500]}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Phone */}
          <View style={styles.inputGroup}>
            <Text variant="labelMedium" style={styles.inputLabel}>เบอร์โทรศัพท์</Text>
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

          {/* Terms */}
          <TouchableOpacity
            style={styles.termsRow}
            onPress={() => setAgreedToTerms(!agreedToTerms)}
          >
            <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
              {agreedToTerms && <Ionicons name="checkmark" size={14} color="white" />}
            </View>
            <Text variant="bodySmall" style={styles.termsText}>
              ฉันยอมรับ <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>ข้อกำหนดและเงื่อนไข</Text> และ{' '}
              <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>นโยบายความเป็นส่วนตัว</Text>
            </Text>
          </TouchableOpacity>

          {/* Sign Up Button */}
          <TouchableOpacity
            style={[styles.signUpButton, loading && styles.buttonDisabled]}
            onPress={handleSignUp}
            disabled={loading}
          >
            {loading ? (
              <Text variant="labelLarge" style={{ color: 'white' }}>กำลังดำเนินการ...</Text>
            ) : (
              <>
                <Ionicons name="send" size={20} color="white" style={{ marginRight: 8 }} />
                <Text variant="labelLarge" style={{ color: 'white' }}>ส่งคำขอสมัครสมาชิก</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Info Box */}
          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={20} color={theme.colors.primary} />
            <Text variant="bodySmall" style={styles.infoText}>
              หลังจากสมัครสมาชิก ข้อมูลของคุณจะถูกส่งไปยังฝ่าย HR เพื่อตรวจสอบและอนุมัติ คุณจะสามารถเข้าสู่ระบบได้หลังจากได้รับการอนุมัติ
            </Text>
          </View>

          {/* Login Link */}
          <View style={styles.loginRow}>
            <Text variant="bodyMedium" color={theme.colors.secondary}>
              มีบัญชีอยู่แล้ว?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text variant="bodyMedium" style={{ fontWeight: 'bold', color: theme.colors.primary }}>
                เข้าสู่ระบบ
              </Text>
            </TouchableOpacity>
          </View>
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
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    marginTop: 8,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: theme.colors.custom.neutral[200],
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  termsText: {
    flex: 1,
    color: theme.colors.secondary,
    lineHeight: 20,
  },
  signUpButton: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: theme.colors.custom.primary.light + '30',
    borderRadius: 12,
    padding: 14,
    marginBottom: 24,
  },
  infoText: {
    flex: 1,
    marginLeft: 10,
    color: theme.colors.secondary,
    lineHeight: 18,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});
