import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Image, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator, Modal } from 'react-native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import { newsApi } from '../../api/news.api';
import { Ionicons } from '@expo/vector-icons';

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
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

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
              <TouchableOpacity style={styles.learnMoreBtn} onPress={() => setSelectedNews(item)}>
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

      <Modal
        visible={!!selectedNews}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectedNews(null)}
      >
        <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
                <TouchableOpacity style={styles.closeButton} onPress={() => setSelectedNews(null)}>
                    <Ionicons name="close" size={24} color={theme.colors.text} />
                </TouchableOpacity>
                
                {selectedNews && (
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <Image 
                            source={{ uri: selectedNews.image || defaultImage }} 
                            style={styles.modalImage}
                            resizeMode="cover"
                        />
                         <View style={styles.modalBody}>
                            <View style={styles.modalBadge}>
                                <Text variant="labelSmall" style={{ color: 'white' }}>{selectedNews.type || 'General'}</Text>
                            </View>
                            <Text variant="headlineMedium" style={styles.modalTitle}>{selectedNews.title}</Text>
                            <Text variant="bodySmall" style={styles.modalDate}>
                                {new Date(selectedNews.createdAt).toLocaleDateString()}
                            </Text>
                            <Text variant="bodyLarge" style={styles.modalText}>
                                {selectedNews.content}
                            </Text>
                        </View>
                    </ScrollView>
                )}
            </View>
        </View>
      </Modal>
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
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '90%',
    paddingTop: 24,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 20,
  },
  modalImage: {
    width: '100%',
    height: 250,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24, // Pull up to covered by radius
  },
  modalBody: {
    padding: 24,
  },
  modalBadge: {
    backgroundColor: theme.colors.primary,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 12,
  },
  modalTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
    color: theme.colors.onSurface,
  },
  modalDate: {
    color: theme.colors.custom.neutral[500],
    marginBottom: 16,
  },
  modalText: {
    lineHeight: 24,
    color: theme.colors.onSurface,
  },
});
