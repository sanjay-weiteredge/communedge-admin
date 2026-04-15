import { fetchWithAuth } from './api';

export const industryService = {
    getIndustries: async () => {
        const response = await fetchWithAuth('/categories');
        return response.json();
    },
    createIndustry: async (name: string) => {
        const response = await fetchWithAuth('/categories', {
            method: 'POST',
            body: JSON.stringify({ name })
        });
        return response.json();
    },
    deleteIndustry: async (id: string) => {
        const response = await fetchWithAuth(`/categories/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    }
};
