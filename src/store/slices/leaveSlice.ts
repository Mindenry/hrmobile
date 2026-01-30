import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { leaveApi } from '../../api/leave.api';

export interface LeaveType {
  id: string;
  name: string;
  quota: number;
  used: number;
  remaining: number;
  color: string;
}

export interface LeaveRequest {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancel';
  reason: string;
  images?: string[];
  department?: string;
  position?: string;
}

interface LeaveState {
  balances: LeaveType[];
  history: LeaveRequest[];
  isLoading: boolean;
  error: string | null;
}

const initialState: LeaveState = {
  balances: [],
  history: [],
  isLoading: false,
  error: null,
};

// Async Thunks
export const fetchLeaveData = createAsyncThunk(
  'leave/fetchData',
  async (_, { rejectWithValue }) => {
    try {
      const [balances, history] = await Promise.all([
        leaveApi.getBalances(),
        leaveApi.getHistory(),
      ]);
      return { balances, history };
    } catch (error) {
      return rejectWithValue('Failed to load leave data');
    }
  }
);

export const submitLeaveRequest = createAsyncThunk(
  'leave/submitRequest',
  async (data: { type: string; startDate: string; endDate: string; reason: string; images?: string[] }, { rejectWithValue }) => {
    try {
      const response = await leaveApi.submitRequest(data);
      if (response.success) {
        return response.data;
      }
      return rejectWithValue('Submission failed');
    } catch (error) {
      return rejectWithValue('Network error');
    }
  }
);

const leaveSlice = createSlice({
  name: 'leave',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Data
      .addCase(fetchLeaveData.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLeaveData.fulfilled, (state, action) => {
        state.isLoading = false;
        state.balances = action.payload.balances;
        state.history = action.payload.history;
      })
      .addCase(fetchLeaveData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Submit Request
      .addCase(submitLeaveRequest.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(submitLeaveRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.history.unshift(action.payload);
      })
      .addCase(submitLeaveRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = leaveSlice.actions;
export default leaveSlice.reducer;
