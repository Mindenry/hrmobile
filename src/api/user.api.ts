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
    },
    
    uploadAvatar: async (imageUri: string) => {
        try {
            const formData = new FormData();
            
            // Infer file type and name
            const filename = imageUri.split('/').pop() || 'avatar.jpg';
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : 'image/jpeg';
            
            // Append as file
            formData.append('file', { uri: imageUri, name: filename, type } as any);
            
            const response = await client.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            
            return { success: true, url: response.data.url };
        } catch (error: any) {
            console.error("Upload avatar error:", error);
            return { success: false, message: 'Upload failed' };
        }
    }
};
