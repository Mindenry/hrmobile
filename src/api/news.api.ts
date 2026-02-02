import client from '../services/api/client';
import { handleApiError } from '../utils/apiErrorHandler';

export const newsApi = {
    getNews: async () => {
        try {
            const response = await client.get('/news');
            return {
                success: true,
                data: response.data,
            };
        } catch (error: any) {
            const errorResult = handleApiError(error, 'ไม่สามารถดึงข้อมูลข่าวสารได้');
            return {
                success: false,
                message: errorResult.message,
            };
        }
    },
};
