import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from './types';
import { HomeScreen } from '../screens/home/HomeScreen';
import { FaceScanScreen } from '../screens/attendance/FaceScanScreen';
import { ClockInResultScreen } from '../screens/attendance/ClockInResultScreen';
import { LocationCheckScreen } from '../screens/attendance/LocationCheckScreen';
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
import { PayrollScreen } from '../screens/payroll/PayrollScreen';
import { Ionicons } from '@expo/vector-icons';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: 'white',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.6)',
        tabBarStyle: {
          backgroundColor: theme.colors.primary,
          height: 80,
          paddingBottom: 16,
          paddingTop: 12,
          borderTopWidth: 0,
          elevation: 0,
        },
        tabBarLabelStyle: {
          fontFamily: 'Sarabun-Medium',
          fontSize: 11,
          marginTop: 4,
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Clock-In',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="location-outline" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Notification"
        component={NotificationScreen}
        options={{
          tabBarLabel: 'Notification',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="notifications-outline" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Approval"
        component={ApprovalScreen}
        options={{
          tabBarLabel: 'Approval',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="checkbox-outline" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={24} color={color} />
          ),
        }}
      />

      {/* Hidden Screens */}
      <Tab.Screen
        name="LocationCheck"
        component={LocationCheckScreen}
        options={{
          tabBarStyle: { display: 'none' },
          tabBarItemStyle: { display: 'none' }
        }}
      />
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
      <Tab.Screen
        name="Payroll"
        component={PayrollScreen}
        options={{
          tabBarItemStyle: { display: 'none' }
        }}
      />
    </Tab.Navigator>
  );
};
