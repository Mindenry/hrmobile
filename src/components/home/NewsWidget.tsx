import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Image, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import { newsApi } from '../../api/news.api';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../utils/i18n';
import dayjs from 'dayjs';
import { API_URL } from '../../config';

const BASE_URL = API_URL.replace('/api', '');

const getImageUrl = (imagePath?: string) => {
  if (!imagePath) return null;
  
  // FIX: Backend saves absolute URL with localhost, which doesn't work on mobile
  // Replace localhost with our configured API IP
  if (imagePath.includes('localhost')) {
    return imagePath.replace('http://localhost:5001', BASE_URL);
  }
  
  if (imagePath.startsWith('http')) return imagePath;
  return `${BASE_URL}${imagePath}`;
};

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width - 48;

interface NewsItem {
  id: number;
  title: string;
  titleTh?: string;
  content: string;
  type: string;
  pinned: boolean; // Not used in display but part of data
  image?: string;
  createdAt: string;
  category?: string; // Fallback for static mock if needed
}

export const NewsWidget = () => {
  const { t, locale } = useLanguage();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchNews();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchNews();
    }, [])
  );

  const fetchNews = async () => {
    try {
      const response = await newsApi.getNews();
      if (response.success && Array.isArray(response.data)) {
        setNews(response.data);
      }
    } catch (error) {
      console.log("Failed to fetch news", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
      </View>
    );
  }

  // Fallback to empty state if no news
  if (news.length === 0) {
    return null;
  }

  const defaultImage = 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400';

  const typeLabel = (type?: string) => {
    const labels: Record<string, { th: string; en: string }> = {
      Important: { th: 'สำคัญ', en: 'Important' },
      Announcement: { th: 'ประกาศ', en: 'Announcement' },
      General: { th: 'ทั่วไป', en: 'General' },
    };
    const entry = labels[type || 'General'] || labels.General;
    return locale === 'th' ? entry.th : entry.en;
  };

  return (
    <View style={styles.container}>
      <Text variant="labelLarge" style={styles.title}>{t('officeNews')}</Text>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        decelerationRate="fast"
        snapToInterval={CARD_WIDTH + 16}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / (CARD_WIDTH + 16));
          setCurrentIndex(index);
        }}
      >
        {news.map((item) => (
          <TouchableOpacity 
            key={item.id} 
            style={styles.card}
            onPress={() => setSelectedNews(item)}
            activeOpacity={0.9}
          >
            <View style={styles.cardContent}>
              <View>
                <View style={styles.categoryBadge}>
                  <Text variant="labelSmall" style={styles.categoryText}>{typeLabel(item.type)}</Text>
                </View>
                <Text variant="displaySmall" style={styles.newsTitle} numberOfLines={2}>
                  {locale === 'th' && item.titleTh ? item.titleTh : item.title}
                </Text>
              </View>
              <TouchableOpacity 
                style={styles.learnMoreBtn} 
                onPress={() => setSelectedNews(item)}
                activeOpacity={0.8}
              >
                <Text variant="labelMedium" style={styles.learnMoreText}>{t('learnMore')}</Text>
                <Ionicons name="chevron-forward" size={16} color={theme.colors.secondary} style={{ marginLeft: 4 }} />
              </TouchableOpacity>
            </View>
            <Image
              source={{ uri: getImageUrl(item.image) || defaultImage }}
              style={styles.cardImage}
              resizeMode="cover"
            />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Pagination Dots */}
      {news.length > 1 && (
        <View style={styles.pagination}>
          {news.map((_, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.dot, index === currentIndex && styles.activeDot]}
              onPress={() => {
                scrollViewRef.current?.scrollTo({
                  x: index * (CARD_WIDTH + 16),
                  animated: true,
                });
                setCurrentIndex(index);
              }}
            />
          ))}
        </View>
      )}

      <Modal
        visible={!!selectedNews}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedNews(null)}
      >
        <View style={styles.modalContainer}>
          {/* Dark Header */}
          <View style={[styles.modalHeader, { paddingTop: insets.top + 20 }]}>
            <TouchableOpacity 
              style={styles.modalCloseButton} 
              onPress={() => setSelectedNews(null)}
            >
              <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>
            <Text variant="labelLarge" style={styles.modalHeaderTitle}>{t('officeNews')}</Text>
            <View style={{ width: 40 }} />
          </View>

          {selectedNews && (
            <ScrollView 
              style={styles.modalScrollView}
              contentContainerStyle={styles.modalContent}
              showsVerticalScrollIndicator={false}
            >
              <Image 
                source={{ uri: getImageUrl(selectedNews.image) || defaultImage }} 
                style={styles.modalImage}
                resizeMode="cover"
              />
              <View style={styles.modalBody}>
                <View style={styles.modalBadge}>
                  <Text variant="labelSmall" style={styles.modalBadgeText}>
                    {selectedNews.type || 'General'}
                  </Text>
                </View>
                <Text variant="headlineMedium" style={styles.modalTitle}>
                  {locale === 'th' && selectedNews.titleTh ? selectedNews.titleTh : selectedNews.title}
                </Text>
                <View style={styles.modalDateContainer}>
                  <Ionicons name="calendar-outline" size={16} color={theme.colors.custom.neutral[500]} />
                  <Text variant="bodySmall" style={styles.modalDate}>
                    {locale === 'th' 
                      ? dayjs(selectedNews.createdAt).add(543, 'year').format('DD MMMM YYYY')
                      : dayjs(selectedNews.createdAt).format('MMMM DD, YYYY')}
                  </Text>
                </View>
                <View style={styles.modalDivider} />
                <Text variant="bodyLarge" style={styles.modalText}>
                  {selectedNews.content}
                </Text>
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    color: theme.colors.primary,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  scrollContent: {
    paddingRight: 24,
  },
  card: {
    width: CARD_WIDTH,
    height: 160,
    marginRight: 16,
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
    backgroundColor: theme.colors.secondary,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  cardContent: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    marginBottom: 8,
  },
  categoryText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 11,
  },
  newsTitle: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
    lineHeight: 24,
    marginBottom: 12,
  },
  learnMoreBtn: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
  },
  learnMoreText: {
    color: theme.colors.secondary,
    fontWeight: '600',
  },
  cardImage: {
    width: 140,
    height: '100%',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.custom.neutral[200],
  },
  activeDot: {
    backgroundColor: theme.colors.primary,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 200,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFF5F0',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 20,
    backgroundColor: theme.colors.secondary,
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalHeaderTitle: {
    color: 'white',
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  modalScrollView: {
    flex: 1,
  },
  modalContent: {
    paddingBottom: 40,
  },
  modalImage: {
    width: '100%',
    height: 280,
    backgroundColor: theme.colors.custom.neutral[200],
  },
  modalBody: {
    padding: 20,
    backgroundColor: 'white',
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalBadge: {
    backgroundColor: theme.colors.primary,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 16,
  },
  modalBadgeText: {
    color: 'white',
    fontWeight: '600',
  },
  modalTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
    color: theme.colors.secondary,
    lineHeight: 32,
  },
  modalDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 6,
  },
  modalDate: {
    color: theme.colors.custom.neutral[500],
  },
  modalDivider: {
    height: 1,
    backgroundColor: theme.colors.custom.neutral[200],
    marginBottom: 20,
  },
  modalText: {
    lineHeight: 26,
    color: theme.colors.secondary,
    fontSize: 16,
  },
});
