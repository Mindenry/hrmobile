import React, { useRef } from 'react';
import { View, StyleSheet, Image, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 48;

const newsItems = [
  {
    id: 1,
    category: 'This week cleaning contest',
    title: 'Tidy And Clean Award',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400',
  },
  {
    id: 2,
    category: 'Company Update',
    title: 'New Office Opening',
    image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=400',
  },
];

export const NewsWidget = () => {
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
        {newsItems.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardContent}>
              <Text variant="bodySmall" style={styles.category}>{item.category}</Text>
              <Text variant="displaySmall" style={styles.newsTitle}>{item.title}</Text>
              <TouchableOpacity style={styles.learnMoreBtn}>
                <Text variant="labelMedium" style={styles.learnMoreText}>Learn More</Text>
              </TouchableOpacity>
            </View>
            <Image 
              source={{ uri: item.image }} 
              style={styles.cardImage}
              resizeMode="cover"
            />
          </View>
        ))}
      </ScrollView>
      
      {/* Pagination Dots */}
      <View style={styles.pagination}>
        {newsItems.map((_, index) => (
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
});
