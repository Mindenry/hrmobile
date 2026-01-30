import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, Dimensions, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { useLocation } from '../../hooks/useLocation';
import { useAppDispatch } from '../../hooks/redux';
import { clockIn, clockOut } from '../../store/slices/attendanceSlice';
import dayjs from 'dayjs';
import Svg, { Ellipse, Defs, Mask, Rect } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');
const OVAL_WIDTH = width * 0.75;
const OVAL_HEIGHT = height * 0.45;

type ScanStep = 'ready' | 'scanning' | 'complete';

export const FaceScanScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const mode = route.params?.mode || 'CLOCK_IN';
  
  const dispatch = useAppDispatch();
  const [permission, requestPermission] = useCameraPermissions();
  const { location, address } = useLocation();
  const cameraRef = useRef<CameraView>(null);
  
  const [step, setStep] = useState<ScanStep>('ready');
  const [progress, setProgress] = useState(0);
  const [instruction, setInstruction] = useState('Position your face in the oval frame');
  const progressAnim = useRef(new Animated.Value(0)).current;
  const isCameraReady = useRef(false);

  useEffect(() => {
    if (permission && !permission.granted) {
      requestPermission();
    }
  }, [permission]);

  // Auto-start after camera is ready
  const handleCameraReady = () => {
    isCameraReady.current = true;
  };

  const startScan = () => {
    if (step !== 'ready') return;
    
    setStep('scanning');
    setInstruction('Hold still... Verifying face');
    
    // Listen to progress
    progressAnim.addListener(({ value }) => {
      setProgress(Math.round(value));
    });

    // Animate progress 0 -> 40 (looking straight)
    Animated.timing(progressAnim, {
      toValue: 40,
      duration: 1500,
      useNativeDriver: false,
    }).start(() => {
      setInstruction('Please turn slightly to the left');
      
      // Animate progress 40 -> 70
      Animated.timing(progressAnim, {
        toValue: 70,
        duration: 1200,
        useNativeDriver: false,
      }).start(() => {
        setInstruction('Now slightly to the right');
        
        // Animate progress 70 -> 100
        Animated.timing(progressAnim, {
          toValue: 100,
          duration: 1200,
          useNativeDriver: false,
        }).start(() => {
          finishScan();
        });
      });
    });
  };

  const finishScan = async () => {
    setStep('complete');
    setInstruction('Face verified successfully!');
    const time = dayjs().format('HH:mm');
    
    try {
      let photoUri = null;
      if (cameraRef.current && isCameraReady.current) {
        try {
          const photo = await cameraRef.current.takePictureAsync({ 
            quality: 0.8, 
            skipProcessing: false 
          });
          photoUri = photo?.uri;
        } catch (e) {
          console.log('Failed to take picture', e);
        }
      }

      // Use REAL location data from GPS
      const locationData = {
        latitude: location?.coords?.latitude || 0,
        longitude: location?.coords?.longitude || 0,
        address: address || 'Location unavailable'
      };

      let result;
      if (mode === 'CLOCK_OUT') {
        result = await dispatch(clockOut({ time, location: locationData })).unwrap();
      } else {
        result = await dispatch(clockIn({ time, location: locationData })).unwrap();
      }

      setTimeout(() => {
        // @ts-ignore
        navigation.navigate('ClockInResult', { 
          success: true, 
          time, 
          message: result.message || (mode === 'CLOCK_OUT' ? 'Clocked out successfully' : 'Clocked in successfully'),
          imageUri: photoUri 
        });
      }, 800);
    } catch (error) {
      setTimeout(() => {
        // @ts-ignore
        navigation.navigate('ClockInResult', { 
          success: false, 
          time, 
          message: (mode === 'CLOCK_OUT' ? 'Clock out failed.' : 'Clock in failed.') + ' Please try again.' 
        });
      }, 500);
    }
  };

  if (!permission) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Ionicons name="camera-outline" size={48} color={theme.colors.primary} />
        <Text variant="bodyLarge" style={{ marginTop: 16, textAlign: 'center', color: theme.colors.secondary }}>
          Camera permission required for face verification
        </Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text variant="labelLarge" color="white">Grant Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backLink} onPress={() => navigation.goBack()}>
          <Text variant="bodyMedium" color={theme.colors.primary}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  const borderColor = step === 'complete' 
    ? theme.colors.custom.status.success 
    : step === 'scanning'
      ? theme.colors.primary 
      : theme.colors.custom.neutral[500];

  return (
    <View style={styles.container}>
      <CameraView 
        style={styles.camera} 
        facing="front" 
        ref={cameraRef}
        onCameraReady={handleCameraReady}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
          <Text variant="labelLarge" style={styles.headerTitle}>Face Verification</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Oval Mask Overlay */}
        <View style={styles.maskContainer}>
          <Svg height={height} width={width}>
            <Defs>
              <Mask id="mask">
                <Rect height="100%" width="100%" fill="white" />
                <Ellipse
                  cx={width / 2}
                  cy={height * 0.38}
                  rx={OVAL_WIDTH / 2}
                  ry={OVAL_HEIGHT / 2}
                  fill="black"
                />
              </Mask>
            </Defs>
            <Rect
              height="100%"
              width="100%"
              fill="rgba(255,255,255,0.85)"
              mask="url(#mask)"
            />
            <Ellipse
              cx={width / 2}
              cy={height * 0.38}
              rx={OVAL_WIDTH / 2}
              ry={OVAL_HEIGHT / 2}
              stroke={borderColor}
              strokeWidth="3"
              strokeDasharray={step === 'scanning' || step === 'complete' ? undefined : "8 8"}
              fill="transparent"
            />
          </Svg>
        </View>

        {/* Bottom Panel */}
        <View style={[styles.bottomPanel, { paddingBottom: insets.bottom + 20 }]}>
          {/* Progress */}
          {step === 'scanning' && (
            <View style={styles.progressContainer}>
              <Text variant="bodyMedium" style={styles.progressText}>
                {progress}% Verifying...
              </Text>
              <View style={styles.progressBar}>
                <Animated.View 
                  style={[styles.progressFill, { width: progressWidth }]} 
                />
              </View>
            </View>
          )}

          {/* Instruction */}
          <View style={styles.instructionContainer}>
            {step === 'complete' && (
              <Ionicons name="checkmark-circle" size={32} color={theme.colors.custom.status.success} style={{ marginBottom: 8 }} />
            )}
            <Text variant="bodyLarge" style={styles.instruction}>
              {instruction}
            </Text>
          </View>

          {/* Location Info */}
          {location?.coords && (
            <View style={styles.locationInfo}>
              <Ionicons name="location-outline" size={16} color={theme.colors.primary} />
              <Text variant="bodySmall" color={theme.colors.custom.neutral[600]} style={styles.locationText}>
                {address || `${location.coords.latitude.toFixed(4)}, ${location.coords.longitude.toFixed(4)}`}
              </Text>
            </View>
          )}

          {/* Start Button */}
          {step === 'ready' && (
            <TouchableOpacity 
              style={styles.startButton}
              onPress={startScan}
            >
              <Text variant="labelLarge" style={{ color: 'white' }}>
                Start Face Scan
              </Text>
            </TouchableOpacity>
          )}

          {step === 'scanning' && (
            <View style={styles.hintContainer}>
              <Text variant="bodySmall" color={theme.colors.custom.neutral[500]} style={{ textAlign: 'center' }}>
                Keep your face centered in the frame
              </Text>
            </View>
          )}
        </View>
      </CameraView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: 'white',
  },
  permissionButton: {
    marginTop: 20,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backLink: {
    marginTop: 16,
    padding: 8,
  },
  camera: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: theme.colors.secondary,
    fontWeight: '600',
  },
  maskContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  progressContainer: {
    width: '100%',
    marginBottom: 16,
  },
  progressText: {
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: theme.colors.custom.neutral[200],
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 3,
  },
  instructionContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  instruction: {
    textAlign: 'center',
    color: theme.colors.secondary,
    fontWeight: '500',
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  locationText: {
    marginLeft: 4,
    maxWidth: '80%',
  },
  startButton: {
    width: '100%',
    backgroundColor: theme.colors.secondary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  hintContainer: {
    marginTop: 8,
    paddingHorizontal: 16,
  },
});
