import { fetchWithAuth } from './api';

export const adminService = {
    // Startups
    getPendingStartups: async () => {
        const response = await fetchWithAuth('/admin/pending-startups');
        return response.json();
    },
    getRejectedStartups: async () => {
        const response = await fetchWithAuth('/admin/rejected-startups');
        return response.json();
    },
    getApprovedStartups: async () => {
        const response = await fetchWithAuth('/admin/approved-startups');
        return response.json();
    },
    approveStartup: async (id: string) => {
        const response = await fetchWithAuth(`/admin/approve/${id}`, { method: 'POST' });
        return response.json();
    },
    rejectStartup: async (id: string) => {
        const response = await fetchWithAuth(`/admin/reject/${id}`, { method: 'POST' });
        return response.json();
    },
    featureStartup: async (id: string) => {
        const response = await fetchWithAuth(`/admin/startups/${id}/feature`, { method: 'PATCH' });
        return response.json();
    },
    deleteStartup: async (id: string) => {
        const response = await fetchWithAuth(`/admin/startup/${id}`, { method: 'DELETE' });
        return response.json();
    },

    // Posts
    getPendingPosts: async () => {
        const response = await fetchWithAuth('/admin/pending-posts');
        return response.json();
    },
    getApprovedPosts: async () => {
        const response = await fetchWithAuth('/admin/approved-posts');
        return response.json();
    },
    approvePost: async (id: string) => {
        const response = await fetchWithAuth(`/admin/approve-post/${id}`, { method: 'POST' });
        return response.json();
    },
    rejectPost: async (id: string) => {
        const response = await fetchWithAuth(`/admin/reject-post/${id}`, { method: 'POST' });
        return response.json();
    },
    pinTrendingPost: async (id: string) => {
        const response = await fetchWithAuth(`/admin/posts/${id}/pin-trending`, { method: 'PATCH' });
        return response.json();
    },
    deletePost: async (id: string) => {
        const response = await fetchWithAuth(`/admin/post/${id}`, { method: 'DELETE' });
        return response.json();
    },
    getAllPosts: async (page = 1, limit = 12, search = '') => {
        const response = await fetchWithAuth(`/admin/all-posts?page=${page}&limit=${limit}&search=${search}`);
        return response.json();
    },

    togglePostComments: async (id: string) => {
        const response = await fetchWithAuth(`/admin/posts/${id}/toggle-comments`, { method: 'PATCH' });
        return response.json();
    },
    getDashboardStats: async () => {
        const response = await fetchWithAuth('/admin/dashboard-stats');
        return response.json();
    },

    // Users
    getUsers: async (page = 1, limit = 10, search = '') => {
        const response = await fetchWithAuth(`/admin/users?page=${page}&limit=${limit}&search=${search}`);
        return response.json();
    },
    getFounders: async (page = 1, limit = 10, search = '') => {
        const response = await fetchWithAuth(`/admin/founders?page=${page}&limit=${limit}&search=${search}`);
        return response.json();
    },
    getSubmissions: async () => {
        const response = await fetchWithAuth('/submissions');
        return response.json();
    },
    updateSubmissionStatus: async (id: string, status: string) => {
        const response = await fetchWithAuth(`/submissions/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });
        return response.json();
    },

    // Comments
    getComments: async () => {
        const response = await fetchWithAuth('/admin/comments');
        return response.json();
    },
    deleteComment: async (id: string) => {
        const response = await fetchWithAuth(`/admin/comments/${id}`, { method: 'DELETE' });
        return response.json();
    },
    hideComment: async (id: string) => {
        const response = await fetchWithAuth(`/admin/comments/${id}/hide`, { method: 'PATCH' });
        return response.json();
    },
    restoreComment: async (id: string) => {
        const response = await fetchWithAuth(`/admin/comments/${id}/restore`, { method: 'PATCH' });
        return response.json();
    },

    // Categories (Industries)
    getCategories: async () => {
        const response = await fetchWithAuth('/categories/all');
        return response.json();
    },
    createCategory: async (data: any) => {
        const isFormData = data instanceof FormData;
        const response = await fetchWithAuth('/categories/create', {
            method: 'POST',
            body: isFormData ? data : JSON.stringify(data),
            headers: isFormData ? {} : { 'Content-Type': 'application/json' }
        });
        return response.json();
    },
    updateCategory: async (id: string, data: any) => {
        const isFormData = data instanceof FormData;
        const response = await fetchWithAuth(`/categories/${id}`, {
            method: 'PUT',
            body: isFormData ? data : JSON.stringify(data),
            headers: isFormData ? {} : { 'Content-Type': 'application/json' }
        });
        return response.json();
    },
    deleteCategory: async (id: string) => {
        const response = await fetchWithAuth(`/categories/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    },

    // Partners (VC Firms)
    getPartners: async () => {
        const response = await fetchWithAuth('/partners');
        return response.json();
    },
    createPartner: async (data: any) => {
        const response = await fetchWithAuth('/partners', {
            method: 'POST',
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json' }
        });
        return response.json();
    },
    updatePartner: async (id: string, data: any) => {
        const response = await fetchWithAuth(`/partners/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json' }
        });
        return response.json();
    },
    deletePartner: async (id: string) => {
        const response = await fetchWithAuth(`/partners/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    },

    // Mentors
    getMentors: async () => {
        const response = await fetchWithAuth('/admin/mentors');
        return response.json();
    },
    createMentor: async (data: any) => {
        const isFormData = data instanceof FormData;
        const response = await fetchWithAuth('/mentors', {
            method: 'POST',
            body: isFormData ? data : JSON.stringify(data),
            headers: isFormData ? {} : { 'Content-Type': 'application/json' }
        });
        return response.json();
    },
    updateMentor: async (id: string, data: any) => {
        const isFormData = data instanceof FormData;
        const response = await fetchWithAuth(`/mentors/${id}`, {
            method: 'PUT',
            body: isFormData ? data : JSON.stringify(data),
            headers: isFormData ? {} : { 'Content-Type': 'application/json' }
        });
        return response.json();
    },
    deleteMentor: async (id: string) => {
        const response = await fetchWithAuth(`/mentors/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    },

    // Services (Categories)
    getServices: async () => {
        const response = await fetchWithAuth('/services');
        return response.json();
    },
    createService: async (data: any) => {
        const response = await fetchWithAuth('/services', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        return response.json();
    },
    updateService: async (id: string, data: any) => {
        const response = await fetchWithAuth(`/services/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
        return response.json();
    },
    deleteService: async (id: string) => {
        const response = await fetchWithAuth(`/services/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    },

    // Service Plans
    getServicePlans: async () => {
        const response = await fetchWithAuth('/service-plans');
        return response.json();
    },
    createServicePlan: async (data: any) => {
        const response = await fetchWithAuth('/service-plans', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        return response.json();
    },
    updateServicePlan: async (id: string, data: any) => {
        const response = await fetchWithAuth(`/service-plans/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
        return response.json();
    },
    deleteServicePlan: async (id: string) => {
        const response = await fetchWithAuth(`/service-plans/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    }
};
