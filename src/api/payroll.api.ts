import client from '../services/api/client';

export interface Payslip {
  id: number;
  period: string;
  month: number;
  year: number;
  baseSalary: number;
  allowances: number;
  overtime: number;
  overtimeHours: number;
  bonus: number;
  unpaidLeaveDays: number;
  unpaidLeaveDeduction: number;
  absentDays: number;
  lateDeduction: number;
  grossSalary: number;
  socialSecurity: number;
  personalIncomeTax: number;
  netSalary: number;
  status: 'DRAFT' | 'APPROVED' | 'PAID' | string;
  paidAt?: string | null;
  breakdown?: {
    hourlyRate?: number;
    dailyRate?: number;
    overtimeHours?: number;
    unpaidLeaveDays?: number;
    absentDays?: number;
    taxableIncomePerYear?: number;
  } | null;
}

export const payrollApi = {
  getMyPayslips: async (): Promise<Payslip[]> => {
    const response = await client.get('/payroll/my');
    return response.data;
  },
  createShareLink: async (id: number): Promise<{ url: string; expiresIn: number }> => {
    const response = await client.post(`/payroll/${id}/share-link`);
    return response.data;
  },
};
