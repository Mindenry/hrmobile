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

type AcceptInviteScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'AcceptInvite'>;

export const AcceptInviteScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<AcceptInviteScreenNavigationProp>();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState({
    type: 'error' as 'success' | 'error',
    message: '',
    title: '',
    onConfirm: undefined as (() => void) | undefined,
  });
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleCheckInvite = async () => {
    if (!email.trim()) {
      setAlertConfig({ type: 'error', title: 'ข้อผิดพลาด', message: 'กรุณากรอกอีเมล', onConfirm: undefined });
      setShowAlert(true);
      return;
    }

    if (!validateEmail(email)) {
      setAlertConfig({ type: 'error', title: 'ข้อผิดพลาด', message: 'กรุณากรอกอีเมลให้ถูกต้อง', onConfirm: undefined });
      setShowAlert(true);
      return;
    }

    setLoading(true);
    try {
      // Verify email with backend
      const result = await authApi.verifyInviteEmail(email.trim().toLowerCase());

      if (result.success) {
        // Store verified email
        setVerifiedEmail(email.trim().toLowerCase());

        // Show success alert with option to proceed
        setAlertConfig({
          type: 'success',
          title: 'พบคำเชิญ!',
          message: `พบคำเชิญสำหรับอีเมล ${email.trim().toLowerCase()}\n\nกรุณากดปุ่ม "ดำเนินการต่อ" เพื่อกรอกข้อมูลสมัครสมาชิก`,
          onConfirm: () => {
            // Navigate to complete invite screen with email
            navigation.navigate('CompleteInvite', { email: email.trim().toLowerCase() });
            setShowAlert(false);
          },
        });
        setShowAlert(true);
      } else {
        setAlertConfig({
          type: 'error',
          title: 'ไม่พบคำเชิญ',
          message: result.message || 'ไม่พบคำเชิญสำหรับอีเมลนี้ กรุณาตรวจสอบอีเมลหรือติดต่อ HR',
          onConfirm: undefined,
        });
        setShowAlert(true);
      }
    } catch (error: any) {
      console.error('Verify invite error:', error);
      setAlertConfig({
        type: 'error',
        title: 'เกิดข้อผิดพลาด',
        message: 'เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ตและลองใหม่อีกครั้ง',
        onConfirm: undefined,
      });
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
            <Ionicons name="mail" size={32} color="white" />
          </View>
          <Text variant="headlineMedium" style={styles.headerTitle}>รับคำเชิญ</Text>
          <Text variant="bodyMedium" style={styles.headerSubtitle}>
            กรอกอีเมลที่คุณได้รับคำเชิญ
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
          {/* Info Card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={24} color={theme.colors.primary} />
            <View style={styles.infoTextContainer}>
              <Text variant="bodyMedium" style={styles.infoTitle}>
                คุณได้รับคำเชิญเข้าร่วมระบบ
              </Text>
              <Text variant="bodySmall" style={styles.infoText}>
                กรุณากรอกอีเมลที่คุณได้รับคำเชิญจาก HR เพื่อดำเนินการสมัครสมาชิก
              </Text>
            </View>
          </View>

          {/* Email Input */}
          <View style={styles.inputGroup}>
            <Text variant="labelMedium" style={styles.inputLabel}>อีเมลที่ได้รับคำเชิญ</Text>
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
                autoComplete="email"
              />
              {email.length > 0 && validateEmail(email) && (
                <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
              )}
            </View>
          </View>

          {/* Continue Button */}
          <TouchableOpacity
            style={[styles.continueButton, (!email || !validateEmail(email) || loading) && styles.buttonDisabled]}
            onPress={handleCheckInvite}
            disabled={!email || !validateEmail(email) || loading}
          >
            {loading ? (
              <Text variant="labelLarge" style={{ color: 'white' }}>กำลังตรวจสอบ...</Text>
            ) : (
              <>
                <Ionicons name="arrow-forward" size={20} color="white" style={{ marginRight: 8 }} />
                <Text variant="labelLarge" style={{ color: 'white' }}>ดำเนินการต่อ</Text>
              </>
            )}
          </TouchableOpacity>


          {/* Login Link */}
          <View style={styles.loginRow}>
            <Text variant="bodyMedium" color={theme.colors.secondary}>
              มีบัญชีอยู่แล้ว?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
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
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={() => setShowAlert(false)}
        onConfirm={alertConfig.onConfirm}
        confirmText={alertConfig.onConfirm ? 'ดำเนินการต่อ' : 'ตกลง'}
        showCancel={!!alertConfig.onConfirm}
        cancelText="ยกเลิก"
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
  infoCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.custom.primary.light + '30',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    color: theme.colors.secondary,
    fontWeight: '600',
    marginBottom: 4,
  },
  infoText: {
    color: theme.colors.secondary,
    lineHeight: 18,
  },
  inputGroup: {
    marginBottom: 20,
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
  continueButton: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  alternativeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.custom.neutral[200],
  },
  dividerText: {
    marginHorizontal: 16,
    color: theme.colors.custom.neutral[500],
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    paddingVertical: 14,
    marginBottom: 24,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});

