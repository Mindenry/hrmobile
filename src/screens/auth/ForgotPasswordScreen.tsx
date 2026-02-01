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

type ForgotPasswordScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'ForgotPassword'>;

export const ForgotPasswordScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<ForgotPasswordScreenNavigationProp>();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ type: 'error' as 'success' | 'error', message: '' });

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleRequestReset = async () => {
    if (!email.trim()) {
      setAlertConfig({ type: 'error', message: 'กรุณากรอกอีเมล' });
      setShowAlert(true);
      return;
    }

    if (!validateEmail(email)) {
      setAlertConfig({ type: 'error', message: 'กรุณากรอกอีเมลให้ถูกต้อง' });
      setShowAlert(true);
      return;
    }

    setLoading(true);
    try {
      const result = await authApi.requestPasswordReset(email);
      if (result.success) {
        setAlertConfig({ 
          type: 'success', 
          message: 'เราได้ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลของคุณแล้ว กรุณาตรวจสอบอีเมล' 
        });
        setShowAlert(true);
        setTimeout(() => {
          navigation.goBack();
        }, 2000);
      } else {
        setAlertConfig({ type: 'error', message: result.message || 'เกิดข้อผิดพลาด' });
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
            <Ionicons name="lock-closed" size={32} color="white" />
          </View>
          <Text variant="headlineMedium" style={styles.headerTitle}>ลืมรหัสผ่าน</Text>
          <Text variant="bodyMedium" style={styles.headerSubtitle}>
            กรอกอีเมลเพื่อรีเซ็ตรหัสผ่าน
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
              <Text variant="bodySmall" style={styles.infoText}>
                เราจะส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลที่คุณกรอก กรุณาตรวจสอบอีเมลและทำตามขั้นตอน
              </Text>
            </View>
          </View>

          {/* Email Input */}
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
                autoComplete="email"
              />
              {email.length > 0 && validateEmail(email) && (
                <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
              )}
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, (!email || !validateEmail(email) || loading) && styles.buttonDisabled]}
            onPress={handleRequestReset}
            disabled={!email || !validateEmail(email) || loading}
          >
            {loading ? (
              <Text variant="labelLarge" style={{ color: 'white' }}>กำลังส่ง...</Text>
            ) : (
              <>
                <Ionicons name="send" size={20} color="white" style={{ marginRight: 8 }} />
                <Text variant="labelLarge" style={{ color: 'white' }}>ส่งลิงก์รีเซ็ตรหัสผ่าน</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Back to Login */}
          <View style={styles.loginRow}>
            <Text variant="bodyMedium" color={theme.colors.secondary}>
              จำรหัสผ่านได้แล้ว?{' '}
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
  submitButton: {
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
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});

