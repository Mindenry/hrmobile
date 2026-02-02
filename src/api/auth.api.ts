import client from '../services/api/client';
import { handleApiError } from '../utils/apiErrorHandler';
import { API_URL } from '../config';

export const authApi = {
  login: async (email: string, password: string) => {
    try {
      const response = await client.post('/auth/login', { email, password });
      const user = response.data.user;
      
      // Fix profileImage URL if it contains localhost (for mobile compatibility)
      if (user?.profileImage && typeof user.profileImage === 'string') {
        // Replace localhost with actual server IP from config
        if (user.profileImage.includes('localhost') || user.profileImage.includes('127.0.0.1')) {
          const baseUrl = API_URL.replace('/api', '');
          user.profileImage = user.profileImage.replace(/https?:\/\/localhost:\d+/, baseUrl);
          user.profileImage = user.profileImage.replace(/https?:\/\/127\.0\.0\.1:\d+/, baseUrl);
          console.log('Fixed profileImage URL from localhost to:', user.profileImage);
        }
      }
      
      return {
        success: true,
        user: user,
        token: response.data.token,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  },

  getMe: async () => {
    try {
      const response = await client.get('/auth/me');
      const user = response.data.user || response.data;
      
      // Fix profileImage URL if it contains localhost (for mobile compatibility)
      if (user?.profileImage && typeof user.profileImage === 'string') {
        // Replace localhost with actual server IP from config
        if (user.profileImage.includes('localhost') || user.profileImage.includes('127.0.0.1')) {
          const baseUrl = API_URL.replace('/api', '');
          user.profileImage = user.profileImage.replace(/https?:\/\/localhost:\d+/, baseUrl);
          user.profileImage = user.profileImage.replace(/https?:\/\/127\.0\.0\.1:\d+/, baseUrl);
          console.log('Fixed profileImage URL from localhost to:', user.profileImage);
        }
      }
      
      return {
        success: true,
        user: user,
      };
    } catch (error: any) {
      console.error('GetMe error:', error);
      const errorResult = handleApiError(error, 'ไม่สามารถดึงข้อมูลผู้ใช้ได้');
      return {
        success: false,
        message: errorResult.message,
      };
    }
  },

  register: async (data: any) => {
    try {
      const response = await client.post('/auth/register', data);
      return {
        success: true,
        user: response.data.user,
        token: response.data.token,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    }
  },

  verifyInviteEmail: async (email: string) => {
    try {
      console.log('Verifying invite email:', email);
      console.log('API URL:', client.defaults.baseURL);
      
      const response = await client.post('/auth/invite/verify', { email }, {
        timeout: 15000, // 15 seconds
      });
      
      console.log('Verify invite response:', response.data);
      
      if (response.data.success) {
        return {
          success: true,
          email: response.data.email,
          invitedBy: response.data.invitedBy,
          expiresAt: response.data.expiresAt,
        };
      } else {
        return {
          success: false,
          message: response.data.message || 'ไม่พบคำเชิญสำหรับอีเมลนี้',
        };
      }
    } catch (error: any) {
      console.error('Verify invite error:', error);
      console.error('Error details:', {
        code: error.code,
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      
      // Handle different error types
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        return {
          success: false,
          message: 'การเชื่อมต่อหมดเวลา กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ตและลองใหม่อีกครั้ง',
        };
      }
      
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND' || error.code === 'ERR_NETWORK') {
        return {
          success: false,
          message: 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบ:\n1. การเชื่อมต่ออินเทอร์เน็ต\n2. ว่า backend server ทำงานอยู่\n3. IP address ถูกต้อง',
        };
      }
      
      if (error.response) {
        // Server responded with error
        const status = error.response.status;
        if (status === 404) {
          return {
            success: false,
            message: 'ไม่พบ API endpoint กรุณาตรวจสอบว่า backend server ทำงานอยู่',
          };
        }
        if (status === 400) {
          return {
            success: false,
            message: error.response?.data?.message || 'ไม่พบคำเชิญสำหรับอีเมลนี้',
          };
        }
        return {
          success: false,
          message: error.response?.data?.message || 'เกิดข้อผิดพลาดจากเซิร์ฟเวอร์',
        };
      }
      
      if (error.request) {
        // Request was made but no response
        return {
          success: false,
          message: 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต',
        };
      }
      
      return {
        success: false,
        message: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง',
      };
    }
  },

  completeInvite: async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    firstNameTh?: string;
    lastNameTh?: string;
    phone?: string;
  }) => {
    try {
      const response = await client.post('/auth/invite/complete', data);
      return {
        success: true,
        user: response.data.user,
        token: response.data.token,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to complete registration',
      };
    }
  },

  requestPasswordReset: async (email: string) => {
    try {
      const response = await client.post('/auth/forgot-password', { email });
      return {
        success: true,
        message: response.data.message,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to request password reset',
      };
    }
  },

  resetPassword: async (data: { email: string; token: string; newPassword: string }) => {
    try {
      const response = await client.post('/auth/reset-password', data);
      return {
        success: true,
        message: response.data.message,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to reset password',
      };
    }
  }
};

