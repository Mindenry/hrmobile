import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { notificationApi, NotificationItem } from '../../api/notification.api';

interface NotificationState {
  items: NotificationItem[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: NotificationState = {
  items: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
};

export const fetchNotifications = createAsyncThunk(
  'notification/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const data = await notificationApi.getNotifications();
      return data;
    } catch (error) {
      return rejectWithValue('Failed to fetch notifications');
    }
  }
);

export const markRead = createAsyncThunk(
  'notification/markRead',
  async (id: string, { rejectWithValue }) => {
    try {
      await notificationApi.markAsRead(id);
      return id;
    } catch (error) {
      return rejectWithValue('Failed to update notification');
    }
  }
);

export const markAllRead = createAsyncThunk(
  'notification/markAllRead',
  async (_, { rejectWithValue }) => {
    try {
      await notificationApi.markAllAsRead();
      return;
    } catch (error) {
      return rejectWithValue('Failed to update notifications');
    }
  }
);

export const deleteNotification = createAsyncThunk(
  'notification/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await notificationApi.deleteNotification(id);
      return id;
    } catch (error) {
      return rejectWithValue('Failed to delete notification');
    }
  }
);

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        // Only update if data actually changed to prevent unnecessary re-renders
        const newItems = action.payload;
        const itemsChanged = JSON.stringify(state.items) !== JSON.stringify(newItems);
        if (itemsChanged) {
          state.items = newItems;
          state.unreadCount = newItems.filter(i => !i.read).length;
        }
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(markRead.fulfilled, (state, action) => {
        const item = state.items.find(i => i.id === action.payload);
        if (item && !item.read) {
          item.read = true;
          state.unreadCount -= 1;
        }
      })
      .addCase(markAllRead.fulfilled, (state) => {
        state.items.forEach(i => i.read = true);
        state.unreadCount = 0;
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const deletedId = action.payload;
        const deletedItem = state.items.find(i => i.id === deletedId);
        if (deletedItem && !deletedItem.read) {
          state.unreadCount -= 1;
        }
        state.items = state.items.filter(i => i.id !== deletedId);
      });
  },
});

export default notificationSlice.reducer;
