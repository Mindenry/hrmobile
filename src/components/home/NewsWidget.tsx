import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Image, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import { newsApi } from '../../api/news.api';

const { width } = Dimensions.get('window');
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
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      const response = await newsApi.getNews();
      if (response.success && Array.isArray(response.data)) {
        setNews(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch news", error);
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

  return (
    <View style={styles.container}>
      <Text variant="labelLarge" style={styles.title}>Office News</Text>

      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        decelerationRate="fast"
        snapToInterval={CARD_WIDTH + 16}
      >
        {news.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardContent}>
              <Text variant="bodySmall" style={styles.category}>{item.type || 'General'}</Text>
              <Text variant="displaySmall" style={styles.newsTitle} numberOfLines={2}>
                {item.title}
              </Text>
              <TouchableOpacity style={styles.learnMoreBtn}>
                <Text variant="labelMedium" style={styles.learnMoreText}>Learn More</Text>
              </TouchableOpacity>
            </View>
            <Image
              source={{ uri: item.image || defaultImage }}
              style={styles.cardImage}
              resizeMode="cover"
            />
          </View>
        ))}
      </ScrollView>

      {/* Pagination Dots */}
      <View style={styles.pagination}>
        {news.map((_, index) => (
          <View
            key={index}
            style={[styles.dot, index === 0 && styles.activeDot]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 100,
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
    height: 140,
    marginRight: 16,
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
    backgroundColor: theme.colors.primary,
  },
  cardContent: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  category: {
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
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
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  learnMoreText: {
    color: theme.colors.secondary,
  },
  cardImage: {
    width: 120,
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
  }
});
