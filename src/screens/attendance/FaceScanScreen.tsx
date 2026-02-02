import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, Dimensions, ActivityIndicator, Platform } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { useLocation } from '../../hooks/useLocation';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { clockIn, clockOut, fetchTodayAttendance } from '../../store/slices/attendanceSlice';
import { fetchCompanyConfig } from '../../store/slices/companySlice';
import dayjs from 'dayjs';
import Svg, { Ellipse, Defs, Mask, Rect } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import {
  analyzeFaceDetection,
  isLookingStraight,
  isTurnedLeft,
  isTurnedRight,
  isFaceInGoodPosition,
} from '../../utils/faceVerification';
import { useLanguage } from '../../utils/i18n';

const { width, height } = Dimensions.get('window');

// Calculate distance between two coordinates in meters (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c; // Distance in meters
}
const OVAL_WIDTH = width * 0.75;
const OVAL_HEIGHT = height * 0.45;

type ScanStep = 'ready' | 'scanning' | 'complete';
type VerificationStep = 'center' | 'left' | 'right' | 'final';

export const FaceScanScreen = () => {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const mode = route.params?.mode || 'CLOCK_IN';

  const dispatch = useAppDispatch();
  const [permission, requestPermission] = useCameraPermissions();

  const { location, address } = useLocation();
  const cameraRef = useRef<CameraView>(null);
  const companyConfig = useAppSelector(state => state.company.config);

  // Reset state when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      setStep('ready');
      setVerificationStep('center');
      setProgress(0);
      setInstruction(t('positionFace'));
      setFaceDetected(false);
      setIsTakingPhoto(false);
      setVerificationStatus({
        center: false,
        left: false,
        right: false,
      });
      progressAnim.setValue(0);

      
      return () => {
        // Optional cleanup when blurring
        if (verificationTimeout.current) {
          clearTimeout(verificationTimeout.current);
          verificationTimeout.current = null;
        }
      };
    }, [])
  );

  const [step, setStep] = useState<ScanStep>('ready');
  const [verificationStep, setVerificationStep] = useState<VerificationStep>('center');
  const [progress, setProgress] = useState(0);
  const [instruction, setInstruction] = useState(t('positionFace'));
  const [faceDetected, setFaceDetected] = useState(false);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<{
    center: boolean;
    left: boolean;
    right: boolean;
  }>({
    center: false,
    left: false,
    right: false,
  });
  const [faceDetectorAvailable, setFaceDetectorAvailable] = useState(false);
  const [faceDetectorModule, setFaceDetectorModule] = useState<any>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const isCameraReady = useRef(false);
  const verificationTimeout = useRef<NodeJS.Timeout | null>(null);
  const lastFaceDetection = useRef<{ faces: any[] } | null>(null);
  const verificationStatusRef = useRef(verificationStatus);
  
  // Keep ref in sync with state
  useEffect(() => {
    verificationStatusRef.current = verificationStatus;
  }, [verificationStatus]);

  useEffect(() => {
    if (permission && !permission.granted) {
      requestPermission();
    }
  }, [permission]);

  // Load company config and check FaceDetector availability
  useEffect(() => {
    // Always fetch latest config when screen loads
    dispatch(fetchCompanyConfig());
    
    // Check if FaceDetector is available
    // Note: expo-face-detector requires native module which is not available in Expo Go
    // We'll default to photo-only mode and only enable if module loads successfully
    const checkFaceDetector = () => {
      // Default to false - will only enable if we can successfully load the module
      setFaceDetectorAvailable(false);
      
      if (Platform.OS === 'web') {
        return; // Web doesn't support face detection
      }

      // Note: We'll try to load the module regardless of environment check
      // ensuring we don't artificially block it if it happens to be available.

      // Only try to require in development/production builds (not Expo Go)
      // The require will be caught if native module is missing
      let FaceDetector: any = null;
      
      try {
        // Try to require the module
        // In Expo Go, this will fail because native module is not available
        // In dev/prod builds, this should work if native module is properly linked
        FaceDetector = require('expo-face-detector');
      } catch (requireError: any) {
        // Module not available (expected in Expo Go or if not properly installed)
        // The error is expected, so we just log and continue with photo-only mode
        const errorMsg = requireError?.message || String(requireError);
        if (errorMsg.includes('ExpoFaceDetector') || errorMsg.includes('native module')) {
          console.log('FaceDetector native module not available, using photo-only mode');
        } else {
          console.log('FaceDetector module error, using photo-only mode:', errorMsg);
        }
        return;
      }

      // Verify the module has required exports
      try {
        if (FaceDetector && 
            FaceDetector.FaceDetectorMode && 
            FaceDetector.FaceDetectorLandmarks && 
            FaceDetector.FaceDetectorClassifications) {
          setFaceDetectorModule(FaceDetector);
          setFaceDetectorAvailable(true);
          console.log('FaceDetector loaded successfully');
        } else {
          console.log('FaceDetector module incomplete, using photo-only mode');
        }
      } catch (verifyError) {
        console.log('FaceDetector verification failed, using photo-only mode');
        setFaceDetectorAvailable(false);
      }
    };
    
    checkFaceDetector();
  }, [dispatch]);

  // Auto-start after camera is ready
  const handleCameraReady = () => {
    isCameraReady.current = true;
  };

  // Real face detection handler
  const handleFacesDetected = ({ faces }: { faces: any[] }) => {
    if (step !== 'scanning' || faces.length === 0) {
      setFaceDetected(false);
      return;
    }

    lastFaceDetection.current = { faces };
    setFaceDetected(true);

    const result = analyzeFaceDetection(faces);

    if (verificationStep === 'center') {
      if (isLookingStraight(result.headPose)) {
        if (!verificationStatus.center) {
          setVerificationStatus(prev => ({ ...prev, center: true }));
          setProgress(33);
          Animated.timing(progressAnim, {
            toValue: 33,
            duration: 300,
            useNativeDriver: false,
          }).start();
          setInstruction(t('turnLeft'));
          
          // Move to left step after a delay
          setTimeout(() => {
            setVerificationStep('left');
          }, 1000);
        }
      } else {
        setInstruction(t('lookStraight'));
      }
    } else if (verificationStep === 'left') {
      if (isTurnedLeft(result.headPose)) {
        if (!verificationStatus.left) {
          setVerificationStatus(prev => ({ ...prev, left: true }));
          setProgress(66);
          Animated.timing(progressAnim, {
            toValue: 66,
            duration: 300,
            useNativeDriver: false,
          }).start();
          setInstruction(t('turnRight'));
          
          // Move to right step after a delay
          setTimeout(() => {
            setVerificationStep('right');
          }, 1000);
        }
      } else {
        setInstruction(t('turnLeft'));
      }
    } else if (verificationStep === 'right') {
      if (isTurnedRight(result.headPose)) {
        if (!verificationStatus.right) {
          setVerificationStatus(prev => ({ ...prev, right: true }));
          setProgress(100);
          Animated.timing(progressAnim, {
            toValue: 100,
            duration: 300,
            useNativeDriver: false,
          }).start();
          setInstruction(t('faceVerified'));
          
          // Clear timeout since verification is complete
          if (verificationTimeout.current) {
            clearTimeout(verificationTimeout.current);
            verificationTimeout.current = null;
          }
          
          // Finish after a delay
          setTimeout(() => {
            setVerificationStep('final');
            finishScan();
          }, 1000);
        }
      } else {
        setInstruction(t('turnRight'));
      }
    }
  };

  const startScan = () => {
    if (step !== 'ready' || isTakingPhoto) return;

    // Check if company config is loaded
    if (!companyConfig) {
      setInstruction('กำลังโหลดการตั้งค่า...');
      setTimeout(() => {
        if (!companyConfig) {
          setInstruction('ไม่สามารถโหลดการตั้งค่าได้ กรุณาลองใหม่อีกครั้ง');
          return;
        }
        startScan();
      }, 1000);
      return;
    }

    // If face verification is disabled in config OR FaceDetector not available, use photo-only mode
    const shouldUseFaceDetection = 
      companyConfig.faceVerificationEnabled !== false && 
      faceDetectorAvailable && 
      faceDetectorModule;

    if (!shouldUseFaceDetection) {
      // Photo-only mode: Take photo immediately without face detection
      setStep('scanning');
      setProgress(0);
      progressAnim.setValue(0);
      setInstruction('กำลังเตรียมถ่ายรูป...');
      
      // Wait a moment for user to see the message, then take photo
      setTimeout(() => {
        takePhotoAndFinish();
      }, 1500);
      return;
    }

    // Start face detection process
    setStep('scanning');
    setVerificationStep('center');
    setProgress(0);
    setInstruction(t('lookStraight'));
    setVerificationStatus({
      center: false,
      left: false,
      right: false,
    });
    progressAnim.setValue(0);
    setFaceDetected(false);

    // Set a timeout to prevent infinite waiting (30 seconds)
    verificationTimeout.current = setTimeout(() => {
      // Use ref to get latest state
      const currentStatus = verificationStatusRef.current;
      if (!currentStatus.center || !currentStatus.left || !currentStatus.right) {
        setInstruction(t('verificationTimeout'));
        // Clear timeout
        if (verificationTimeout.current) {
          clearTimeout(verificationTimeout.current);
          verificationTimeout.current = null;
        }
        // Reset after showing timeout message
        setTimeout(() => {
          setStep('ready');
          setInstruction(t('positionFace'));
          setVerificationStatus({
            center: false,
            left: false,
            right: false,
          });
        }, 2000);
      }
    }, 30000);
  };

  useEffect(() => {
    return () => {
      if (verificationTimeout.current) {
        clearTimeout(verificationTimeout.current);
        verificationTimeout.current = null;
      }
    };
  }, []);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      setIsTakingPhoto(false);
      if (verificationTimeout.current) {
        clearTimeout(verificationTimeout.current);
        verificationTimeout.current = null;
      }
    };
  }, []);

  // Separate function for photo-only mode
  const takePhotoAndFinish = async () => {
    if (isTakingPhoto) return; // Prevent multiple calls
    setIsTakingPhoto(true);
    
    setStep('scanning');
    setProgress(20);
    progressAnim.setValue(20);
    setInstruction('กำลังถ่ายรูป...');

    try {
      if (!cameraRef.current || !isCameraReady.current) {
        setIsTakingPhoto(false);
        setStep('ready');
        setInstruction('กล้องยังไม่พร้อม กรุณารอสักครู่');
        return;
      }

      let photoUri = null;
      let photoUrl = null;

      // Take photo
      try {
        setProgress(40);
        progressAnim.setValue(40);
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          skipProcessing: false
        });
        photoUri = photo?.uri;

        if (!photoUri) {
          throw new Error('ไม่สามารถถ่ายรูปได้');
        }

        setProgress(60);
        progressAnim.setValue(60);
        setInstruction('กำลังอัปโหลดรูป...');

        // Upload photo to server
        try {
          const { uploadApi } = await import('../../api/upload.api');
          const uploadResult = await uploadApi.uploadImage(photoUri, 'attendance');
          if (uploadResult.success && uploadResult.url) {
            photoUrl = uploadResult.url;
          } else {
            console.warn('Photo upload failed:', uploadResult.message);
          }
        } catch (uploadError) {
          console.error('Photo upload error:', uploadError);
          // Continue without photo if upload fails
        }
      } catch (photoError: any) {
        console.error('Photo capture failed:', photoError);
        setIsTakingPhoto(false);
        setStep('ready');
        setInstruction('ไม่สามารถถ่ายรูปได้ กรุณาลองใหม่อีกครั้ง');
        return;
      }

      // Process attendance
      setProgress(80);
      progressAnim.setValue(80);
      setInstruction('กำลังบันทึกข้อมูล...');
      
      await processAttendance(photoUri, photoUrl);
    } catch (error: any) {
      console.error('Error in takePhotoAndFinish:', error);
      setIsTakingPhoto(false);
      setStep('ready');
      setInstruction(error?.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
    }
  };

  const finishScan = async () => {
    // Only finish if face detection is complete
    const shouldUseFaceDetection = 
      companyConfig && 
      companyConfig.faceVerificationEnabled !== false && 
      faceDetectorAvailable && 
      faceDetectorModule;

    if (!shouldUseFaceDetection) {
      // Should not reach here in photo-only mode, but just in case
      await takePhotoAndFinish();
      return;
    }

    // Face detection mode: verify all steps are complete
    if (!verificationStatus.center || !verificationStatus.left || !verificationStatus.right) {
      setInstruction('กรุณาทำตามขั้นตอนให้ครบถ้วน');
      return;
    }

    if (isTakingPhoto) return; // Prevent multiple calls
    setIsTakingPhoto(true);

    setStep('complete');
    setInstruction('กำลังถ่ายรูป...');
    setProgress(90);
    progressAnim.setValue(90);

    try {
      if (!cameraRef.current || !isCameraReady.current) {
        setIsTakingPhoto(false);
        setStep('ready');
        setInstruction('กล้องยังไม่พร้อม กรุณารอสักครู่');
        return;
      }

      let photoUri = null;
      let photoUrl = null;

      // Take photo
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          skipProcessing: false
        });
        photoUri = photo?.uri;

        if (!photoUri) {
          throw new Error('ไม่สามารถถ่ายรูปได้');
        }

        setProgress(95);
        progressAnim.setValue(95);
        setInstruction('กำลังอัปโหลดรูป...');

        // Upload photo to server
        if (photoUri) {
          try {
            const { uploadApi } = await import('../../api/upload.api');
            const uploadResult = await uploadApi.uploadImage(photoUri, 'attendance');
            if (uploadResult.success && uploadResult.url) {
              photoUrl = uploadResult.url;
            } else {
              console.warn('Photo upload failed:', uploadResult.message);
            }
          } catch (uploadError) {
            console.error('Photo upload error:', uploadError);
            // Continue without photo if upload fails
          }
        }
      } catch (photoError: any) {
        console.error('Photo capture failed:', photoError);
        setIsTakingPhoto(false);
        setStep('ready');
        setInstruction('ไม่สามารถถ่ายรูปได้ กรุณาลองใหม่อีกครั้ง');
        return;
      }

      // Process attendance
      setProgress(98);
      progressAnim.setValue(98);
      setInstruction('กำลังบันทึกข้อมูล...');
      
      await processAttendance(photoUri, photoUrl);
    } catch (error: any) {
      console.error('Error in finishScan:', error);
      setIsTakingPhoto(false);
      setStep('ready');
      setInstruction(error?.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
    }
  };

  const processAttendance = async (photoUri: string | null, photoUrl: string | null) => {
    const time = dayjs().format('HH:mm');
    
    try {
      // Validate location
      if (!location?.coords?.latitude || !location?.coords?.longitude) {
        throw new Error('ไม่สามารถรับตำแหน่งได้ กรุณาเปิด GPS และลองใหม่อีกครั้ง');
      }

      // Check location if enabled
      if (companyConfig && companyConfig.locationVerificationEnabled !== false && companyConfig.location) {
        if (!companyConfig.location.lat || !companyConfig.location.lng) {
          console.warn('Company location not configured properly');
        } else {
          const distance = calculateDistance(
            location.coords.latitude,
            location.coords.longitude,
            companyConfig.location.lat,
            companyConfig.location.lng
          );

          if (distance > companyConfig.location.radius) {
            console.log('Distance check failed:', {
              userLat: location.coords.latitude,
              userLng: location.coords.longitude,
              companyLat: companyConfig.location.lat,
              companyLng: companyConfig.location.lng,
              distance,
              radius: companyConfig.location.radius
            });
            const errorMessage = `${t('locationTooFar')} (${Math.round(distance)}m / ${Math.round(companyConfig.location.radius)}m)`;
            throw { 
              message: errorMessage,
              code: 'LOCATION_OUT_OF_RANGE',
              distance: Math.round(distance),
              maxRadius: Math.round(companyConfig.location.radius)
            };
          }
        }
      }

      const locationData = {
        lat: location.coords.latitude,
        lng: location.coords.longitude,
        address: address || companyConfig?.location?.address || '',
        photoUrl: photoUrl || '',
      };

      setProgress(100);
      progressAnim.setValue(100);
      setInstruction('กำลังบันทึกข้อมูล...');

      let successMessage = '';
      if (mode === 'CLOCK_OUT') {
        const result = await dispatch(clockOut(locationData)).unwrap();
        successMessage = t('clockOutSuccess');
        // Refresh attendance data after clock out
        dispatch(fetchTodayAttendance());
      } else {
        // @ts-ignore
        const result = await dispatch(clockIn(locationData)).unwrap();
        successMessage = t('clockInSuccess');
        // Refresh attendance data after clock in
        dispatch(fetchTodayAttendance());
      }

      setIsTakingPhoto(false);
      setStep('complete');
      setInstruction(successMessage);

      setTimeout(() => {
        // @ts-ignore
        navigation.navigate('ClockInResult', {
          success: true,
          time,
          message: successMessage,
          imageUri: photoUri
        });
      }, 1000);
    } catch (error: any) {
      console.error('Error in processAttendance:', error);
      setIsTakingPhoto(false);
      
      // Extract error details
      const errorMessage = error?.message || ((mode === 'CLOCK_OUT' ? t('clockOutFailed') : t('clockInFailed')) + ' ' + t('pleaseTryAgain'));
      const errorCode = error?.code;
      const distance = error?.distance;
      const maxRadius = error?.maxRadius;

      setStep('ready');
      setInstruction(errorMessage);

      setTimeout(() => {
        // @ts-ignore
        navigation.navigate('ClockInResult', {
          success: false,
          time,
          message: errorMessage,
          errorCode,
          distance,
          maxRadius
        });
      }, 1000);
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
          {t('cameraPermission')}
        </Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text variant="labelLarge" color="white">{t('grantPermission')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backLink} onPress={() => navigation.goBack()}>
          <Text variant="bodyMedium" color={theme.colors.primary}>{t('goBack')}</Text>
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
        faceDetectorSettings={
          companyConfig && 
          companyConfig.faceVerificationEnabled !== false && 
          faceDetectorAvailable && 
          faceDetectorModule &&
          step === 'scanning'
            ? {
                mode: faceDetectorModule.FaceDetectorMode.fast,
                detectLandmarks: faceDetectorModule.FaceDetectorLandmarks.none,
                runClassifications: faceDetectorModule.FaceDetectorClassifications.none,
                minDetectionInterval: 100,
                tracking: true,
              }
            : undefined
        }
        onFacesDetected={
          companyConfig && 
          companyConfig.faceVerificationEnabled !== false && 
          faceDetectorAvailable && 
          faceDetectorModule &&
          step === 'scanning'
            ? handleFacesDetected
            : undefined
        }
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
          <Text variant="labelLarge" style={styles.headerTitle}>{t('faceVerification')}</Text>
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
                  cy={height / 2}
                  rx={OVAL_WIDTH / 2}
                  ry={OVAL_HEIGHT / 2}
                  fill="black"
                />
              </Mask>
            </Defs>
            <Rect
              height="100%"
              width="100%"
              fill="rgba(0, 0, 0, 0.6)"
              mask="url(#mask)"
            />
          </Svg>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <Animated.View
              style={[
                styles.progressFill,
                { width: progressWidth },
                { backgroundColor: borderColor }
              ]}
            />
          </View>
        </View>

        {/* Instruction Text */}
        <View style={styles.instructionContainer}>
          {step === 'scanning' && !faceDetected && (
            <Ionicons name="alert-circle-outline" size={24} color={theme.colors.custom.status.warning} style={{ marginBottom: 8 }} />
          )}
          {step === 'scanning' && faceDetected && (
            <Ionicons name="checkmark-circle-outline" size={24} color={theme.colors.custom.status.success} style={{ marginBottom: 8 }} />
          )}
          <Text variant="bodyLarge" style={styles.instruction}>
            {instruction}
          </Text>
          {step === 'scanning' && faceDetectorAvailable && (
            <View style={styles.verificationSteps}>
              <View style={[styles.stepIndicator, verificationStatus.center && styles.stepIndicatorActive]} />
              <View style={[styles.stepIndicator, verificationStatus.left && styles.stepIndicatorActive]} />
              <View style={[styles.stepIndicator, verificationStatus.right && styles.stepIndicatorActive]} />
            </View>
          )}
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
          <View style={[styles.startButtonContainer, { paddingBottom: insets.bottom + 20 }]}>
            <TouchableOpacity
              style={styles.startButton}
              onPress={startScan}
              disabled={isTakingPhoto}
            >
              <Text variant="labelLarge" style={{ color: 'white' }}>
                {t('startScan')}
              </Text>
            </TouchableOpacity>
            {!faceDetectorAvailable && (
              <Text variant="bodySmall" style={styles.photoModeText}>
                {t('takePhoto')}
              </Text>
            )}
          </View>
        )}

        {step === 'scanning' && !faceDetectorAvailable && (
          <View style={styles.hintContainer}>
            <Text variant="bodySmall" color={theme.colors.custom.neutral[500]} style={{ textAlign: 'center' }}>
              {t('keepCentered')}
            </Text>
          </View>
        )}
      </CameraView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontWeight: '600',
  },
  maskContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  progressContainer: {
    position: 'absolute',
    top: 120,
    left: 0,
    right: 0,
    paddingHorizontal: 40,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  instructionContainer: {
    position: 'absolute',
    bottom: 200,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  instruction: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 16,
  },
  verificationSteps: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  stepIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  stepIndicatorActive: {
    backgroundColor: theme.colors.custom.status.success,
  },
  locationInfo: {
    position: 'absolute',
    bottom: 150,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 8,
  },
  locationText: {
    color: 'white',
    fontSize: 12,
  },
  startButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 20,
    backgroundColor: 'transparent',
  },
  startButton: {
    width: 150,
    height: 50,
    backgroundColor: theme.colors.primary,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  photoModeText: {
    color: theme.colors.custom.neutral[500],
    textAlign: 'center',
    marginTop: 8,
    fontSize: 12,
  },
  hintContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 40,
    paddingBottom: 100,
    alignItems: 'center',
  },
  permissionButton: {
    marginTop: 24,
    paddingHorizontal: 32,
    paddingVertical: 12,
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
  },
  backLink: {
    marginTop: 16,
  },
});
