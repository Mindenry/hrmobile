import AsyncStorage from '@react-native-async-storage/async-storage';
import client from './api/client';

const STORAGE_KEY = 'hr_offline_clock_queue_v1';

export interface QueuedClock {
  id: string;
  mode: 'CLOCK_IN' | 'CLOCK_OUT';
  payload: {
    lat: number;
    lng: number;
    address: string;
    photoUrl?: string | null;
  };
  createdAt: string;
}

const read = async (): Promise<QueuedClock[]> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as QueuedClock[]) : [];
  } catch {
    return [];
  }
};

const write = async (items: QueuedClock[]): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

/**
 * คิวเช็คอิน/เช็คเอ้าท์ตอนเน็ตขาด
 * เก็บลง AsyncStorage แล้วส่งซ้ำเมื่อกลับมาออนไลน์
 */
export const offlineClockQueue = {
  async add(mode: QueuedClock['mode'], payload: QueuedClock['payload']): Promise<QueuedClock> {
    const item: QueuedClock = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      mode,
      payload,
      createdAt: new Date().toISOString(),
    };
    const items = await read();
    await write([...items, item]);
    return item;
  },

  async list(): Promise<QueuedClock[]> {
    return read();
  },

  async count(): Promise<number> {
    return (await read()).length;
  },

  async remove(id: string): Promise<void> {
    const items = await read();
    await write(items.filter((item) => item.id !== id));
  },

  /**
   * ส่งซ้ำทีละรายการตามลำดับเวลา
   * - เน็ตยังไม่กลับ: หยุดแล้วรอรอบหน้า
   * - เซิร์ฟเวอร์ปฏิเสธ (เช่น เช็คอินซ้ำ): ทิ้งรายการนั้นแล้วไปต่อ
   */
  async replay(): Promise<{ synced: number; remaining: number; offline: boolean }> {
    const items = await read();
    let synced = 0;

    for (const item of items) {
      try {
        await client.post(
          item.mode === 'CLOCK_OUT' ? '/attendance/clock-out' : '/attendance/clock-in',
          item.payload
        );
        await this.remove(item.id);
        synced += 1;
      } catch (error: any) {
        if (!error?.response) {
          return { synced, remaining: await this.count(), offline: true };
        }
        // เซิร์ฟเวอร์ตอบกลับแล้วแต่ไม่สำเร็จ → ไม่ต้องวนซ้ำ
        await this.remove(item.id);
      }
    }

    return { synced, remaining: await this.count(), offline: false };
  },
};
