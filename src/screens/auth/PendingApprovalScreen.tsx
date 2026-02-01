import React, { useEffect, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { AuthStackParamList } from '../../navigation/types';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../utils/i18n';

type PendingApprovalScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'PendingApproval'>;
type PendingApprovalScreenRouteProp = RouteProp<AuthStackParamList, 'PendingApproval'>;

export const PendingApprovalScreen = () => {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<PendingApprovalScreenNavigationProp>();
  const route = useRoute<PendingApprovalScreenRouteProp>();
  const { email, phone } = route.params;

  // Animation
  const [pulseAnim] = useState(new Animated.Value(1));
  const [rotateAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Rotate animation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleBackToLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      {/* Background Decoration */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />

      {/* Content */}
      <View style={styles.content}>
        {/* Animated Icon */}
        <View style={styles.iconContainer}>
          <Animated.View style={[styles.iconBg, { transform: [{ scale: pulseAnim }] }]} />
          <Animated.View style={[styles.iconInner, { transform: [{ rotate: spin }] }]}>
            <Ionicons name="hourglass-outline" size={48} color={theme.colors.primary} />
          </Animated.View>
        </View>

        {/* Title */}
        <Text variant="headlineMedium" style={styles.title}>
          {t('pendingApprovalTitle')}
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          {t('pendingApprovalSubtitle')}
        </Text>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Ionicons name="checkmark-circle" size={24} color="#22C55E" />
            <Text variant="labelLarge" style={styles.infoHeaderText}>
              {t('submissionSuccess')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={20} color={theme.colors.custom.neutral[500]} />
            <View style={styles.infoTextContainer}>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('email')}</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>{email}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={20} color={theme.colors.custom.neutral[500]} />
            <View style={styles.infoTextContainer}>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('phone')}</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>{phone}</Text>
            </View>
          </View>
        </View>

        {/* Steps */}
        <View style={styles.stepsContainer}>
          <Text variant="labelMedium" style={styles.stepsTitle}>{t('nextSteps')}</Text>

          <View style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text variant="labelSmall" style={{ color: 'white' }}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text variant="bodyMedium" style={styles.stepTitle}>{t('step1Title')}</Text>
              <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                {t('step1Desc')}
              </Text>
            </View>
          </View>

          <View style={styles.stepConnector} />

          <View style={styles.stepRow}>
            <View style={[styles.stepNumber, styles.stepNumberPending]}>
              <Text variant="labelSmall" style={{ color: theme.colors.custom.neutral[500] }}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text variant="bodyMedium" style={styles.stepTitle}>{t('step2Title')}</Text>
              <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                {t('step2Desc')}
              </Text>
            </View>
          </View>

          <View style={styles.stepConnector} />

          <View style={styles.stepRow}>
            <View style={[styles.stepNumber, styles.stepNumberPending]}>
              <Text variant="labelSmall" style={{ color: theme.colors.custom.neutral[500] }}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text variant="bodyMedium" style={styles.stepTitle}>{t('step3Title')}</Text>
              <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
                {t('step3Desc')}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Bottom Button */}
      <View style={[styles.bottomContainer, { paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBackToLogin}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.secondary} />
          <Text variant="labelLarge" style={styles.backButtonText}>{t('backToLogin')}</Text>
        </TouchableOpacity>

        <Text variant="bodySmall" style={styles.hintText}>
          {t('contactHR')}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F0',
  },
  bgCircle1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: theme.colors.primary + '15',
  },
  bgCircle2: {
    position: 'absolute',
    bottom: -50,
    left: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: theme.colors.secondary + '10',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  iconContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  iconBg: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.colors.primary + '20',
  },
  iconInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  title: {
    color: theme.colors.secondary,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: theme.colors.custom.neutral[500],
    textAlign: 'center',
    marginBottom: 32,
  },
  infoCard: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  infoHeaderText: {
    color: '#22C55E',
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  infoTextContainer: {
    marginLeft: 12,
  },
  infoValue: {
    color: theme.colors.secondary,
    fontWeight: '500',
  },
  stepsContainer: {
    width: '100%',
  },
  stepsTitle: {
    color: theme.colors.secondary,
    marginBottom: 16,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberPending: {
    backgroundColor: theme.colors.custom.neutral[200],
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    color: theme.colors.secondary,
    fontWeight: '500',
    marginBottom: 2,
  },
  stepConnector: {
    width: 2,
    height: 24,
    backgroundColor: theme.colors.custom.neutral[200],
    marginLeft: 13,
    marginVertical: 4,
  },
  bottomContainer: {
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginBottom: 12,
    width: '100%',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
  },
  backButtonText: {
    color: theme.colors.secondary,
    marginLeft: 8,
  },
  hintText: {
    color: theme.colors.custom.neutral[500],
  },
});
