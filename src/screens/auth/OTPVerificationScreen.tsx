import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Keyboard, ImageBackground, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { AuthStackParamList } from '../../navigation/types';
import { TextInput } from 'react-native-paper';
import { authApi } from '../../api/auth.api';
import { useAppDispatch } from '../../hooks/redux';
import { login } from '../../store/slices/authSlice';
import { Ionicons } from '@expo/vector-icons';

type OTPScreenRouteProp = RouteProp<AuthStackParamList, 'OTPVerification'>;

export const OTPVerificationScreen = () => {
  const insets = useSafeAreaInsets();
  const route = useRoute<OTPScreenRouteProp>();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { identifier } = route.params;

  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(60);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleVerify = async () => {
    if (otp.length !== 6) return;

    setLoading(true);
    try {
      // @ts-ignore
      await dispatch(login({ identifier, otp })).unwrap();
    } catch (error) {
      // Error handled by redux
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    setTimer(60);
    // await authApi.sendOTP(identifier);
    console.warn('sendOTP not implemented');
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
      <View style={[styles.formContainer, { paddingBottom: insets.bottom + 20 }]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back Button */}
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color={theme.colors.secondary} />
            <Text variant="bodyMedium" color={theme.colors.secondary}>Back</Text>
          </TouchableOpacity>

          {/* Logo */}
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <Ionicons name="shield-checkmark" size={32} color={theme.colors.primary} />
            </View>
            <Text style={styles.logoText}>
              <Text style={{ color: theme.colors.primary, fontWeight: 'bold' }}>Tako</Text>
              <Text style={{ color: '#E74C3C', fontWeight: 'bold' }}>HR</Text>
            </Text>
          </View>

          <Text variant="displaySmall" style={styles.title}>
            Verification Code
          </Text>
          <Text variant="bodyMedium" color={theme.colors.custom.neutral[600]} style={styles.subtitle}>
            We sent a code to {identifier}
          </Text>

          {/* OTP Input */}
          <View style={styles.inputContainer}>
            <TextInput
              value={otp}
              onChangeText={(text) => {
                if (text.length <= 6) setOtp(text.replace(/[^0-9]/g, ''));
                if (text.length === 6) Keyboard.dismiss();
              }}
              keyboardType="number-pad"
              mode="flat"
              style={styles.input}
              textColor={theme.colors.secondary}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              maxLength={6}
              placeholder="------"
              placeholderTextColor={theme.colors.custom.neutral[500]}
            />
          </View>

          {/* Verify Button */}
          <TouchableOpacity
            style={[styles.verifyButton, (otp.length !== 6 || loading) && styles.buttonDisabled]}
            onPress={handleVerify}
            disabled={otp.length !== 6 || loading}
          >
            <Text variant="labelLarge" style={{ color: 'white' }}>
              {loading ? 'Verifying...' : 'Verify'}
            </Text>
          </TouchableOpacity>

          {/* Resend */}
          <TouchableOpacity
            onPress={handleResend}
            disabled={timer > 0}
            style={styles.resendContainer}
          >
            <Text variant="bodyMedium" color={timer > 0 ? theme.colors.custom.neutral[500] : theme.colors.primary}>
              {timer > 0 ? `Resend code in ${timer}s` : 'Resend Code'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  headerImage: {
    height: '30%',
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
    paddingTop: 44,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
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
    fontSize: 24,
    fontWeight: 'bold',
  },
  title: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: theme.colors.secondary,
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 24,
  },
  inputContainer: {
    backgroundColor: theme.colors.custom.neutral[100],
    borderRadius: 12,
    marginBottom: 20,
    overflow: 'hidden',
  },
  input: {
    backgroundColor: 'transparent',
    fontSize: 28,
    textAlign: 'center',
    letterSpacing: 12,
    fontWeight: 'bold',
  },
  verifyButton: {
    backgroundColor: theme.colors.secondary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  resendContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
});
