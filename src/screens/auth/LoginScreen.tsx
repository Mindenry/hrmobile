import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ImageBackground, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { AuthStackParamList } from '../../navigation/types';
import { TextInput } from 'react-native-paper';

import { useAppDispatch } from '../../hooks/redux';
import { login } from '../../store/slices/authSlice';
import { Ionicons } from '@expo/vector-icons';

type LoginScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export const LoginScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const dispatch = useAppDispatch();

  const handleLogin = async () => {
    if (!email || !password) return;

    setLoading(true);
    try {
      // @ts-ignore
      await dispatch(login({ email, password })).unwrap();
      // Navigation handled by auth state listener or automatically if protected route
    } catch (error) {
      console.error(error);
      alert('Login failed: ' + error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Background Image */}
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800' }}
        style={styles.headerImage}
        resizeMode="cover"
      >
        <View style={styles.headerOverlay} />
      </ImageBackground>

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
          {/* Logo */}
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <Ionicons name="happy" size={36} color={theme.colors.primary} />
            </View>
            <Text style={styles.logoText}>
              <Text style={{ color: theme.colors.primary, fontWeight: 'bold' }}>Tako</Text>
              <Text style={{ color: '#E74C3C', fontWeight: 'bold' }}>HR</Text>
            </Text>
          </View>

          <Text variant="bodyMedium" style={styles.tagline}>
            Let's have a good work together.
          </Text>

          {/* Form Fields */}
          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <TextInput
                placeholder="Email Address"
                placeholderTextColor="rgba(255,255,255,0.7)"
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                mode="flat"
                textColor="#FFFFFF"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                placeholder="Password"
                placeholderTextColor="rgba(255,255,255,0.7)"
                value={password}
                onChangeText={setPassword}
                style={styles.input}
                mode="flat"
                textColor="#FFFFFF"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
                secureTextEntry={!showPassword}
                right={
                  <TextInput.Icon
                    icon={showPassword ? "eye" : "eye-off"}
                    onPress={() => setShowPassword(!showPassword)}
                    color="rgba(255,255,255,0.7)"
                  />
                }
              />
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
                <Text variant="bodySmall" color={theme.colors.secondary}>Remember me</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text variant="bodySmall" style={{ color: theme.colors.primary }}>
                  Forget Password?
                </Text>
              </TouchableOpacity>
            </View>

            {/* Continue Button */}
            <TouchableOpacity
              style={[styles.continueButton, (!email || !password || loading) && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={!email || !password || loading}
            >
              <Text variant="labelLarge" style={{ color: 'white' }}>
                {loading ? 'Logging in...' : 'Login'}
              </Text>
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                Or continue with
              </Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Social Login */}
            <View style={styles.socialRow}>
              <TouchableOpacity style={styles.socialButton}>
                <Ionicons name="logo-apple" size={24} color={theme.colors.secondary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialButton}>
                <Ionicons name="logo-google" size={24} color={theme.colors.secondary} />
              </TouchableOpacity>
            </View>

            {/* Sign Up */}
            <View style={styles.signupRow}>
              <Text variant="bodyMedium" color={theme.colors.secondary}>
                Don't have an account?{' '}
              </Text>
              <TouchableOpacity>
                <Text variant="bodyMedium" style={{ fontWeight: 'bold', color: theme.colors.secondary }}>
                  Sign up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  headerImage: {
    height: '35%',
    width: '100%',
  },
  headerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  formContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
  },
  scrollContent: {
    paddingHorizontal: 32,
    paddingTop: 32,
    paddingBottom: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  logoIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF3E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  logoText: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  tagline: {
    textAlign: 'center',
    color: theme.colors.secondary,
    marginBottom: 24,
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    backgroundColor: theme.colors.custom.inputBg || '#5A6B7A',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  input: {
    backgroundColor: 'transparent',
    fontSize: 16,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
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
    borderColor: theme.colors.custom.neutral[200],
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  continueButton: {
    backgroundColor: theme.colors.secondary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.custom.neutral[200],
    marginHorizontal: 16,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 24,
  },
  socialButton: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: theme.colors.custom.neutral[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});
