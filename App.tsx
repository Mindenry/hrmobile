import React, { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, ActivityIndicator, Platform } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as ReduxProvider } from 'react-redux';
import * as Notifications from 'expo-notifications';
import {
  useFonts,
  Sarabun_300Light,
  Sarabun_400Regular,
  Sarabun_500Medium,
  Sarabun_700Bold
} from '@expo-google-fonts/sarabun';

import { PersistGate } from 'redux-persist/integration/react';
import { theme } from './src/utils/theme';
import { store, persistor } from './src/store/store';
import { RootNavigator } from './src/navigation/RootNavigator';
import { notificationService } from './src/services/notificationService';
import { LanguageProvider } from './src/contexts/LanguageContext';

// Deep linking removed - using email-based invitation system instead

export default function App() {
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  useEffect(() => {
    // Only setup notifications on native platforms
    if (Platform.OS === 'web') {
      return;
    }

    // Request notification permissions immediately
    notificationService.requestPermissions().then(granted => {
      if (granted) {
        console.log('Notification permissions granted');
      } else {
        console.warn('Notification permissions not granted');
      }
    });

    // Configure notification behavior
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    // Listen for notifications received while app is foregrounded
    notificationListener.current = notificationService.addNotificationReceivedListener(notification => {
      console.log('Notification received in foreground:', notification);
    });

    // Listen for user tapping on notification
    responseListener.current = notificationService.addNotificationResponseReceivedListener(response => {
      console.log('Notification tapped:', response);
      const data = response.notification.request.content.data;
      // Navigation will be handled by the notification screen
    });

    return () => {
      if (notificationListener.current && notificationListener.current.remove) {
        notificationListener.current.remove();
      }
      if (responseListener.current && responseListener.current.remove) {
        responseListener.current.remove();
      }
    };
  }, []);
  const [fontsLoaded] = useFonts({
    'Sarabun-Light': Sarabun_300Light,
    'Sarabun-Regular': Sarabun_400Regular,
    'Sarabun-Medium': Sarabun_500Medium,
    'Sarabun-Bold': Sarabun_700Bold,
  });

  // Deep linking removed - using email-based invitation system

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ReduxProvider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <LanguageProvider>
          <PaperProvider theme={theme}>
            <NavigationContainer>
              <RootNavigator />
              <StatusBar style="auto" />
            </NavigationContainer>
          </PaperProvider>
        </LanguageProvider>
      </PersistGate>
    </ReduxProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
