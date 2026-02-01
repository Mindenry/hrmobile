import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { companyApi, CompanyConfig } from '../../api/company.api';

export interface CompanyState {
  config: CompanyConfig | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: CompanyState = {
  config: null,
  isLoading: false,
  error: null,
};

export const fetchCompanyConfig = createAsyncThunk(
  'company/fetchConfig',
  async (_, { rejectWithValue }) => {
    try {
      const config = await companyApi.getConfig();
      if (!config) {
        return rejectWithValue('Failed to fetch company config');
      }
      return config;
    } catch (error) {
      return rejectWithValue('Failed to fetch company config');
    }
  }
);

export const updateCompanyConfig = createAsyncThunk(
  'company/updateConfig',
  async (config: Partial<CompanyConfig>, { rejectWithValue }) => {
    try {
      const result = await companyApi.updateConfig(config);
      if (!result.success || !result.data) {
        return rejectWithValue('Failed to update company config');
      }
      return result.data;
    } catch (error) {
      return rejectWithValue('Failed to update company config');
    }
  }
);

const companySlice = createSlice({
  name: 'company',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Config
      .addCase(fetchCompanyConfig.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCompanyConfig.fulfilled, (state, action) => {
        state.isLoading = false;
        state.config = action.payload;
      })
      .addCase(fetchCompanyConfig.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update Config
      .addCase(updateCompanyConfig.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateCompanyConfig.fulfilled, (state, action) => {
        state.isLoading = false;
        state.config = action.payload;
      })
      .addCase(updateCompanyConfig.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = companySlice.actions;
export default companySlice.reducer;

