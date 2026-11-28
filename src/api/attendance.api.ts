import client from '../services/api/client';
import { handleApiError } from '../utils/apiErrorHandler';

export interface AttendanceRecord {
  id: number;
  date: string;
  clockIn?: string;
  clockOut?: string;
  status: 'Present' | 'Late' | 'Absent' | 'Leave' | 'Holiday';
  location?: {
    lat: number;
    lng: number;
    address: string;
  };
  workHours?: number;
}

export interface ClockInResponse {
  success: boolean;
  message: string;
  data?: AttendanceRecord;
  code?: string;
  distance?: number;
  maxRadius?: number;
  offline?: boolean;
}

export const attendanceApi = {
  clockIn: async (location: { lat: number; lng: number; address: string; photoUrl?: string | null }): Promise<ClockInResponse> => {
    try {
      const response = await client.post('/attendance/clock-in', location);
      return {
        success: true,
        message: response.data.status === 'LATE' ? 'เข้างานสาย' : 'ลงเวลาเข้างานสำเร็จ',
        data: response.data,
      };
    } catch (error: any) {
      // ถ้าเป็นข้อผิดพลาดทางธุรกิจ เช่น อยู่ไกลเกินไป ให้ใช้ข้อความจากเซิร์ฟเวอร์
      if (error.response?.data?.message && error.response?.data?.code) {
        return { 
          success: false, 
          message: error.response.data.message,
          code: error.response.data.code,
          distance: error.response?.data?.distance,
          maxRadius: error.response?.data?.maxRadius
        };
      }
      // เน็ตขาด → บอกให้ caller เก็บเข้าคิวออฟไลน์
      if (!error?.response) {
        return {
          success: false,
          message: 'ออฟไลน์อยู่ — บันทึกไว้และจะส่งให้เมื่อกลับมาออนไลน์',
          code: 'OFFLINE',
          offline: true,
        };
      }
      // ไม่อย่างนั้นใช้ตัวจัดการข้อผิดพลาดกลาง
      const errorResult = handleApiError(error, 'ไม่สามารถลงเวลาเข้างานได้');
      return { 
        success: false, 
        message: errorResult.message,
        code: errorResult.code,
      };
    }
  },

  clockOut: async (location: { lat: number; lng: number; address: string; photoUrl?: string | null }): Promise<ClockInResponse> => {
    try {
      const response = await client.post('/attendance/clock-out', location);
      return {
        success: true,
        message: 'ลงเวลาออกงานสำเร็จ',
        data: response.data,
      };
    } catch (error: any) {
      // ถ้าเป็นข้อผิดพลาดทางธุรกิจ เช่น อยู่ไกลเกินไป ให้ใช้ข้อความจากเซิร์ฟเวอร์
      if (error.response?.data?.message && error.response?.data?.code) {
        return { 
          success: false, 
          message: error.response.data.message,
          code: error.response.data.code,
          distance: error.response?.data?.distance,
          maxRadius: error.response?.data?.maxRadius
        };
      }
      // เน็ตขาด → ให้ caller เก็บเข้าคิวออฟไลน์
      if (!error?.response) {
        return {
          success: false,
          message: 'ออฟไลน์อยู่ — บันทึกไว้และจะส่งให้เมื่อกลับมาออนไลน์',
          code: 'OFFLINE',
          offline: true,
        };
      }
      // ไม่อย่างนั้นใช้ตัวจัดการข้อผิดพลาดกลาง
      const errorResult = handleApiError(error, 'ไม่สามารถลงเวลาออกงานได้');
      return { 
        success: false, 
        message: errorResult.message,
        code: errorResult.code,
      };
    }
  },

  getTodayAttendance: async (): Promise<AttendanceRecord | null> => {
    try {
      const response = await client.get('/attendance/today');
      return response.data;
    } catch (error: any) {
      handleApiError(error, 'ไม่สามารถดึงข้อมูลการเข้างานวันนี้ได้');
      return null;
    }
  },

  getHistory: async (): Promise<AttendanceRecord[]> => {
    try {
      const response = await client.get('/attendance/history');
      return response.data;
    } catch (error: any) {
      handleApiError(error, 'ไม่สามารถดึงประวัติการเข้างานได้');
      return [];
    }
  },

  getMonthlyAttendance: async (month: string): Promise<Record<string, any>> => {
    // This logic might need backend support for efficiency, but reusing history for now
    try {
      const response = await client.get('/attendance/history'); // Potentially need ?month= param
      const history: any[] = response.data;
      const result: Record<string, any> = {};

      history.forEach(record => {
        // record.date is "2024-06-01T00:00:00.000Z"
        const dateStr = record.date.split('T')[0];
        result[dateStr] = {
          status: record.status === 'PRESENT' ? 'Ontime' : record.status === 'LATE' ? 'Late' : record.status,
          timeIn: record.clockIn ? new Date(record.clockIn).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false }) : '-',
          timeOut: record.clockOut ? new Date(record.clockOut).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false }) : '-',
        };
      });

      return result;
    } catch (error: any) {
      handleApiError(error, 'ไม่สามารถดึงข้อมูลการเข้างานรายเดือนได้');
      return {};
    }
  },
};
