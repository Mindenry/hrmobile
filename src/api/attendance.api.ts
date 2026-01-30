export const attendanceApi = {
  clockIn: async (data: any) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, message: 'Clocked In Successfully' });
      }, 2000);
    });
  },
  clockOut: async (data: any) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, message: 'Clocked Out Successfully' });
      }, 2000);
    });
  },
  getMonthlyAttendance: async (month: string) => {
    return new Promise<any>((resolve) => {
      setTimeout(() => {
        // Mock data for the calendar
        resolve({
          '2026-01-05': { status: 'Ontime', timeIn: '08:25', timeOut: '17:30' },
          '2026-01-06': { status: 'Ontime', timeIn: '08:28', timeOut: '17:35' },
          '2026-01-07': { status: 'Late', timeIn: '08:45', timeOut: '17:30' },
          '2026-01-08': { status: 'Absent', timeIn: '-', timeOut: '-' },
          '2026-01-09': { status: 'Global Leave', timeIn: '-', timeOut: '-' },
          '2026-01-12': { status: 'Ontime', timeIn: '08:20', timeOut: '17:30' },
          '2026-03-16': { status: 'Ontime', timeIn: '08:30', timeOut: '--:--' }, // Today roughly 
        });
      }, 1000);
    });
  },
};
