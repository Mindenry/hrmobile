import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { useLocation } from '../../hooks/useLocation';
import { Ionicons } from '@expo/vector-icons';

export const LocationCheckScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const mode = route.params?.mode || 'CLOCK_IN';
  
  const { location, address, loadingAddress, error } = useLocation();
  const [note, setNote] = useState('');

  const handleScanFace = () => {
    // @ts-ignore
    navigation.navigate('FaceScan', { mode, note });
  };

  const openMaps = () => {
    if (location?.coords) {
      const url = `https://www.google.com/maps?q=${location.coords.latitude},${location.coords.longitude}`;
      Linking.openURL(url);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
        <Text variant="labelLarge" style={styles.headerTitle}>
          {mode === 'CLOCK_OUT' ? 'Clock Out' : 'Clock In'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Map Placeholder with real coordinates */}
      <TouchableOpacity style={styles.mapPlaceholder} onPress={openMaps}>
        <View style={styles.mapContent}>
          <Ionicons name="location" size={48} color={theme.colors.primary} />
          {location?.coords ? (
            <>
              <Text variant="bodySmall" color={theme.colors.custom.neutral[600]} style={styles.coordsText}>
                {location.coords.latitude.toFixed(6)}, {location.coords.longitude.toFixed(6)}
              </Text>
              <Text variant="bodySmall" color={theme.colors.primary} style={styles.tapHint}>
                Tap to view in Google Maps
              </Text>
            </>
          ) : (
            <Text variant="bodyMedium" color={theme.colors.custom.neutral[500]}>
              {error || 'Getting location...'}
            </Text>
          )}
        </View>
      </TouchableOpacity>

      {/* Bottom Section */}
      <View style={styles.bottomSection}>
        {/* Location Address */}
        <View style={styles.addressRow}>
          <Ionicons name="location-outline" size={20} color={theme.colors.primary} />
          <Text variant="bodyMedium" color={theme.colors.secondary} style={styles.addressText}>
            {loadingAddress ? 'Getting location...' : address || 'Location not available'}
          </Text>
        </View>

        {/* Note Input */}
        <View style={styles.noteContainer}>
          <TextInput
            style={styles.noteInput}
            placeholder="Add Note ..."
            placeholderTextColor={theme.colors.custom.neutral[500]}
            value={note}
            onChangeText={setNote}
            multiline
          />
        </View>

        {/* Scan Face Button */}
        <TouchableOpacity 
          style={styles.scanButton}
          onPress={handleScanFace}
        >
          <Text variant="labelLarge" color="white">Scan Face</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: theme.colors.secondary,
    fontWeight: '600',
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: theme.colors.custom.neutral[100],
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  mapContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  coordsText: {
    marginTop: 12,
    textAlign: 'center',
  },
  tapHint: {
    marginTop: 8,
  },
  bottomSection: {
    backgroundColor: 'white',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  addressText: {
    marginLeft: 8,
    flex: 1,
    lineHeight: 22,
  },
  noteContainer: {
    borderWidth: 1,
    borderColor: theme.colors.custom.neutral[200],
    borderRadius: 12,
    marginBottom: 20,
    minHeight: 80,
  },
  noteInput: {
    padding: 16,
    fontSize: 16,
    color: theme.colors.secondary,
  },
  scanButton: {
    backgroundColor: theme.colors.secondary,
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
});
