import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, TextInput, Animated, PanResponder, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { fetchNotifications, markRead, markAllRead, deleteNotification } from '../../store/slices/notificationSlice';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { useLanguage } from '../../utils/i18n';
import { MainTabParamList } from '../../navigation/types';
import { notificationService } from '../../services/notificationService';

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

  // Request permissions on mount
  useEffect(() => {
    notificationService.requestPermissions();
  }, []);

  // Only refresh when screen is focused, not continuously
  useFocusEffect(
    React.useCallback(() => {
      // @ts-ignore
      dispatch(fetchNotifications());
    }, [dispatch])
  );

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
        case 'info':
          // Check if it's a payslip notification
          if (item.title && (item.title.includes('สลิปเงินเดือน') || item.title.includes('payslip'))) {
            // @ts-ignore
            navigation.navigate('Payroll');
          } else {
            // For other info notifications, just mark as read
            break;
          }
          break;
        default:
          // For other types, check title for payslip
          if (item.title && (item.title.includes('สลิปเงินเดือน') || item.title.includes('payslip'))) {
            // @ts-ignore
            navigation.navigate('Payroll');
          }
          break;
      }
    } else {
      // If no relatedId but title suggests payslip, navigate to payroll
      if (item.title && (item.title.includes('สลิปเงินเดือน') || item.title.includes('payslip'))) {
        // @ts-ignore
        navigation.navigate('Payroll');
      }
    }
  };

  const filteredItems = items.filter((item: any) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteNotification = (item: any) => {
    Alert.alert(
      t('deleteNotification') || 'ลบการแจ้งเตือน',
      t('confirmDeleteNotification') || 'คุณต้องการลบการแจ้งเตือนนี้หรือไม่?',
      [
        {
          text: t('cancel') || 'ยกเลิก',
          style: 'cancel',
        },
        {
          text: t('delete') || 'ลบ',
          style: 'destructive',
          onPress: () => {
            // @ts-ignore
            dispatch(deleteNotification(item.id));
          },
        },
      ]
    );
  };

  const SwipeableNotificationItem = ({ item }: { item: any }) => {
    const translateX = useRef(new Animated.Value(0)).current;
    const isSwiping = useRef(false);
    const startX = useRef(0);
    const startY = useRef(0);
    const type = getTypeFromTitle(item.title);
    const iconStyle = getNotificationIcon(type);
    const isRead = item.read;
    const SWIPE_THRESHOLD = -40; // Lower threshold for easier swiping
    const DELETE_BUTTON_WIDTH = 60;
    const HORIZONTAL_SWIPE_THRESHOLD = 15; // Minimum horizontal movement to start swipe

    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: (evt, gestureState) => {
          // Record starting position
          startX.current = evt.nativeEvent.pageX;
          startY.current = evt.nativeEvent.pageY;
          isSwiping.current = false;
          return false;
        },
        onMoveShouldSetPanResponder: (evt, gestureState) => {
          // Only respond to clear horizontal swipes
          const dx = Math.abs(gestureState.dx);
          const dy = Math.abs(gestureState.dy);
          
          // Must be more horizontal than vertical (at least 2x), and have minimum horizontal movement
          // Also check if we're swiping left (negative dx)
          if (gestureState.dx < 0 && dx > HORIZONTAL_SWIPE_THRESHOLD && dx > dy * 2) {
            isSwiping.current = true;
            return true;
          }
          return false;
        },
        onPanResponderGrant: () => {
          translateX.setOffset(translateX._value);
          translateX.setValue(0);
          isSwiping.current = true;
        },
        onPanResponderMove: (evt, gestureState) => {
          // Only allow left swipe (negative dx)
          if (gestureState.dx < 0 && isSwiping.current) {
            const newValue = Math.max(gestureState.dx, -DELETE_BUTTON_WIDTH);
            translateX.setValue(newValue);
          }
        },
        onPanResponderRelease: (evt, gestureState) => {
          translateX.flattenOffset();
          isSwiping.current = false;
          
          if (gestureState.dx < SWIPE_THRESHOLD) {
            // Swipe left enough to show delete button
            Animated.spring(translateX, {
              toValue: -DELETE_BUTTON_WIDTH,
              useNativeDriver: true,
              tension: 65,
              friction: 9,
            }).start();
          } else {
            // Spring back
            Animated.spring(translateX, {
              toValue: 0,
              useNativeDriver: true,
              tension: 65,
              friction: 9,
            }).start();
          }
        },
        onPanResponderTerminate: () => {
          translateX.flattenOffset();
          isSwiping.current = false;
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            tension: 65,
            friction: 9,
          }).start();
        },
      })
    ).current;

    const handleItemPress = () => {
      // If swiped, reset first
      const currentValue = translateX._value;
      if (currentValue < 0) {
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
          tension: 60,
          friction: 8,
        }).start();
      } else {
        handleNotificationPress(item);
      }
    };

    return (
      <View style={styles.swipeContainer}>
        {/* Delete button background - smaller and more elegant */}
        <View style={styles.deleteButton}>
          <TouchableOpacity
            style={styles.deleteButtonInner}
            onPress={() => {
              Animated.spring(translateX, {
                toValue: 0,
                useNativeDriver: true,
                tension: 60,
                friction: 8,
              }).start(() => {
                handleDeleteNotification(item);
              });
            }}
            activeOpacity={0.8}
          >
            <View style={styles.deleteIconContainer}>
              <Ionicons name="trash" size={20} color="white" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Main item */}
        <Animated.View
          style={[
            styles.item,
            !isRead && styles.unread,
            {
              transform: [{ translateX }],
            },
          ]}
          {...panResponder.panHandlers}
        >
          <TouchableOpacity
            style={styles.itemTouchable}
            onPress={handleItemPress}
            activeOpacity={0.7}
            delayPressIn={50}
          >
            <View style={[styles.iconBox, { backgroundColor: iconStyle.bg }]}>
              <Ionicons name={iconStyle.icon as any} size={22} color={iconStyle.color} />
            </View>
            <View style={[styles.orangeLine, { backgroundColor: iconStyle.color }]} />
            <View style={styles.itemContent}>
              <View style={styles.itemHeader}>
                <Text variant="bodyMedium" style={[styles.itemTitle, !isRead && styles.unreadTitle]} numberOfLines={1}>
                  {item.title}
                </Text>
                {!isRead && <View style={styles.unreadDot} />}
              </View>
              <Text variant="bodySmall" style={styles.itemMessage} numberOfLines={2}>
                {item.message}
              </Text>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]} style={styles.itemDate}>
                {dayjs(item.date).format('DD MMM YYYY, HH:mm')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.custom.neutral[400]} />
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  };

  const renderItem = ({ item }: { item: any }) => {
    return <SwipeableNotificationItem item={item} />;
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
          scrollEnabled={true}
          bounces={true}
          removeClippedSubviews={false}
          scrollEventThrottle={16}
          extraData={items.length}
          windowSize={10}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={50}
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
    padding: 14,
    minHeight: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  unread: {
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orangeLine: {
    width: 3,
    height: 40,
    marginLeft: 12,
    borderRadius: 2,
  },
  itemContent: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemTitle: {
    fontWeight: '600',
    color: theme.colors.secondary,
    fontSize: 15,
    flex: 1,
  },
  unreadTitle: {
    fontWeight: '700',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary,
    marginLeft: 6,
  },
  itemMessage: {
    color: theme.colors.custom.neutral[600],
    marginBottom: 4,
    fontSize: 13,
    lineHeight: 18,
  },
  itemDate: {
    fontSize: 11,
    marginTop: 2,
  },
  empty: {
    alignItems: 'center',
    marginTop: 60,
  },
  swipeContainer: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: 'transparent',
  },
  deleteButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 60,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 0,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  deleteButtonInner: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  deleteIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
});
