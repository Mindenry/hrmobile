import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../utils/theme';
import { HomeHeader } from '../../components/home/HomeHeader';
import { ClockInCard } from '../../components/attendance/ClockInCard';
import { ServiceMenu } from '../../components/home/ServiceMenu';
import { AppointmentWidget } from '../../components/home/AppointmentWidget';
import { NewsWidget } from '../../components/home/NewsWidget';

export const HomeScreen = () => {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <HomeHeader />
        <View style={styles.content}>
          <ClockInCard />
          <ServiceMenu />
          <AppointmentWidget />
          <NewsWidget />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    paddingHorizontal: 24,
  },
});
