// HRMobile Mock Data Service
// Central data store consistent with TakoHR Web App

// ==================== TYPES ====================

export interface Employee {
    id: number;
    employeeId: string;
    firstName: string;
    lastName: string;
    firstNameTh: string;
    lastNameTh: string;
    email: string;
    phone: string;
    department: string;
    position: string;
    status: 'Active' | 'Probation' | 'Inactive';
    avatar?: string;
    startDate: string;
    manager?: string;
}

export interface LeaveType {
    id: string;
    name: string;
    nameTh: string;
    quota: number;
    used: number;
    remaining: number;
    color: string;
    icon: string;
}

export interface LeaveRequest {
    id: string;
    employeeId: number;
    type: string;
    typeTh: string;
    startDate: string;
    endDate: string;
    startSession?: 'Morning' | 'Afternoon';
    endSession?: 'Morning' | 'Afternoon';
    days: number;
    status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
    reason: string;
    attachments?: string[];
    submittedAt: string;
    approvedBy?: string;
    approvedAt?: string;
}

export interface Attendance {
    id: number;
    employeeId: number;
    date: string;
    clockIn?: string;
    clockOut?: string;
    status: 'Present' | 'Late' | 'Absent' | 'Leave' | 'Holiday';
    location?: {
        lat: number;
        lng: number;
        address: string;
    };
    workHours?: number;
    overtime?: number;
}

export interface Approval {
    id: string;
    type: 'Leave' | 'OT' | 'Makeup' | 'ClockOut';
    typeTh: string;
    applicationType: string;
    employeeId: string;
    employeeName: string;
    department: string;
    title: string;
    description: string;
    startDate: string;
    endDate: string;
    startSession?: string;
    endSession?: string;
    submittedAt: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    leaveType?: string;
}

export interface Notification {
    id: string;
    type: 'leave' | 'approval' | 'attendance' | 'announcement' | 'ot';
    title: string;
    titleTh: string;
    message: string;
    messageTh: string;
    timestamp: string;
    read: boolean;
    actionUrl?: string;
    relatedId?: string;
}

export interface OTRequest {
    id: string;
    employeeId: number;
    date: string;
    startTime: string;
    endTime: string;
    hours: number;
    type: 'Weekday' | 'Weekend' | 'Holiday';
    typeTh: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    submittedAt: string;
}

export interface News {
    id: number;
    title: string;
    titleTh: string;
    content: string;
    contentTh: string;
    type: 'General' | 'Important' | 'Urgent';
    date: string;
    pinned: boolean;
}

export interface PayrollDocument {
    id: string;
    period: string;
    year: number;
    month: number;
    fileName: string;
    fileUrl: string;
    documentType: 'payslip' | 'tax' | 'bonus';
    generatedAt: string;
}

// ==================== MOCK DATA ====================

// Current logged-in user
export const currentUser: Employee = {
    id: 1,
    employeeId: 'EMP-001',
    firstName: 'John',
    lastName: 'Doe',
    firstNameTh: 'จอห์น',
    lastNameTh: 'โด',
    email: 'john.doe@company.com',
    phone: '0812345678',
    department: 'Software Development',
    position: 'Senior Developer',
    status: 'Active',
    startDate: '2024-06-01',
    manager: 'Jane Smith',
};

export const leaveTypes: LeaveType[] = [
    {
        id: 'sick',
        name: 'Sick Leave',
        nameTh: 'ลาป่วย',
        quota: 30,
        used: 5,
        remaining: 25,
        color: '#3B7A73',
        icon: 'medkit-outline',
    },
    {
        id: 'annual',
        name: 'Annual Leave',
        nameTh: 'ลาพักร้อน',
        quota: 12,
        used: 6,
        remaining: 6,
        color: '#E87A41',
        icon: 'sunny-outline',
    },
    {
        id: 'business',
        name: 'Business Leave',
        nameTh: 'ลากิจ',
        quota: 5,
        used: 2,
        remaining: 3,
        color: '#2D3E50',
        icon: 'briefcase-outline',
    },
    {
        id: 'personal',
        name: 'Personal Leave',
        nameTh: 'ลากิจส่วนตัว',
        quota: 3,
        used: 1,
        remaining: 2,
        color: '#6B7280',
        icon: 'person-outline',
    },
];

export const leaveRequests: LeaveRequest[] = [
    {
        id: 'LR001',
        employeeId: 1,
        type: 'Sick Leave',
        typeTh: 'ลาป่วย',
        startDate: '2026-02-06',
        endDate: '2026-02-06',
        days: 1,
        status: 'Pending',
        reason: 'ไม่สบาย มีไข้',
        submittedAt: '2026-01-30T06:15:00',
    },
    {
        id: 'LR002',
        employeeId: 1,
        type: 'Annual Leave',
        typeTh: 'ลาพักร้อน',
        startDate: '2026-02-10',
        endDate: '2026-02-12',
        days: 3,
        status: 'Approved',
        reason: 'พักผ่อนกับครอบครัว',
        submittedAt: '2026-01-25T10:00:00',
        approvedBy: 'Jane Smith',
        approvedAt: '2026-01-26T09:00:00',
    },
    {
        id: 'LR003',
        employeeId: 1,
        type: 'Business Leave',
        typeTh: 'ลากิจ',
        startDate: '2026-01-20',
        endDate: '2026-01-20',
        days: 1,
        status: 'Approved',
        reason: 'ประชุมที่หน่วยงานราชการ',
        submittedAt: '2026-01-18T08:00:00',
        approvedBy: 'Jane Smith',
        approvedAt: '2026-01-18T14:00:00',
    },
    {
        id: 'LR004',
        employeeId: 1,
        type: 'Sick Leave',
        typeTh: 'ลาป่วย',
        startDate: '2026-01-15',
        endDate: '2026-01-16',
        days: 2,
        status: 'Rejected',
        reason: 'ปวดหัวอย่างรุนแรง',
        submittedAt: '2026-01-14T07:00:00',
    },
];

export const attendanceRecords: Attendance[] = [
    {
        id: 1,
        employeeId: 1,
        date: '2026-01-31',
        clockIn: '08:45',
        clockOut: '17:30',
        status: 'Present',
        location: { lat: 13.7563, lng: 100.5018, address: 'สำนักงานใหญ่' },
        workHours: 8.75,
    },
    {
        id: 2,
        employeeId: 1,
        date: '2026-01-30',
        clockIn: '09:15',
        clockOut: '18:00',
        status: 'Late',
        location: { lat: 13.7563, lng: 100.5018, address: 'สำนักงานใหญ่' },
        workHours: 8.75,
    },
    {
        id: 3,
        employeeId: 1,
        date: '2026-01-29',
        clockIn: '08:30',
        clockOut: '17:00',
        status: 'Present',
        location: { lat: 13.7563, lng: 100.5018, address: 'สำนักงานใหญ่' },
        workHours: 8.5,
    },
    {
        id: 4,
        employeeId: 1,
        date: '2026-01-28',
        status: 'Leave',
    },
    {
        id: 5,
        employeeId: 1,
        date: '2026-01-27',
        clockIn: '08:50',
        clockOut: '17:15',
        status: 'Present',
        location: { lat: 13.7563, lng: 100.5018, address: 'สำนักงานใหญ่' },
        workHours: 8.4,
    },
];

export const approvals: Approval[] = [
    {
        id: 'APR001',
        type: 'Leave',
        typeTh: 'ลา',
        applicationType: 'Leave Application',
        employeeId: 'A298',
        employeeName: 'ศิวภัทร กรุงศรีเดชา',
        department: 'Marketing',
        title: 'Sick Leave Request',
        description: 'ลาป่วย 1 วัน',
        startDate: '2026-02-06',
        endDate: '2026-02-06',
        submittedAt: '2026-01-30T06:15:00',
        status: 'Pending',
        leaveType: 'Sick leave',
    },
    {
        id: 'APR002',
        type: 'Leave',
        typeTh: 'ลา',
        applicationType: 'Leave Application',
        employeeId: 'A301',
        employeeName: 'ศิวภัทร วิทูรตันจิราการ',
        department: 'Sales',
        title: 'Business Leave Request',
        description: 'ลากิจ 1.5 วัน',
        startDate: '2026-02-06',
        endDate: '2026-02-07',
        startSession: 'Afternoon',
        endSession: 'Morning',
        submittedAt: '2026-01-30T13:14:00',
        status: 'Pending',
        leaveType: 'Business leave',
    },
    {
        id: 'APR003',
        type: 'Makeup',
        typeTh: 'ลืมลงเวลา',
        applicationType: 'Makeup Request',
        employeeId: 'A309',
        employeeName: 'พัฒน์ วัฒนศักดิ์มนตรี',
        department: 'IT',
        title: 'Clock Out Makeup',
        description: 'ลืมบันทึกเวลาออก',
        startDate: '2026-01-28',
        endDate: '2026-01-28',
        submittedAt: '2026-01-29T09:13:00',
        status: 'Pending',
        leaveType: 'Clock Out',
    },
    {
        id: 'APR004',
        type: 'OT',
        typeTh: 'โอที',
        applicationType: 'Overtime Application',
        employeeId: 'A313',
        employeeName: 'พิรัญ ชนะสมบัติ',
        department: 'Operations',
        title: 'OT On Holiday',
        description: 'ทำงานล่วงเวลาวันหยุด 4 ชั่วโมง',
        startDate: '2026-01-28',
        endDate: '2026-01-28',
        submittedAt: '2026-01-29T09:13:00',
        status: 'Pending',
        leaveType: 'OT On holiday',
    },
    {
        id: 'APR005',
        type: 'Leave',
        typeTh: 'ลา',
        applicationType: 'Leave Application',
        employeeId: 'A320',
        employeeName: 'สมชาย ใจดี',
        department: 'HR',
        title: 'Annual Leave Request',
        description: 'ลาพักร้อน 3 วัน',
        startDate: '2026-02-10',
        endDate: '2026-02-12',
        submittedAt: '2026-01-28T10:00:00',
        status: 'Pending',
        leaveType: 'Annual leave',
    },
];

export const notifications: Notification[] = [
    {
        id: 'N001',
        type: 'approval',
        title: 'Leave Approved',
        titleTh: 'อนุมัติการลาแล้ว',
        message: 'Your annual leave request for Feb 10-12 has been approved.',
        messageTh: 'คำขอลาพักร้อนวันที่ 10-12 ก.พ. ได้รับการอนุมัติแล้ว',
        timestamp: '2026-01-26T09:00:00',
        read: false,
        relatedId: 'LR002',
    },
    {
        id: 'N002',
        type: 'announcement',
        title: 'Company Holiday',
        titleTh: 'วันหยุดบริษัท',
        message: 'Company will be closed on Feb 14 for Valentine\'s Day celebration.',
        messageTh: 'บริษัทหยุดวันที่ 14 ก.พ. เนื่องในวันวาเลนไทน์',
        timestamp: '2026-01-25T10:00:00',
        read: true,
    },
    {
        id: 'N003',
        type: 'attendance',
        title: 'Late Clock-in',
        titleTh: 'เข้างานสาย',
        message: 'You clocked in late yesterday at 09:15.',
        messageTh: 'คุณเข้างานสายเมื่อวาน เวลา 09:15',
        timestamp: '2026-01-30T09:30:00',
        read: false,
    },
    {
        id: 'N004',
        type: 'leave',
        title: 'Leave Request Pending',
        titleTh: 'รอการอนุมัติลา',
        message: 'Your sick leave request is pending approval.',
        messageTh: 'คำขอลาป่วยของคุณรอการอนุมัติ',
        timestamp: '2026-01-30T06:20:00',
        read: false,
        relatedId: 'LR001',
    },
    {
        id: 'N005',
        type: 'ot',
        title: 'OT Approved',
        titleTh: 'อนุมัติ OT แล้ว',
        message: 'Your overtime request for Jan 25 has been approved.',
        messageTh: 'คำขอ OT วันที่ 25 ม.ค. ได้รับการอนุมัติแล้ว',
        timestamp: '2026-01-24T14:00:00',
        read: true,
    },
];

export const otRequests: OTRequest[] = [
    {
        id: 'OT001',
        employeeId: 1,
        date: '2026-01-25',
        startTime: '18:00',
        endTime: '21:00',
        hours: 3,
        type: 'Weekday',
        typeTh: 'วันธรรมดา',
        reason: 'เร่งงานส่งลูกค้า',
        status: 'Approved',
        submittedAt: '2026-01-24T10:00:00',
    },
    {
        id: 'OT002',
        employeeId: 1,
        date: '2026-01-28',
        startTime: '09:00',
        endTime: '13:00',
        hours: 4,
        type: 'Weekend',
        typeTh: 'วันหยุดสุดสัปดาห์',
        reason: 'Deploy ระบบใหม่',
        status: 'Pending',
        submittedAt: '2026-01-27T16:00:00',
    },
];

export const news: News[] = [
    {
        id: 1,
        title: 'Annual Company Party',
        titleTh: 'งานเลี้ยงประจำปี',
        content: 'Join us for the annual company party on February 28th at Grand Hyatt Hotel.',
        contentTh: 'เชิญร่วมงานเลี้ยงประจำปีวันที่ 28 กุมภาพันธ์ ที่โรงแรมแกรนด์ ไฮแอท',
        type: 'Important',
        date: '2026-01-20',
        pinned: true,
    },
    {
        id: 2,
        title: 'New Leave Policy',
        titleTh: 'นโยบายการลาใหม่',
        content: 'Starting February, all leave requests must be submitted 3 days in advance.',
        contentTh: 'ตั้งแต่เดือนกุมภาพันธ์ ต้องส่งคำขอลาล่วงหน้า 3 วัน',
        type: 'Urgent',
        date: '2026-01-28',
        pinned: true,
    },
    {
        id: 3,
        title: 'Training Schedule',
        titleTh: 'ตารางอบรม',
        content: 'Check the training schedule for Q1 2026 on the HR portal.',
        contentTh: 'ดูตารางอบรมประจำ Q1 2026 ได้ที่พอร์ทัล HR',
        type: 'General',
        date: '2026-01-15',
        pinned: false,
    },
];

// ==================== MOCK FUNCTIONS ====================

// Simulate async API calls
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Leave Functions
export const getLeaveBalances = async (): Promise<LeaveType[]> => {
    await delay(300);
    return leaveTypes;
};

export const getLeaveHistory = async (): Promise<LeaveRequest[]> => {
    await delay(300);
    return leaveRequests;
};

export const submitLeave = async (data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
    await delay(500);
    const newRequest: LeaveRequest = {
        id: `LR${Date.now()}`,
        employeeId: 1,
        type: data.type || 'Annual Leave',
        typeTh: data.typeTh || 'ลาพักร้อน',
        startDate: data.startDate || new Date().toISOString().split('T')[0],
        endDate: data.endDate || new Date().toISOString().split('T')[0],
        days: data.days || 1,
        status: 'Pending',
        reason: data.reason || '',
        submittedAt: new Date().toISOString(),
    };
    leaveRequests.unshift(newRequest);

    // Add notification
    notifications.unshift({
        id: `N${Date.now()}`,
        type: 'leave',
        title: 'Leave Request Submitted',
        titleTh: 'ส่งคำขอลาแล้ว',
        message: `Your ${newRequest.type} request has been submitted.`,
        messageTh: `คำขอ${newRequest.typeTh}ของคุณถูกส่งแล้ว`,
        timestamp: new Date().toISOString(),
        read: false,
        relatedId: newRequest.id,
    });

    return newRequest;
};

export const cancelLeave = async (id: string): Promise<void> => {
    await delay(300);
    const request = leaveRequests.find(r => r.id === id);
    if (request) {
        request.status = 'Cancelled';
    }
};

// Attendance Functions
export const getTodayAttendance = async (): Promise<Attendance | null> => {
    await delay(200);
    const today = new Date().toISOString().split('T')[0];
    return attendanceRecords.find(a => a.date === today) || null;
};

export const getAttendanceHistory = async (): Promise<Attendance[]> => {
    await delay(300);
    return attendanceRecords;
};

export const clockIn = async (location: { lat: number; lng: number; address: string }): Promise<Attendance> => {
    await delay(500);
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const isLate = now.getHours() >= 9;

    const newRecord: Attendance = {
        id: Date.now(),
        employeeId: 1,
        date: today,
        clockIn: timeStr,
        status: isLate ? 'Late' : 'Present',
        location,
    };

    attendanceRecords.unshift(newRecord);
    return newRecord;
};

export const clockOut = async (): Promise<Attendance | null> => {
    await delay(500);
    const today = new Date().toISOString().split('T')[0];
    const record = attendanceRecords.find(a => a.date === today);

    if (record) {
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        record.clockOut = timeStr;

        // Calculate work hours
        if (record.clockIn) {
            const [inH, inM] = record.clockIn.split(':').map(Number);
            const inMinutes = inH * 60 + inM;
            const outMinutes = now.getHours() * 60 + now.getMinutes();
            record.workHours = Math.round((outMinutes - inMinutes) / 60 * 100) / 100;
        }
    }

    return record || null;
};

// Approval Functions
export const getApprovals = async (): Promise<Approval[]> => {
    await delay(300);
    return approvals;
};

export const approveRequest = async (id: string): Promise<Approval | null> => {
    await delay(500);
    const approval = approvals.find(a => a.id === id);
    if (approval) {
        approval.status = 'Approved';

        // Add notification
        notifications.unshift({
            id: `N${Date.now()}`,
            type: 'approval',
            title: 'Request Approved',
            titleTh: 'อนุมัติคำขอแล้ว',
            message: `${approval.applicationType} has been approved.`,
            messageTh: `${approval.typeTh}ได้รับการอนุมัติแล้ว`,
            timestamp: new Date().toISOString(),
            read: false,
            relatedId: id,
        });
    }
    return approval || null;
};

export const rejectRequest = async (id: string, reason?: string): Promise<Approval | null> => {
    await delay(500);
    const approval = approvals.find(a => a.id === id);
    if (approval) {
        approval.status = 'Rejected';

        // Add notification
        notifications.unshift({
            id: `N${Date.now()}`,
            type: 'approval',
            title: 'Request Rejected',
            titleTh: 'ไม่อนุมัติคำขอ',
            message: `${approval.applicationType} has been rejected.`,
            messageTh: `${approval.typeTh}ไม่ได้รับการอนุมัติ`,
            timestamp: new Date().toISOString(),
            read: false,
            relatedId: id,
        });
    }
    return approval || null;
};

// Notification Functions
export const getNotifications = async (): Promise<Notification[]> => {
    await delay(200);
    return notifications;
};

export const markNotificationRead = async (id: string): Promise<void> => {
    await delay(100);
    const notification = notifications.find(n => n.id === id);
    if (notification) {
        notification.read = true;
    }
};

export const markAllNotificationsRead = async (): Promise<void> => {
    await delay(200);
    notifications.forEach(n => n.read = true);
};

export const getUnreadCount = (): number => {
    return notifications.filter(n => !n.read).length;
};

// OT Functions
export const getOTHistory = async (): Promise<OTRequest[]> => {
    await delay(300);
    return otRequests;
};

export const submitOT = async (data: Partial<OTRequest>): Promise<OTRequest> => {
    await delay(500);
    const newRequest: OTRequest = {
        id: `OT${Date.now()}`,
        employeeId: 1,
        date: data.date || new Date().toISOString().split('T')[0],
        startTime: data.startTime || '18:00',
        endTime: data.endTime || '21:00',
        hours: data.hours || 3,
        type: data.type || 'Weekday',
        typeTh: data.typeTh || 'วันธรรมดา',
        reason: data.reason || '',
        status: 'Pending',
        submittedAt: new Date().toISOString(),
    };
    otRequests.unshift(newRequest);

    // Add notification
    notifications.unshift({
        id: `N${Date.now()}`,
        type: 'ot',
        title: 'OT Request Submitted',
        titleTh: 'ส่งคำขอ OT แล้ว',
        message: `Your OT request for ${newRequest.date} has been submitted.`,
        messageTh: `คำขอ OT วันที่ ${newRequest.date} ถูกส่งแล้ว`,
        timestamp: new Date().toISOString(),
        read: false,
        relatedId: newRequest.id,
    });

    return newRequest;
};

// News Functions
export const getNews = async (): Promise<News[]> => {
    await delay(200);
    return news;
};

export const getPinnedNews = async (): Promise<News[]> => {
    await delay(200);
    return news.filter(n => n.pinned);
};

// Payroll Data
export const payrollDocuments: PayrollDocument[] = [
    {
        id: 'PAY001',
        period: 'FEB-25',
        year: 2025,
        month: 2,
        fileName: '00001234_FEB_2025.pdf',
        fileUrl: 'https://example.com/payroll/00001234_FEB_2025.pdf',
        documentType: 'payslip',
        generatedAt: '2025-02-28',
    },
    {
        id: 'PAY002',
        period: 'JAN-25',
        year: 2025,
        month: 1,
        fileName: '00001234_JAN_2025.pdf',
        fileUrl: 'https://example.com/payroll/00001234_JAN_2025.pdf',
        documentType: 'payslip',
        generatedAt: '2025-01-31',
    },
    {
        id: 'PAY003',
        period: 'DEC-24',
        year: 2024,
        month: 12,
        fileName: '00001234_DEC_2024.pdf',
        fileUrl: 'https://example.com/payroll/00001234_DEC_2024.pdf',
        documentType: 'payslip',
        generatedAt: '2024-12-31',
    },
    {
        id: 'PAY004',
        period: 'NOV-24',
        year: 2024,
        month: 11,
        fileName: '00001234_NOV_2024.pdf',
        fileUrl: 'https://example.com/payroll/00001234_NOV_2024.pdf',
        documentType: 'payslip',
        generatedAt: '2024-11-30',
    },
    {
        id: 'PAY005',
        period: 'OCT-24',
        year: 2024,
        month: 10,
        fileName: '00001234_OCT_2024.pdf',
        fileUrl: 'https://example.com/payroll/00001234_OCT_2024.pdf',
        documentType: 'payslip',
        generatedAt: '2024-10-31',
    },
    {
        id: 'PAY006',
        period: 'SEP-24',
        year: 2024,
        month: 9,
        fileName: '00001234_SEP_2024.pdf',
        fileUrl: 'https://example.com/payroll/00001234_SEP_2024.pdf',
        documentType: 'payslip',
        generatedAt: '2024-09-30',
    },
    {
        id: 'PAY007',
        period: 'AUG-24',
        year: 2024,
        month: 8,
        fileName: '00001234_AUG_2024.pdf',
        fileUrl: 'https://example.com/payroll/00001234_AUG_2024.pdf',
        documentType: 'payslip',
        generatedAt: '2024-08-31',
    },
    {
        id: 'PAY008',
        period: 'JUL-24',
        year: 2024,
        month: 7,
        fileName: '00001234_JUL_2024.pdf',
        fileUrl: 'https://example.com/payroll/00001234_JUL_2024.pdf',
        documentType: 'payslip',
        generatedAt: '2024-07-31',
    },
];

// Payroll Functions
export const getPayrollDocuments = async (): Promise<PayrollDocument[]> => {
    await delay(300);
    return payrollDocuments;
};
