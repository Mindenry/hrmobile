import React, { useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { Button } from '../../components/common/Button';
import dayjs from 'dayjs';

// Define navigation types for this screen locally if not in types yet
type ResultParams = {
  success: boolean;
  message: string;
  time: string;
};

export const ClockInResultScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { success, message, time, imageUri } = route.params || { success: true, message: 'Success', time: dayjs().format('HH:mm') };

  const handleDone = () => {
     // @ts-ignore - Navigate back to Home
     navigation.navigate('Home');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: success ? theme.colors.custom.status.success : theme.colors.custom.status.error }]}>
          <Text style={{ fontSize: 40 }}>{success ? '✓' : '✕'}</Text>
        </View>
        
        <Text variant="displaySmall" style={styles.title}>
          {success ? (message.includes('Clock out') ? 'Clock Out Successful' : 'Clock In Successful') : 'Failed'}
        </Text>
        
        <Text variant="bodyLarge" style={styles.timeLocal}>
           {dayjs().format('D MMMM YYYY')} • {time}
        </Text>
        
        {imageUri && (
             <View style={{ width: 150, height: 150, borderRadius: 12, overflow: 'hidden', marginVertical: 16, borderWidth: 2, borderColor: theme.colors.outlineVariant }}>
                 <Image source={{ uri: imageUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
             </View>
        )}
        
        <Text variant="bodyMedium" color={theme.colors.secondary} style={styles.message}>
          {message}
        </Text>
      </View>

      <Button mode="contained" onPress={handleDone} style={styles.button}>
        Done
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    marginBottom: 8,
    textAlign: 'center',
  },
  timeLocal: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  message: {
    textAlign: 'center',
  },
  button: {
    marginBottom: 16,
  },
});
