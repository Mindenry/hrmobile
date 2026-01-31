import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { approvalApi, ApprovalItem } from '../../api/approval.api';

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
      const data = await approvalApi.getApprovals();
      return data;
    } catch (error) {
      return rejectWithValue('Failed to fetch approvals');
    }
  }
);

export const approveApproval = createAsyncThunk(
  'approval/approve',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await approvalApi.approve(id);
      if (response.success) {
        return { id, status: 'Approved' as const };
      }
      return rejectWithValue('Approve failed');
    } catch (error) {
      return rejectWithValue('Network error');
    }
  }
);

export const rejectApproval = createAsyncThunk(
  'approval/reject',
  async ({ id, reason }: { id: string; reason?: string }, { rejectWithValue }) => {
    try {
      const response = await approvalApi.reject(id, reason);
      if (response.success) {
        return { id, status: 'Rejected' as const };
      }
      return rejectWithValue('Reject failed');
    } catch (error) {
      return rejectWithValue('Network error');
    }
  }
);

const approvalSlice = createSlice({
  name: 'approval',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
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
      // Approve
      .addCase(approveApproval.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(approveApproval.fulfilled, (state, action) => {
        state.isLoading = false;
        const item = state.items.find(i => i.id === action.payload.id);
        if (item) {
          item.status = 'Approved';
        }
      })
      .addCase(approveApproval.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Reject
      .addCase(rejectApproval.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(rejectApproval.fulfilled, (state, action) => {
        state.isLoading = false;
        const item = state.items.find(i => i.id === action.payload.id);
        if (item) {
          item.status = 'Rejected';
        }
      })
      .addCase(rejectApproval.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = approvalSlice.actions;
export default approvalSlice.reducer;
