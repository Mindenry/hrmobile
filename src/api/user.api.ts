import client from '../services/api/client';

export const userApi = {
    updateProfile: async (id: number, data: any) => {
        try {
            const response = await client.put(`/users/${id}`, data);
            return { success: true, user: response.data };
        } catch (error: any) {
            console.error("Update profile error:", error);
            return { success: false, message: error.response?.data?.message || 'Update failed' };
        }
    }
};
