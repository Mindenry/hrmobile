import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 5001;
const API_PATH = '/api';

/**
 * ใช้ EXPO_PUBLIC_API_URL จาก .env ถ้าตั้งไว้ (เช่น ชี้ไป backend บน LAN หรือ server จริง)
 * ถ้าไม่ตั้ง จะเดาจาก host ของ dev server ก่อน แล้วค่อย fallback ตาม platform
 */
function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) {
    return fromEnv.replace(/\/$/, '');
  }

  // hostUri = "192.168.x.x:8081" ตอนรันผ่าน Expo dev server
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as any).expoGoConfig?.debuggerHost ??
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost;
  const host = typeof hostUri === 'string' ? hostUri.split(':')[0] : undefined;

  if (host && host !== 'localhost' && host !== '127.0.0.1') {
    return `http://${host}:${API_PORT}${API_PATH}`;
  }

  // Android emulator ต้องใช้ 10.0.2.2 แทน localhost
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${API_PORT}${API_PATH}`;
  }

  return `http://localhost:${API_PORT}${API_PATH}`;
}

export const API_URL = resolveApiUrl();
