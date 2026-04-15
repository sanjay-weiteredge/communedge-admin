import { fetchWithAuth } from './api';

export const mentorService = {
    getAllMentors: async () => {
        const response = await fetchWithAuth('/admin/mentors');
        return response.json();
    },
    createMentor: async (mentorData: any) => {
        const response = await fetchWithAuth('/mentors', {
            method: 'POST',
            body: JSON.stringify(mentorData)
        });
        return response.json();
    },
    updateMentor: async (id: string, mentorData: any) => {
        const response = await fetchWithAuth(`/mentors/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(mentorData)
        });
        return response.json();
    },
    deleteMentor: async (id: string) => {
        const response = await fetchWithAuth(`/mentors/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    }
};
