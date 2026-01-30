import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { approvalApi } from '../../api/approval.api';

export interface ApprovalItem {
  id: string;
  employeeName: string;
  type: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

interface ApprovalState {
  items: ApprovalItem[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ApprovalState = {
  items: [],
  isLoading: false,
  error: null,
};

export const fetchApprovals = createAsyncThunk(
  'approval/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const data = await approvalApi.getPendingApprovals();
      return data;
    } catch (error) {
      return rejectWithValue('Failed to fetch approvals');
    }
  }
);

export const actionApproval = createAsyncThunk(
  'approval/action',
  async ({ id, action }: { id: string; action: 'Approved' | 'Rejected' }, { rejectWithValue }) => {
    try {
      const response = await approvalApi.actionRequest(id, action);
      if (response.success) {
        return { id, status: response.status };
      }
      return rejectWithValue('Action failed');
    } catch (error) {
      return rejectWithValue('Network error');
    }
  }
);

const approvalSlice = createSlice({
  name: 'approval',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchApprovals.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchApprovals.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchApprovals.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Action
      .addCase(actionApproval.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(actionApproval.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = state.items.filter(item => item.id !== action.payload.id);
      })
      .addCase(actionApproval.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export default approvalSlice.reducer;
