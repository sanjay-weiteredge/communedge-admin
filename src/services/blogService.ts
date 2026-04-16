import { fetchWithAuth } from './api';

export interface Blog {
    id: string;
    title: string;
    slug: string;
    content: string;
    excerpt?: string;
    author: string;
    image_url?: string;
    category?: string;
    status: string;
    published_at: string;
    created_at?: string;
    updated_at?: string;
}

export const blogService = {
    getAllBlogs: async (): Promise<Blog[]> => {
        const response = await fetchWithAuth('/blogs');
        if (!response.ok) throw new Error('Failed to fetch blogs');
        return response.json();
    },

    getBlogBySlug: async (slug: string): Promise<Blog> => {
        const response = await fetchWithAuth(`/blogs/${slug}`);
        if (!response.ok) throw new Error('Failed to fetch blog post');
        return response.json();
    },

    createBlog: async (blogData: Partial<Blog>): Promise<Blog> => {
        const response = await fetchWithAuth('/blogs', {
            method: 'POST',
            body: JSON.stringify(blogData),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to create blog post');
        }
        return response.json();
    },

    updateBlog: async (id: string, blogData: Partial<Blog>): Promise<Blog> => {
        const response = await fetchWithAuth(`/blogs/${id}`, {
            method: 'PUT',
            body: JSON.stringify(blogData),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to update blog post');
        }
        return response.json();
    },

    deleteBlog: async (id: string): Promise<void> => {
        const response = await fetchWithAuth(`/blogs/${id}`, {
            method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete blog post');
    },
};
