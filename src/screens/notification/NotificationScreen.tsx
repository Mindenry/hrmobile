import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { fetchNotifications, markRead, markAllRead } from '../../store/slices/notificationSlice';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { useLanguage } from '../../utils/i18n';
import { MainTabParamList } from '../../navigation/types';

type NotificationType = 'info' | 'warning' | 'approval';

const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case 'info':
      return { bg: '#E5F3FF', icon: 'information-circle', color: '#3B82F6' };
    case 'warning':
      return { bg: '#FEE2E2', icon: 'warning', color: '#EF4444' };
    case 'approval':
      return { bg: '#FEF3E2', icon: 'notifications', color: '#F97316' };
    default:
      return { bg: '#E5F3FF', icon: 'information-circle', color: '#3B82F6' };
  }
};

const getTypeFromTitle = (title: string): NotificationType => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes('approval') || lowerTitle.includes('attendance')) return 'warning';
  if (lowerTitle.includes('company') || lowerTitle.includes('holiday')) return 'info';
  return 'approval';
};

export const NotificationScreen = () => {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();
  const dispatch = useAppDispatch();
  const { items, isLoading } = useAppSelector(state => state.notification);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // @ts-ignore
    dispatch(fetchNotifications());
    
    // Set up interval to check for new notifications every 30 seconds
    const interval = setInterval(() => {
      // @ts-ignore
      dispatch(fetchNotifications());
    }, 30000);

    return () => clearInterval(interval);
  }, [dispatch]);

  const handleNotificationPress = (item: any) => {
    // Mark as read if not read
    if (!item.read) {
      // @ts-ignore
      dispatch(markRead(item.id));
    }

    // Navigate based on notification type and relatedId
    if (item.relatedId) {
      switch (item.type) {
        case 'appointment':
          // @ts-ignore
          navigation.navigate('AppointmentDetail', { id: parseInt(item.relatedId) });
          break;
        case 'leave':
        case 'approval':
          // @ts-ignore
          navigation.navigate('LeaveDetail', { leaveId: item.relatedId });
          break;
        case 'ot':
          // @ts-ignore
          navigation.navigate('OT');
          break;
        default:
          // For other types, just mark as read
          break;
      }
    }
  };

  const filteredItems = items.filter((item: any) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderItem = ({ item }: { item: any }) => {
    const type = getTypeFromTitle(item.title);
    const iconStyle = getNotificationIcon(type);
    const isRead = item.read;

    return (
      <TouchableOpacity
        style={[styles.item, !isRead && styles.unread]}
        onPress={() => handleNotificationPress(item)}
        activeOpacity={0.7}
      >
        <View style={[styles.iconBox, { backgroundColor: iconStyle.bg }]}>
          <Ionicons name={iconStyle.icon as any} size={24} color={iconStyle.color} />
        </View>
        <View style={[styles.orangeLine, { backgroundColor: iconStyle.color }]} />
        <View style={styles.itemContent}>
          <Text variant="bodyMedium" style={styles.itemTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>
            {dayjs(item.date).format('YYYY-MM-DD')}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={theme.colors.custom.neutral[500]} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Dark Header */}
      <View style={[styles.header, { paddingTop: insets.top + 30 }]}>
        <Text variant="titleLarge" style={styles.headerTitle}>{t('notification')}</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={theme.colors.custom.neutral[500]} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('search')}
            placeholderTextColor={theme.colors.custom.neutral[500]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Notification List */}
      <View style={styles.listContainer}>
        <FlatList
          data={filteredItems}
          // @ts-ignore
          keyExtractor={item => item.id}
          refreshing={isLoading}
          // @ts-ignore
          onRefresh={() => dispatch(fetchNotifications())}
          contentContainerStyle={styles.list}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="notifications-off-outline" size={48} color={theme.colors.custom.neutral[500]} />
              <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]} style={{ marginTop: 12 }}>
                {t('noNotifications')}
              </Text>
            </View>
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F0',
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: theme.colors.secondary,
  },
  headerTitle: {
    color: 'white',
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginTop: -10,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: theme.colors.secondary,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  list: {
    paddingBottom: 100,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  unread: {
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orangeLine: {
    width: 3,
    height: 36,
    marginLeft: 12,
    borderRadius: 2,
  },
  itemContent: {
    flex: 1,
    marginLeft: 12,
  },
  itemTitle: {
    fontWeight: '500',
    color: theme.colors.secondary,
    marginBottom: 2,
  },
  empty: {
    alignItems: 'center',
    marginTop: 60,
  },
});
