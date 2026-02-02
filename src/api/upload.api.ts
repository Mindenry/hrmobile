import client from '../services/api/client';
import { API_URL } from '../config';
import { handleApiError } from '../utils/apiErrorHandler';

export const uploadApi = {
  uploadImage: async (imageUri: string, type: 'profile' | 'attendance' = 'attendance'): Promise<{ success: boolean; url?: string; message?: string }> => {
    try {
      // Create FormData
      const formData = new FormData();
      
      // Get file extension
      const uriParts = imageUri.split('.');
      const fileType = uriParts[uriParts.length - 1];
      
      // Create file object
      const file: any = {
        uri: imageUri,
        type: `image/${fileType}`,
        name: `${type}-${Date.now()}.${fileType}`,
      };
      
      // Add to formData based on type
      let endpoint = '/upload/attendance';
      if (type === 'profile') {
        formData.append('profileImage', file as any);
        endpoint = '/upload/profile';
      } else {
        // For attendance photos
        formData.append('attendance', file as any);
      }
      
      const response = await client.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      if (response.data.url) {
        // Construct full URL
        const fullUrl = response.data.url.startsWith('http') 
          ? response.data.url 
          : `${API_URL.replace('/api', '')}${response.data.url}`;
        
        return {
          success: true,
          url: fullUrl,
        };
      }
      
      return {
        success: false,
        message: 'Upload failed',
      };
    } catch (error: any) {
      console.error('Upload image error:', error);
      const errorResult = handleApiError(error, 'ไม่สามารถอัปโหลดรูปภาพได้');
      return {
        success: false,
        message: errorResult.message,
      };
    }
  },
};
