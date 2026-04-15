import { fetchWithAuth } from './api';

export const partnerService = {
    getPartners: async () => {
        const response = await fetchWithAuth('/partners');
        return response.json();
    },
    createPartner: async (partnerData: any) => {
        const response = await fetchWithAuth('/partners', {
            method: 'POST',
            body: JSON.stringify(partnerData)
        });
        return response.json();
    },
    updatePartner: async (id: string, partnerData: any) => {
        const response = await fetchWithAuth(`/partners/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(partnerData)
        });
        return response.json();
    },
    deletePartner: async (id: string) => {
        const response = await fetchWithAuth(`/partners/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    }
};
