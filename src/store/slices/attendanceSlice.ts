import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { attendanceApi } from '../../api/attendance.api';

interface LocationData {
  latitude: number;
  longitude: number;
  address: string;
}

interface AttendanceState {
  isClockedIn: boolean;
  clockInTime: string | null;
  clockOutTime: string | null;
  location: LocationData | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AttendanceState = {
  isClockedIn: false,
  clockInTime: null,
  clockOutTime: null,
  location: null,
  isLoading: false,
  error: null,
};

// Async Thunk
export const clockIn = createAsyncThunk(
  'attendance/clockIn',
  async ({ time, location }: { time: string; location: LocationData }, { rejectWithValue }) => {
    try {
      const response = await attendanceApi.clockIn({ time, location }) as { success: boolean, message: string };
      
      if (response.success) {
        return { time, location, message: response.message };
      }
      return rejectWithValue('Clock in failed');
    } catch (error) {
      return rejectWithValue('Network error');
    }
  }
);

export const clockOut = createAsyncThunk(
  'attendance/clockOut',
  async ({ time, location }: { time: string; location: LocationData }, { rejectWithValue }) => {
    try {
      const response = await attendanceApi.clockOut({ time, location }) as { success: boolean, message: string };
      
      if (response.success) {
        return { time, message: response.message };
      }
      return rejectWithValue('Clock out failed');
    } catch (error) {
      return rejectWithValue('Network error');
    }
  }
);

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Clock In
      .addCase(clockIn.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(clockIn.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isClockedIn = true;
        state.clockInTime = action.payload.time;
        state.location = action.payload.location;
      })
      .addCase(clockIn.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Clock Out
      .addCase(clockOut.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(clockOut.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isClockedIn = false;
        state.clockOutTime = action.payload.time;
      })
      .addCase(clockOut.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setLoading, setError } = attendanceSlice.actions;
export default attendanceSlice.reducer;
