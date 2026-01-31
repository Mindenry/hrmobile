import client from '../services/api/client';

export const authApi = {
  login: async (email: string, password: string) => {
    try {
      const response = await client.post('/auth/login', { email, password });
      return {
        success: true,
        user: response.data.user,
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
      return response.data;
    } catch (error) {
      console.error(error);
      return null;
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
  }
};

