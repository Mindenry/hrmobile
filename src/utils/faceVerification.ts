// import * as FaceDetector from 'expo-face-detector';

// Define local interfaces since we can't use ExpoFaceDetector types
export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface FaceFeature {
  bounds: {
    size: Size;
    origin: Point;
  };
  yawAngle?: number;
  rollAngle?: number;
  [key: string]: any;
}

export interface FaceDetectionResult {
  faces: FaceFeature[];
  hasFace: boolean;
  isCentered: boolean;
  headPose?: {
    yaw: number; // Left/Right rotation (-30 to 30 degrees)
    roll: number; // Tilt rotation
    pitch: number; // Up/Down rotation
  };
}

/**
 * Analyze face detection results
 */
export function analyzeFaceDetection(
  faces: FaceFeature[]
): FaceDetectionResult {
  const hasFace = faces.length > 0;

  if (!hasFace) {
    return {
      faces: [],
      hasFace: false,
      isCentered: false,
    };
  }

  // Get the largest face (closest to camera)
  const face = faces.reduce((prev, current) => {
    const prevSize = prev.bounds.size.width * prev.bounds.size.height;
    const currentSize = current.bounds.size.width * current.bounds.size.height;
    return currentSize > prevSize ? current : prev;
  });

  // Check if face is centered (within 30% of screen center)
  const faceCenterX = face.bounds.origin.x + face.bounds.size.width / 2;
  const screenCenterX = 0.5; // Normalized (0-1)
  const isCentered = Math.abs(faceCenterX - screenCenterX) < 0.15;

  // Extract head pose if available
  // Note: expo-face-detector uses yawAngle and rollAngle. Pitch might not be available directly or named differently.
  // Casting to any to avoid strict type checks if properties are actually present at runtime but missing in types
  const faceObj = face as any;
  const headPose = {
    yaw: face.yawAngle || faceObj.headEulerAngleY || 0, // Left/Right
    roll: face.rollAngle || faceObj.headEulerAngleZ || 0, // Tilt
    pitch: faceObj.pitchAngle || faceObj.headEulerAngleX || 0, // Up/Down (often missing in basic detection)
  };

  return {
    faces: [face],
    hasFace: true,
    isCentered,
    headPose,
  };
}

/**
 * Check if face is looking straight (within threshold)
 */
export function isLookingStraight(headPose?: { yaw: number; roll: number; pitch: number }): boolean {
  if (!headPose) return false;

  const YAW_THRESHOLD = 15; // degrees
  const ROLL_THRESHOLD = 15;
  const PITCH_THRESHOLD = 20;

  return (
    Math.abs(headPose.yaw) < YAW_THRESHOLD &&
    Math.abs(headPose.roll) < ROLL_THRESHOLD &&
    Math.abs(headPose.pitch) < PITCH_THRESHOLD
  );
}

/**
 * Check if face is turned left
 */
export function isTurnedLeft(headPose?: { yaw: number; roll: number; pitch: number }): boolean {
  if (!headPose) return false;
  return headPose.yaw < -15; // Negative yaw = left
}

/**
 * Check if face is turned right
 */
export function isTurnedRight(headPose?: { yaw: number; roll: number; pitch: number }): boolean {
  if (!headPose) return false;
  return headPose.yaw > 15; // Positive yaw = right
}

/**
 * Check if face is in good position for verification
 */
export function isFaceInGoodPosition(result: FaceDetectionResult): boolean {
  return result.hasFace && result.isCentered && isLookingStraight(result.headPose);
}

