import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import dayjs from 'dayjs';
import { useAppSelector } from '../../hooks/redux';
import { LinearGradient } from 'expo-linear-gradient';
import { API_URL } from '../../config';
import { useLanguage } from '../../utils/i18n';

interface HomeHeaderProps {
  insetsTop?: number;
}

export const HomeHeader = ({ insetsTop = 0 }: HomeHeaderProps) => {
  const { t, locale } = useLanguage();
  const currentDate = dayjs().format('D MMMM YYYY');
  const { user } = useAppSelector(state => state.auth);
  
  // Get greeting based on time
  const hour = dayjs().hour();
  let greeting = 'สวัสดี';
  let greetingEn = 'Hello';
  if (hour < 12) {
    greeting = 'สวัสดีตอนเช้า';
    greetingEn = 'Good Morning';
  } else if (hour < 17) {
    greeting = 'สวัสดีตอนบ่าย';
    greetingEn = 'Good Afternoon';
  } else {
    greeting = 'สวัสดีตอนเย็น';
    greetingEn = 'Good Evening';
  }
  
  // Get user name
  const userName = user?.firstNameTh || user?.firstName || 'ผู้ใช้';
  
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[theme.colors.secondary, '#1E313D']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.headerBg, { paddingTop: insetsTop + 24 }]}
      >
        {/* Decorative circles */}
        <View style={styles.decorativeCircle1} />
        <View style={styles.decorativeCircle2} />
        <View style={styles.decorativeCircle3} />
        
        {/* Content */}
        <View style={styles.content}>
          {/* User Avatar and Info */}
          <View style={styles.userSection}>
            <View style={styles.avatarContainer}>
              {user?.profileImage ? (
                <Image
                  source={{ 
                    uri: (() => {
                      let imageUrl = user.profileImage;
                      if (imageUrl.startsWith('http')) {
                        if (imageUrl.includes('localhost') || imageUrl.includes('127.0.0.1')) {
                          const baseUrl = API_URL.replace('/api', '');
                          imageUrl = imageUrl.replace(/https?:\/\/localhost:\d+/, baseUrl);
                          imageUrl = imageUrl.replace(/https?:\/\/127\.0\.0\.1:\d+/, baseUrl);
                        }
                        return imageUrl;
                      }
                      const baseUrl = API_URL.replace('/api', '');
                      const imagePath = imageUrl.startsWith('/') ? imageUrl : '/' + imageUrl;
                      return baseUrl + imagePath;
                    })()
                  }}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text variant="displaySmall" style={styles.avatarText}>
                    {userName.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
            
            <View style={styles.userInfo}>
              <Text variant="bodySmall" style={styles.greetingLabel}>
                {greetingEn}
              </Text>
              <Text variant="titleLarge" style={styles.userName} numberOfLines={1}>
                {userName}
              </Text>
              <Text variant="bodySmall" style={styles.dateText}>
                {currentDate}
              </Text>
            </View>
          </View>
          
          {/* Quick Stats or Welcome Message */}
          <View style={styles.welcomeCard}>
            <Text variant="bodyMedium" style={styles.welcomeText}>
              {t('welcomeBack')}
            </Text>
            {user?.employeeId && (
              <Text variant="bodySmall" style={styles.employeeId}>
                {t('employeeId')}: {user.employeeId}
              </Text>
            )}
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: -24,
    marginBottom: 24,
  },
  headerBg: {
    paddingBottom: 28,
    paddingHorizontal: 20,
    position: 'relative',
    overflow: 'hidden',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  decorativeCircle1: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    top: -40,
    right: -20,
  },
  decorativeCircle2: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    top: 60,
    right: 40,
  },
  decorativeCircle3: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    bottom: -20,
    left: 20,
  },
  content: {
    zIndex: 1,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingLeft: 4,
  },
  avatarContainer: {
    marginRight: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  avatarText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 20,
  },
  userInfo: {
    flex: 1,
    paddingRight: 4,
  },
  greetingLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  userName: {
    color: 'white',
    fontWeight: 'bold',
    marginBottom: 4,
    fontSize: 20,
  },
  dateText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
  },
  welcomeCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 14,
    padding: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(10px)',
    marginHorizontal: 4,
  },
  welcomeText: {
    color: 'white',
    fontWeight: '600',
    marginBottom: 4,
    fontSize: 14,
  },
  employeeId: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 11,
  },
});
