import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import dayjs from 'dayjs';
import { useAppSelector } from '../../hooks/redux';

export const HomeHeader = () => {
  const currentDate = dayjs().format('D MMMM, YYYY');
  const { user } = useAppSelector(state => state.auth);
  
  // Get greeting based on time
  const hour = dayjs().hour();
  const greeting = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';
  
  return (
    <View style={styles.container}>
      {/* Dark Header Background */}
      <View style={styles.headerBg}>
        {/* Decorative diagonal lines */}
        <View style={styles.diagonalLines}>
          <View style={[styles.line, { transform: [{ rotate: '-15deg' }], left: '10%' }]} />
          <View style={[styles.line, { transform: [{ rotate: '-15deg' }], left: '25%' }]} />
          <View style={[styles.line, { transform: [{ rotate: '-15deg' }], left: '90%' }]} />
        </View>
        
        <Text variant="displayMedium" style={styles.greeting}>
          {greeting}, {user?.firstName || 'User'}!
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: -24,
    marginTop: -60,
    marginBottom: 16,
  },
  headerBg: {
    backgroundColor: theme.colors.secondary,
    paddingTop: 80,
    paddingBottom: 60,
    paddingHorizontal: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  diagonalLines: {
    ...StyleSheet.absoluteFillObject,
  },
  line: {
    position: 'absolute',
    width: 2,
    height: '200%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -50,
  },
  greeting: {
    color: 'white',
    fontWeight: 'bold',
  },
});
