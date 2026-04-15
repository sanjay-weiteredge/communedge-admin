export const API_URL = 'https://api.communedge.in/api';
// export const API_URL = 'http://localhost:8000/api';


export const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('admin_token');
    const isFormData = options.body instanceof FormData;
    const headers: any = {
        ...options.headers,
        'Authorization': token ? `Bearer ${token}` : '',
    };

    if (!isFormData && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
    }

    if (isFormData) {
        delete headers['Content-Type'];
    }

    const response = await fetch(`${API_URL}${url}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        window.location.href = '/login';
    }

    return response;
};
