import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from './types';
import { HomeScreen } from '../screens/home/HomeScreen';
import { FaceScanScreen } from '../screens/attendance/FaceScanScreen';
import { ClockInResultScreen } from '../screens/attendance/ClockInResultScreen';
import { theme } from '../utils/theme';
import { LeaveScreen } from '../screens/leave/LeaveScreen';
import { LeaveRequestScreen } from '../screens/leave/LeaveRequestScreen';
import { LeaveDetailScreen } from '../screens/leave/LeaveDetailScreen';
import { LeaveHistoryScreen } from '../screens/leave/LeaveHistoryScreen';
import { OTScreen } from '../screens/ot/OTScreen';
import { OTRequestScreen } from '../screens/ot/OTRequestScreen';
import { AttendanceScreen } from '../screens/attendance/AttendanceScreen';
import { ApprovalScreen } from '../screens/approval/ApprovalScreen';
import { NotificationScreen } from '../screens/notification/NotificationScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
// import { AppointmentsScreen } from '../screens/appointment/AppointmentsScreen';
// import { AppointmentDetailScreen } from '../screens/appointment/AppointmentDetailScreen';
import { ExpenseScreen } from '../screens/expense/ExpenseScreen';
import { CreateExpenseScreen } from '../screens/expense/CreateExpenseScreen';
import { PayslipScreen } from '../screens/payroll/PayslipScreen';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../hooks/redux';

const Tab = createBottomTabNavigator<MainTabParamList>();

import { useLanguage } from '../utils/i18n';

// ... imports

export const MainNavigator = () => {
  const { t, locale } = useLanguage();
  const { user } = useAppSelector(state => state.auth);
  // พนักงานทั่วไปไม่ต้องเห็นแท็บอนุมัติ เพราะไม่มีคิวให้อนุมัติ
  const canApprove = user?.role !== 'EMPLOYEE';

  // Memoize tab options to update when locale changes
  const homeOptions = useMemo(() => ({
    tabBarLabel: t('home'),
    tabBarIcon: ({ color, size }: { color: string; size: number }) => (
      <Ionicons name="home-outline" size={24} color={color} />
    ),
  }), [t, locale]);

  const notificationOptions = useMemo(() => ({
    tabBarLabel: t('notification'),
    tabBarIcon: ({ color, size }: { color: string; size: number }) => (
      <Ionicons name="notifications-outline" size={24} color={color} />
    ),
  }), [t, locale]);

  const approvalOptions = useMemo(() => ({
    tabBarLabel: t('approval'),
    tabBarIcon: ({ color, size }: { color: string; size: number }) => (
      <Ionicons name="checkbox-outline" size={24} color={color} />
    ),
  }), [t, locale]);

  const profileOptions = useMemo(() => ({
    tabBarLabel: t('profile'),
    tabBarIcon: ({ color, size }: { color: string; size: number }) => (
      <Ionicons name="person-outline" size={24} color={color} />
    ),
  }), [t, locale]);

  return (
    <Tab.Navigator
      key={locale} // Force re-render when locale changes
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.custom.neutral[500],
        tabBarStyle: {
          backgroundColor: theme.colors.custom.surface,
          height: 72,
          paddingBottom: 8,
          paddingTop: 8,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.colors.custom.border,
          elevation: 0,
        },
        tabBarLabelStyle: {
          fontFamily: 'Sarabun-Medium',
          fontSize: 11,
          marginTop: 3,
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={homeOptions}
      />
      <Tab.Screen
        name="Notification"
        component={NotificationScreen}
        options={notificationOptions}
      />
      {canApprove && (
        <Tab.Screen
          name="Approval"
          component={ApprovalScreen}
          options={approvalOptions}
        />
      )}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={profileOptions}
      />

      {/* Hidden Screens */}
      {/* ... keep hidden screens as is ... */}

      <Tab.Screen
        name="FaceScan"
        component={FaceScanScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="ClockInResult"
        component={ClockInResultScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="Leave"
        component={LeaveScreen}
        options={{
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="LeaveRequest"
        component={LeaveRequestScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="LeaveDetail"
        component={LeaveDetailScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="LeaveHistory"
        component={LeaveHistoryScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="OT"
        component={OTScreen}
        options={{
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="OTRequest"
        component={OTRequestScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="Attendance"
        component={AttendanceScreen}
        options={{
          tabBarItemStyle: { display: 'none' }
        }}
      />
      {/* <Tab.Screen
        name="Appointments"
        component={AppointmentsScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="AppointmentDetail"
        component={AppointmentDetailScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="CreateAppointment"
        component={AppointmentsScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      /> */}
      <Tab.Screen
        name="Expense"
        component={ExpenseScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="CreateExpense"
        component={CreateExpenseScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="Payslip"
        component={PayslipScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      />
    </Tab.Navigator>
  );
};
