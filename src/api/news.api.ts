import client from '../services/api/client';

export const newsApi = {
    getNews: async () => {
        try {
            const response = await client.get('/news');
            return {
                success: true,
                data: response.data,
            };
        } catch (error: any) {
            console.error(error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to fetch news',
            };
        }
    },
};
