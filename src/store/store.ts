import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

import authReducer from './slices/authSlice';
import attendanceReducer from './slices/attendanceSlice';
import leaveReducer from './slices/leaveSlice';
import approvalReducer from './slices/approvalSlice';
import notificationReducer from './slices/notificationSlice';
import companyReducer from './slices/companySlice';
import { injectStore } from '../services/api/client';

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['auth', 'attendance', 'leave', 'approval', 'notification', 'company'],
};

const rootReducer = combineReducers({
  auth: authReducer,
  attendance: attendanceReducer,
  leave: leaveReducer,
  approval: approvalReducer,
  notification: notificationReducer,
  company: companyReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // state มี notification และ attendance ที่โตได้เรื่อย ๆ
      // การตรวจ immutable ทุก action จึงกินเวลาและขึ้น warning โดยไม่ช่วยอะไรในแอปนี้
      immutableCheck: false,
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

// Inject store into API client to break circular dependency
injectStore(store);

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
