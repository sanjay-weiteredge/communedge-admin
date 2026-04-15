import { fetchWithAuth } from './api';

export const startupService = {
    getAllStartups: async (page = 1, limit = 10, search = '', category = 'All') => {
        const query = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString(),
            search,
            category
        });
        const response = await fetchWithAuth(`/startups/all?${query}`);
        return response.json();
    },
    getStartupById: async (id: string) => {
        const response = await fetchWithAuth(`/startups/details/${id}`);
        return response.json();
    },
};
