export type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
  OTPVerification: { identifier: string };
  PendingApproval: { email: string; phone: string };
  AcceptInvite: undefined;
  CompleteInvite: { email: string };
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Attendance: undefined;
  LocationCheck: { mode: 'CLOCK_IN' | 'CLOCK_OUT' } | undefined;
  FaceScan: { mode: 'CLOCK_IN' | 'CLOCK_OUT'; note?: string } | undefined;
  ClockInResult: { success: boolean; message: string; time: string; imageUri?: string };
  Leave: undefined;
  LeaveRequest: { leaveType?: string } | undefined;
  LeaveDetail: { leaveId: string };
  LeaveHistory: undefined;
  OT: undefined;
  OTRequest: undefined;
  Approval: undefined;
  Notification: undefined;
  Profile: undefined;
  Appointments: undefined;
  AppointmentDetail: { id: number };
  CreateAppointment: undefined;
  Expense: undefined;
  CreateExpense: undefined;
  Payslip: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};
