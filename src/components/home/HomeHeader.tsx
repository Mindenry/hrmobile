import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import dayjs from 'dayjs';
import { useAppSelector } from '../../hooks/redux';
import { API_URL } from '../../config';
import { useLanguage } from '../../utils/i18n';
import { formatDateByLocale } from '../../utils/date';

export const HomeHeader = () => {
  const { locale } = useLanguage();
  const { user } = useAppSelector(state => state.auth);
  const currentDate = formatDateByLocale(locale);

  const hour = dayjs().hour();
  const greeting =
    locale === 'th'
      ? hour < 12
        ? 'สวัสดีตอนเช้า'
        : hour < 17
          ? 'สวัสดีตอนบ่าย'
          : 'สวัสดีตอนเย็น'
      : hour < 12
        ? 'Good morning'
        : hour < 17
          ? 'Good afternoon'
          : 'Good evening';

  const userName = user?.firstNameTh || user?.firstName || 'พนักงาน';

  const avatarUri = (() => {
    const image = user?.profileImage;
    if (!image) return null;
    if (image.startsWith('http')) return image;
    const base = API_URL.replace('/api', '');
    return `${base}${image.startsWith('/') ? image : `/${image}`}`;
  })();

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
        ) : (
          <Text style={styles.initial}>{userName.charAt(0).toUpperCase()}</Text>
        )}
      </View>

      <View style={styles.info}>
        <Text variant="bodySmall" style={styles.greeting}>
          {greeting}
        </Text>
        <Text variant="titleLarge" style={styles.name} numberOfLines={1}>
          {userName}
        </Text>
        <Text variant="bodySmall" style={styles.date}>
          {currentDate}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  initial: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  info: {
    flex: 1,
  },
  greeting: {
    color: theme.colors.custom.neutral[600],
    fontSize: 13,
  },
  name: {
    color: theme.colors.custom.neutral[800],
    fontSize: 20,
    fontWeight: '700',
    marginTop: -1,
  },
  date: {
    color: theme.colors.custom.neutral[500],
    marginTop: -1,
  },
});
