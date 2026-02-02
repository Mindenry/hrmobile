import client from '../services/api/client';
import { handleApiError } from '../utils/apiErrorHandler';
import { API_URL } from '../config';

export const userApi = {
    updateProfile: async (id: number, data: any) => {
        try {
            const response = await client.put(`/users/${id}`, data);
            const user = response.data;
            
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
            
            return { success: true, user: user };
        } catch (error: any) {
            console.error("Update profile error:", error);
            const errorResult = handleApiError(error, 'ไม่สามารถอัปเดตข้อมูลโปรไฟล์ได้');
            return { success: false, message: errorResult.message };
        }
    },
    
    uploadAvatar: async (imageUri: string) => {
        try {
            const formData = new FormData();
            
            // Get file extension
            const uriParts = imageUri.split('.');
            const fileType = uriParts[uriParts.length - 1];
            const filename = `profile-${Date.now()}.${fileType}`;
            const type = `image/${fileType}`;
            
            // Append as profileImage (matching backend endpoint)
            formData.append('profileImage', {
                uri: imageUri,
                name: filename,
                type: type,
            } as any);
            
            // Use /upload/profile endpoint
            const response = await client.post('/upload/profile', formData, {
                headers: { 
                    'Content-Type': 'multipart/form-data',
                },
            });
            
            // Return the URL from response
            const url = response.data.url || response.data.fileUrl;
            if (!url) {
                throw new Error('No URL returned from server');
            }
            
            return { success: true, url: url };
        } catch (error: any) {
            console.error("Upload avatar error:", error);
            const errorResult = handleApiError(error, 'ไม่สามารถอัปโหลดรูปภาพได้');
            return { success: false, message: errorResult.message };
        }
    }
};
