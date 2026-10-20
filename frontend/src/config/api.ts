// API Configuration
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_URL}/api/auth/login`,
    REGISTER: `${API_URL}/api/auth/register`,
    LOGOUT: `${API_URL}/api/auth/logout`,
    FORGOT_PASSWORD: `${API_URL}/api/auth/forgot-password`,
    RESET_PASSWORD: `${API_URL}/api/auth/reset-password`,
    ME: `${API_URL}/api/auth/me`,
    ME_PASSWORD: `${API_URL}/api/auth/me/password`,
    ME_COMMENTS: `${API_URL}/api/auth/me/comments`,
  },
  POSTS: `${API_URL}/api/posts`,
  POST_BY_SLUG: (slug: string) => `${API_URL}/api/posts/slug/${slug}`,
  POST_COMMENTS: (postId: string) => `${API_URL}/api/posts/${postId}/comments`,
  RELATED_POSTS: (postId: string) => `${API_URL}/api/posts/${postId}/related`,
  CATEGORIES: `${API_URL}/api/categories`,
  MENU: `${API_URL}/api/menu`,
  SETTINGS: `${API_URL}/api/settings`,
  ADMIN: {
    STATS: `${API_URL}/api/admin/stats`,
    COMMENTS: `${API_URL}/api/admin/comments`,
    POSTS: `${API_URL}/api/admin/posts`,
    CATEGORIES: `${API_URL}/api/admin/categories`,
    MENU: `${API_URL}/api/admin/menu`,
    USERS: `${API_URL}/api/admin/users`,
    SETTINGS: `${API_URL}/api/admin/settings`,
  },
};


