import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, TextInput as RNTextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { AuthStackParamList } from '../../navigation/types';

import { useAppDispatch } from '../../hooks/redux';
import { login } from '../../store/slices/authSlice';
import { Ionicons } from '@expo/vector-icons';
import { CustomAlert } from '../../components/common/CustomAlert';

type LoginScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export const LoginScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  const dispatch = useAppDispatch();

  const handleLogin = async () => {
    if (!email || !password) {
      setAlertMessage('กรุณากรอกอีเมลและรหัสผ่าน');
      setShowAlert(true);
      return;
    }

    setLoading(true);
    try {
      // @ts-ignore
      await dispatch(login({ email, password })).unwrap();
      // Navigation handled by auth state listener or automatically if protected route
    } catch (error: any) {
      console.error(error);
      setAlertMessage('เข้าสู่ระบบล้มเหลว: ' + (error?.message || error));
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Gradient Background */}
      <LinearGradient
        colors={['#2D3E50', '#3D5266', '#5C7285']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientBackground}
      >
        {/* Decorative Circles */}
        <View style={styles.decorativeCircle1} />
        <View style={styles.decorativeCircle2} />
        <View style={styles.decorativeCircle3} />
      </LinearGradient>

      {/* Bottom Sheet Form */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.formContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo Section */}
          <View style={styles.logoSection}>
            <View style={styles.logoContainer}>
              <LinearGradient
                colors={[theme.colors.primary, '#F5A87A']}
                style={styles.logoGradient}
              >
                <Ionicons name="business" size={32} color="white" />
              </LinearGradient>
            </View>
            <Text style={styles.logoText}>
              <Text style={{ color: theme.colors.primary, fontWeight: 'bold', fontSize: 32 }}>Tako</Text>
              <Text style={{ color: '#E74C3C', fontWeight: 'bold', fontSize: 32 }}>HR</Text>
            </Text>
            <Text variant="bodyLarge" style={styles.tagline}>
              ยินดีต้อนรับสู่ระบบ HR
            </Text>
            <Text variant="bodySmall" style={styles.subtitle}>
              เข้าสู่ระบบเพื่อเริ่มต้นใช้งาน
            </Text>
          </View>

          {/* Form Fields */}
          <View style={styles.form}>
            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Text variant="labelMedium" style={styles.inputLabel}>อีเมล</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={20} color={theme.colors.custom.neutral[500]} style={styles.inputIcon} />
                <RNTextInput
                  style={styles.input}
                  placeholder="กรอกอีเมลของคุณ"
                  placeholderTextColor={theme.colors.custom.neutral[500]}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
                {email.length > 0 && (
                  <Ionicons 
                    name="checkmark-circle" 
                    size={20} 
                    color={email.includes('@') ? '#22C55E' : theme.colors.custom.neutral[500]} 
                  />
                )}
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text variant="labelMedium" style={styles.inputLabel}>รหัสผ่าน</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color={theme.colors.custom.neutral[500]} style={styles.inputIcon} />
                <RNTextInput
                  style={styles.input}
                  placeholder="กรอกรหัสผ่านของคุณ"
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

            {/* Remember Me & Forgot Password */}
            <View style={styles.optionsRow}>
              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => setRememberMe(!rememberMe)}
              >
                <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                  {rememberMe && <Ionicons name="checkmark" size={14} color="white" />}
                </View>
                <Text variant="bodySmall" style={{ color: theme.colors.custom.neutral[600] }}>
                  จดจำฉัน
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
                <Text variant="bodySmall" style={{ color: theme.colors.primary, fontWeight: '600' }}>
                  ลืมรหัสผ่าน?
                </Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginButton, (!email || !password || loading) && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={!email || !password || loading}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[theme.colors.primary, '#F5A87A']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}
              >
                {loading ? (
                  <Text variant="labelLarge" style={{ color: 'white', fontWeight: '600' }}>
                    กำลังเข้าสู่ระบบ...
                  </Text>
                ) : (
                  <>
                    <Ionicons name="log-in-outline" size={20} color="white" style={{ marginRight: 8 }} />
                    <Text variant="labelLarge" style={{ color: 'white', fontWeight: '600' }}>
                      เข้าสู่ระบบ
                    </Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
            
            {/* Accept Invite Option */}
            <TouchableOpacity 
              style={styles.inviteRow}
              onPress={() => navigation.navigate('AcceptInvite')}
              activeOpacity={0.7}
            >
              <View style={styles.inviteIconContainer}>
                <Ionicons name="mail" size={18} color={theme.colors.primary} />
              </View>
              <Text variant="bodyMedium" style={{ color: theme.colors.primary, fontWeight: '600' }}>
                ฉันได้รับคำเชิญจาก HR
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Alert */}
      <CustomAlert
        visible={showAlert}
        type="error"
        message={alertMessage}
        onClose={() => setShowAlert(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  gradientBackground: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '40%',
  },
  decorativeCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    top: -50,
    right: -50,
  },
  decorativeCircle2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    top: 100,
    left: -30,
  },
  decorativeCircle3: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    top: 50,
    right: 50,
  },
  formContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: '35%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 52,
    paddingBottom: 40,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoContainer: {
    marginBottom: 16,
  },
  logoGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoText: {
    marginBottom: 8,
  },
  tagline: {
    textAlign: 'center',
    color: theme.colors.custom.secondary.main,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    textAlign: 'center',
    color: theme.colors.custom.neutral[500],
  },
  form: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    color: theme.colors.custom.secondary.main,
    marginBottom: 8,
    marginLeft: 4,
    fontWeight: '500',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.custom.neutral[50],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.custom.secondary.main,
    padding: 0,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 4,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: theme.colors.custom.greyscale[300],
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  checkboxChecked: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  loginButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonGradient: {
    flexDirection: 'row',
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  inviteRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: theme.colors.custom.primary.lighter,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.custom.primary.light + '40',
  },
  inviteIconContainer: {
    marginRight: 8,
  },
});
