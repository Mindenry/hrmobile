import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { leaveApi } from '../../api/leave.api';

// Export types for use in other components
export interface LeaveType {
  id: string;
  name: string;
  nameTh?: string;
  quota: number;
  used: number;
  remaining: number;
  color: string;
  icon?: string;
}

export interface LeaveRequest {
  id: string;
  type: string;
  typeTh?: string;
  startDate: string;
  endDate: string;
  days?: number;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
  reason: string;
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  department?: string;
  position?: string;
}

interface LeaveState {
  balances: LeaveType[];
  history: LeaveRequest[];
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  submitSuccess: boolean;
}

const initialState: LeaveState = {
  balances: [],
  history: [],
  isLoading: false,
  isSubmitting: false,
  error: null,
  submitSuccess: false,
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
  async (data: {
    type: string;
    typeTh?: string;
    startDate: string;
    endDate: string;
    days?: number;
    reason: string;
  }, { rejectWithValue }) => {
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

export const cancelLeaveRequest = createAsyncThunk(
  'leave/cancelRequest',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await leaveApi.cancelRequest(id);
      if (response.success) {
        return id;
      }
      return rejectWithValue('Cancel failed');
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
    },
    clearSubmitSuccess: (state) => {
      state.submitSuccess = false;
    },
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
        state.history = action.payload.history as LeaveRequest[];
      })
      .addCase(fetchLeaveData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Submit Request
      .addCase(submitLeaveRequest.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
        state.submitSuccess = false;
      })
      .addCase(submitLeaveRequest.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.submitSuccess = true;
        state.history.unshift(action.payload as LeaveRequest);
      })
      .addCase(submitLeaveRequest.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload as string;
      })
      // Cancel Request
      .addCase(cancelLeaveRequest.fulfilled, (state, action) => {
        const item = state.history.find(h => h.id === action.payload);
        if (item) {
          item.status = 'Cancelled';
        }
      });
  },
});

export const { clearError, clearSubmitSuccess } = leaveSlice.actions;
export default leaveSlice.reducer;
