export const authApi = {
  sendOTP: async (identifier: string) => {
    // Mock API call
    return new Promise<{ success: boolean; message: string }>((resolve) => {
      setTimeout(() => {
        resolve({ success: true, message: 'OTP sent successfully' });
      }, 1000);
    });
  },

  verifyOTP: async (identifier: string, otp: string) => {
    // Mock API call
    return new Promise<{ success: boolean; user?: any; token?: string; message?: string }>((resolve, reject) => {
      setTimeout(() => {
        if (otp === '123456') {
          resolve({
            success: true,
            token: 'mock-jwt-token-123456',
            user: {
              id: 'u001',
              firstName: 'Tako',
              lastName: 'Developer',
              email: identifier.includes('@') ? identifier : 'dev@takohr.com',
              phone: identifier.includes('@') ? '0812345678' : identifier,
              position: 'Software Engineer',
              department: 'IT',
            }, 
          });
        } else {
          // Simulate failure
          resolve({ success: false, message: 'Invalid Verification Code' });
        }
      }, 1500);
    });
  },
};

