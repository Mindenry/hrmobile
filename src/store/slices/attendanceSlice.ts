import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { attendanceApi, AttendanceRecord } from '../../api/attendance.api';
import { offlineClockQueue } from '../../services/offlineQueue';

export interface AttendanceState {
  today: AttendanceRecord | null;
  history: AttendanceRecord[];
  monthlyData: Record<string, any>;
  isLoading: boolean;
  isClockingIn: boolean;
  isClockingOut: boolean;
  error: string | null;
  isClockedIn: boolean;
  clockInTime: string | null;
  clockOutTime: string | null;
  location: { lat: number; lng: number; address: string } | null;
}

const initialState: AttendanceState = {
  today: null,
  history: [],
  monthlyData: {},
  isLoading: false,
  isClockingIn: false,
  isClockingOut: false,
  error: null,
  isClockedIn: false,
  clockInTime: null,
  clockOutTime: null,
  location: null,
};

export const fetchTodayAttendance = createAsyncThunk(
  'attendance/fetchToday',
  async (_, { rejectWithValue }) => {
    try {
      return await attendanceApi.getTodayAttendance();
    } catch (error) {
      return rejectWithValue('Failed to fetch today attendance');
    }
  }
);

export const fetchAttendanceHistory = createAsyncThunk(
  'attendance/fetchHistory',
  async (_, { rejectWithValue }) => {
    try {
      return await attendanceApi.getHistory();
    } catch (error) {
      return rejectWithValue('Failed to fetch attendance history');
    }
  }
);

export const fetchMonthlyAttendance = createAsyncThunk(
  'attendance/fetchMonthly',
  async (month: string, { rejectWithValue }) => {
    try {
      return await attendanceApi.getMonthlyAttendance(month);
    } catch (error) {
      return rejectWithValue('Failed to fetch monthly attendance');
    }
  }
);

export const clockIn = createAsyncThunk(
  'attendance/clockIn',
  async (location: { lat: number; lng: number; address: string; photoUrl?: string | null }, { rejectWithValue }) => {
    try {
      const response = await attendanceApi.clockIn(location);
      if (response.success) {
        return { data: response.data, location };
      }

      // เน็ตขาด → เก็บเข้าคิวแล้วถือว่าสำเร็จในเครื่อง
      if (response.offline) {
        await offlineClockQueue.add('CLOCK_IN', location);
        return { data: undefined, location, queued: true };
      }

      return rejectWithValue({
        message: response.message,
        code: response.code,
        distance: response.distance,
        maxRadius: response.maxRadius
      });
    } catch (error: any) {
      return rejectWithValue({
        message: 'Clock in failed',
        code: 'UNKNOWN_ERROR'
      });
    }
  }
);

export const clockOut = createAsyncThunk(
  'attendance/clockOut',
  async (location: { lat: number; lng: number; address: string; photoUrl?: string | null }, { rejectWithValue }) => {
    try {
      const response = await attendanceApi.clockOut(location);
      if (response.success) {
        return response.data;
      }

      // เน็ตขาด → เก็บเข้าคิวแล้วถือว่าสำเร็จในเครื่อง
      if (response.offline) {
        await offlineClockQueue.add('CLOCK_OUT', location);
        return { queued: true } as any;
      }

      return rejectWithValue({
        message: response.message,
        code: response.code,
        distance: response.distance,
        maxRadius: response.maxRadius
      });
    } catch (error: any) {
      return rejectWithValue({
        message: 'Clock out failed',
        code: 'UNKNOWN_ERROR'
      });
    }
  }
);

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetClockStatus: (state) => {
      state.isClockedIn = false;
      state.clockInTime = null;
      state.clockOutTime = null;
      state.location = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Today
      .addCase(fetchTodayAttendance.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchTodayAttendance.fulfilled, (state, action) => {
        state.isLoading = false;
        state.today = action.payload;
        if (action.payload?.clockIn) {
          state.clockInTime = action.payload.clockIn;
          // User is clocked in only if there's a clockIn time and no clockOut time
          state.isClockedIn = !!action.payload.clockIn && !action.payload.clockOut;
        } else {
          state.clockInTime = null;
          state.isClockedIn = false;
        }
        if (action.payload?.clockOut) {
          state.clockOutTime = action.payload.clockOut;
          // If clockOut exists, user is no longer clocked in
          state.isClockedIn = false;
        } else {
          state.clockOutTime = null;
        }
        if (action.payload?.location) {
          state.location = action.payload.location;
        }
      })
      .addCase(fetchTodayAttendance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch History
      .addCase(fetchAttendanceHistory.fulfilled, (state, action) => {
        state.history = action.payload;
      })
      // Fetch Monthly
      .addCase(fetchMonthlyAttendance.fulfilled, (state, action) => {
        state.monthlyData = action.payload;
      })
      // Clock In
      .addCase(clockIn.pending, (state) => {
        state.isClockingIn = true;
        state.error = null;
      })
      .addCase(clockIn.fulfilled, (state, action) => {
        state.isClockingIn = false;
        state.today = action.payload.data || null;
        state.isClockedIn = true;
        if (action.payload.data?.clockIn) {
          state.clockInTime = action.payload.data.clockIn;
        }
        if (action.payload.location) {
          state.location = action.payload.location;
        }
      })
      .addCase(clockIn.rejected, (state, action) => {
        state.isClockingIn = false;
        state.error = action.payload as string;
      })
      // Clock Out
      .addCase(clockOut.pending, (state) => {
        state.isClockingOut = true;
        state.error = null;
      })
      .addCase(clockOut.fulfilled, (state, action) => {
        state.isClockingOut = false;
        state.today = action.payload || null;
        state.isClockedIn = false;
        if (action.payload?.clockOut) {
          state.clockOutTime = action.payload.clockOut;
        }
      })
      .addCase(clockOut.rejected, (state, action) => {
        state.isClockingOut = false;
        const payload = action.payload as any;
        state.error = payload?.message || 'Clock out failed';
      });
  },
});

export const { clearError, resetClockStatus } = attendanceSlice.actions;
export default attendanceSlice.reducer;
