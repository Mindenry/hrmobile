import client from '../services/api/client';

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
      const errorMessage = error.response?.data?.message || 'Clock in failed';
      const errorCode = error.response?.data?.code;
      return { 
        success: false, 
        message: errorMessage,
        code: errorCode,
        distance: error.response?.data?.distance,
        maxRadius: error.response?.data?.maxRadius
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
      const errorMessage = error.response?.data?.message || 'Clock out failed';
      const errorCode = error.response?.data?.code;
      return { 
        success: false, 
        message: errorMessage,
        code: errorCode,
        distance: error.response?.data?.distance,
        maxRadius: error.response?.data?.maxRadius
      };
    }
  },

  getTodayAttendance: async (): Promise<AttendanceRecord | null> => {
    try {
      const response = await client.get('/attendance/today');
      return response.data;
    } catch (error) {
      return null;
    }
  },

  getHistory: async (): Promise<AttendanceRecord[]> => {
    try {
      const response = await client.get('/attendance/history');
      return response.data;
    } catch (error) {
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
    } catch (error) {
      return {};
    }
  },
};
