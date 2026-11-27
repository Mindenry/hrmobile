import * as Location from 'expo-location';

const DEFAULT_TIMEOUT_MS = 12000;

export class LocationUnavailableError extends Error {
  code: 'PERMISSION_DENIED' | 'TIMEOUT' | 'UNKNOWN';

  constructor(code: LocationUnavailableError['code'], message: string) {
    super(message);
    this.name = 'LocationUnavailableError';
    this.code = code;
  }
}

const withTimeout = <T>(promise: Promise<T>, timeoutMs: number): Promise<T> =>
  Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      const timer = setTimeout(() => reject(new Error('LOCATION_TIMEOUT')), timeoutMs);
      // ไม่ให้ timer ค้างปิด process ตอน hot reload
      (timer as unknown as { unref?: () => void }).unref?.();
    }),
  ]);

/**
 * ขอพิกัดปัจจุบันแบบทนทาน: ถ้า fix สดไม่ได้ในเวลาที่กำหนด จะ fallback ไปใช้พิกัดล่าสุดของเครื่อง
 * แล้วค่อยโยน LocationUnavailableError ถ้าไม่มีอะไรใช้ได้เลย
 */
export const getBestLocation = async (
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<Location.LocationObject> => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new LocationUnavailableError('PERMISSION_DENIED', 'Location permission was denied');
  }

  try {
    const current = await withTimeout(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      timeoutMs
    );
    if (current) return current;
  } catch {
    // ตกไปใช้พิกัดล่าสุดด้านล่าง
  }

  const lastKnown = await Location.getLastKnownPositionAsync();
  if (lastKnown) return lastKnown;

  throw new LocationUnavailableError('TIMEOUT', 'Unable to determine current location');
};
