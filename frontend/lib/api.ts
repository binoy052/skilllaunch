import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { getToken, removeToken } from './auth';
import {
  ApiResponse,
  User,
  BusinessIdea,
  Roadmap,
  Resource,
  Progress,
  ResourceProgress,
  Mentor,
  Session,
  Feedback,
  DashboardData,
  AdminStats,
  IdeaFilters,
  ResourceFilters,
  MentorFilters,
} from '@/types';

const api: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    if (error.response?.status === 401) {
      removeToken();
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post<ApiResponse<{ token: string; user: User }>>('/auth/login', { email, password }),

  register: (data: { name: string; email: string; password: string; role: string }) =>
    api.post<ApiResponse<{ token: string; user: User }>>('/auth/register', data),

  getMe: () => api.get<ApiResponse<User>>('/auth/me'),

  updatePassword: (currentPassword: string, newPassword: string) =>
    api.put<ApiResponse<{ token: string }>>('/auth/updatepassword', {
      currentPassword,
      newPassword,
    }),

  logout: () => api.get<ApiResponse<null>>('/auth/logout'),
};

// ─── Users ───────────────────────────────────────────────────────────────────
export const usersApi = {
  getProfile: (userId: string) => api.get<ApiResponse<User>>(`/users/${userId}`),

  updateProfile: (userId: string, data: Partial<User>) =>
    api.put<ApiResponse<User>>(`/users/${userId}`, data),

  getDashboard: () => api.get<ApiResponse<DashboardData>>('/users/dashboard'),

  addBookmark: (ideaId: string) =>
    api.post<ApiResponse<User>>(`/users/bookmarks/${ideaId}`),

  removeBookmark: (ideaId: string) =>
    api.delete<ApiResponse<User>>(`/users/bookmarks/${ideaId}`),

  getBookmarks: () => api.get<ApiResponse<BusinessIdea[]>>('/users/bookmarks'),
};

// ─── Skills ──────────────────────────────────────────────────────────────────
export const skillsApi = {
  getAllSkills: () => api.get<ApiResponse<{ _id: string; name: string; category: string }[]>>('/skills'),
};

// ─── Ideas ───────────────────────────────────────────────────────────────────
export const ideasApi = {
  getAllIdeas: (filters?: IdeaFilters) =>
    api.get<ApiResponse<BusinessIdea[]>>('/ideas', { params: filters }),

  getIdeaById: (id: string) => api.get<ApiResponse<BusinessIdea>>(`/ideas/${id}`),

  getRecommendedIdeas: (params?: {
    skills?: string[];
    budget?: string;
    timeAvailable?: string;
  }) => api.get<ApiResponse<BusinessIdea[]>>('/ideas/recommended', { params }),

  createIdea: (data: Partial<BusinessIdea>) =>
    api.post<ApiResponse<BusinessIdea>>('/ideas', data),

  updateIdea: (id: string, data: Partial<BusinessIdea>) =>
    api.put<ApiResponse<BusinessIdea>>(`/ideas/${id}`, data),

  deleteIdea: (id: string) => api.delete<ApiResponse<null>>(`/ideas/${id}`),
};

// ─── Roadmaps ────────────────────────────────────────────────────────────────
export const roadmapsApi = {
  getRoadmapByIdeaId: (ideaId: string) =>
    api.get<ApiResponse<Roadmap>>(`/roadmaps/idea/${ideaId}`),

  createRoadmap: (data: Partial<Roadmap>) =>
    api.post<ApiResponse<Roadmap>>('/roadmaps', data),

  updateRoadmap: (id: string, data: Partial<Roadmap>) =>
    api.put<ApiResponse<Roadmap>>(`/roadmaps/${id}`, data),
};

// ─── Resources ───────────────────────────────────────────────────────────────
export const resourcesApi = {
  getAllResources: (filters?: ResourceFilters) =>
    api.get<ApiResponse<Resource[]>>('/resources', { params: filters }),

  getResourceById: (id: string) => api.get<ApiResponse<Resource>>(`/resources/${id}`),

  createResource: (data: Partial<Resource>) =>
    api.post<ApiResponse<Resource>>('/resources', data),
};

// ─── Progress ────────────────────────────────────────────────────────────────
export const progressApi = {
  getUserProgress: () => api.get<ApiResponse<Progress[]>>('/progress'),

  getRoadmapProgress: (roadmapId: string) =>
    api.get<ApiResponse<Progress>>(`/progress/${roadmapId}`),

  updateStepProgress: (roadmapId: string, phaseId: string, stepId: string, isCompleted: boolean) =>
    api.put<ApiResponse<Progress>>(`/progress/${roadmapId}/step`, {
      phaseId,
      stepId,
      isCompleted,
    }),

  updateResourceProgress: (resourceId: string, isCompleted: boolean) =>
    api.put<ApiResponse<ResourceProgress>>(`/progress/resource/${resourceId}`, {
      isCompleted,
    }),
};

// ─── Mentors ─────────────────────────────────────────────────────────────────
export const mentorsApi = {
  getAllMentors: (filters?: MentorFilters) =>
    api.get<ApiResponse<Mentor[]>>('/mentors', { params: filters }),

  getMentorById: (id: string) => api.get<ApiResponse<Mentor>>(`/mentors/${id}`),

  updateMentorProfile: (id: string, data: Partial<Mentor>) =>
    api.put<ApiResponse<Mentor>>(`/mentors/${id}`, data),

  requestSession: (data: {
    mentorId: string;
    topic: string;
    scheduledDate: string;
    duration?: number;
  }) => api.post<ApiResponse<Session>>('/mentors/sessions', data),

  getSessions: () => api.get<ApiResponse<Session[]>>('/mentors/sessions'),

  updateSession: (id: string, data: Partial<Session>) =>
    api.put<ApiResponse<Session>>(`/mentors/sessions/${id}`, data),

  rateSession: (id: string, rating: number, feedback: string) =>
    api.post<ApiResponse<Session>>(`/mentors/sessions/${id}/rate`, { rating, feedback }),
};

// ─── Admin ───────────────────────────────────────────────────────────────────
export const adminApi = {
  getStats: () => api.get<ApiResponse<AdminStats>>('/admin/stats'),

  getAllUsers: (params?: { search?: string; page?: number }) =>
    api.get<ApiResponse<User[]>>('/admin/users', { params }),

  toggleUserStatus: (userId: string) =>
    api.put<ApiResponse<User>>(`/admin/users/${userId}/toggle`),

  getPendingMentors: () => api.get<ApiResponse<Mentor[]>>('/admin/mentors/pending'),

  verifyMentor: (mentorId: string) =>
    api.put<ApiResponse<Mentor>>(`/admin/mentors/${mentorId}/verify`),

  getPendingResources: () => api.get<ApiResponse<Resource[]>>('/admin/resources/pending'),

  approveResource: (resourceId: string) =>
    api.put<ApiResponse<Resource>>(`/admin/resources/${resourceId}/approve`),

  deleteResource: (resourceId: string) =>
    api.delete<ApiResponse<null>>(`/admin/resources/${resourceId}`),

  approveIdea: (ideaId: string) =>
    api.put<ApiResponse<BusinessIdea>>(`/admin/ideas/${ideaId}/approve`),

  deleteIdea: (ideaId: string) =>
    api.delete<ApiResponse<null>>(`/admin/ideas/${ideaId}`),

  getAllFeedback: () => api.get<ApiResponse<Feedback[]>>('/admin/feedback'),
};

export default api;
