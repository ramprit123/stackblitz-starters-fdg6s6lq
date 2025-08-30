import axios from 'axios';

// Create axios instance with base configuration
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://jsonplaceholder.typicode.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common errors
    if (error.response?.status === 401) {
      // Handle unauthorized access
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        // Redirect to login or show auth modal
      }
    }
    return Promise.reject(error);
  }
);

// API functions
export const apiService = {
  // Example: Fetch posts
  getPosts: async () => {
    const response = await api.get('/posts');
    return response.data;
  },

  // Example: Fetch single post
  getPost: async (id: number) => {
    const response = await api.get(`/posts/${id}`);
    return response.data;
  },

  // Example: Create post
  createPost: async (data: { title: string; body: string; userId: number }) => {
    const response = await api.post('/posts', data);
    return response.data;
  },

  // Example: Update post
  updatePost: async (id: number, data: { title?: string; body?: string }) => {
    const response = await api.patch(`/posts/${id}`, data);
    return response.data;
  },

  // Example: Delete post
  deletePost: async (id: number) => {
    const response = await api.delete(`/posts/${id}`);
    return response.data;
  },
};