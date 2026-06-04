export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'mentor' | 'admin';
  skills: Skill[];
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Skill {
  _id: string;
  name: string;
  category: string;
  icon?: string;
}

export interface BusinessIdea {
  _id: string;
  title: string;
  shortDescription: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  startupCost: string;
  earningRange: string;
  timeToLaunch: string;
  requiredSkills: Skill[];
  tags: string[];
  thumbnail?: string;
  isApproved: boolean;
  createdBy: string | User;
  createdAt: string;
  updatedAt: string;
}

export interface RoadmapStep {
  _id: string;
  title: string;
  description: string;
  duration: string;
  resources?: string[];
  order: number;
  isCompleted?: boolean;
}

export interface RoadmapPhase {
  _id: string;
  title: string;
  description: string;
  order: number;
  steps: RoadmapStep[];
  duration: string;
}

export interface Roadmap {
  _id: string;
  ideaId: string | BusinessIdea;
  title: string;
  description: string;
  phases: RoadmapPhase[];
  totalDuration: string;
  createdAt: string;
  updatedAt: string;
}

export type ResourceType = 'video' | 'article' | 'checklist' | 'template' | 'tool';

export interface Resource {
  _id: string;
  title: string;
  description: string;
  type: ResourceType;
  category: string;
  url: string;
  duration?: string;
  isApproved: boolean;
  uploadedBy: string | User;
  createdAt: string;
  updatedAt: string;
}

export interface StepProgress {
  stepId: string;
  isCompleted: boolean;
  completedAt?: string;
}

export interface PhaseProgress {
  phaseId: string;
  steps: StepProgress[];
}

export interface Progress {
  _id: string;
  userId: string;
  ideaId: string | BusinessIdea;
  roadmapId: string | Roadmap;
  phases: PhaseProgress[];
  overallPercent: number;
  startedAt: string;
  updatedAt: string;
}

export interface ResourceProgress {
  _id: string;
  userId: string;
  resourceId: string | Resource;
  isCompleted: boolean;
  completedAt?: string;
}

export interface Mentor {
  _id: string;
  userId: string | User;
  name: string;
  email?: string;
  bio: string;
  expertise: string[];
  experience: number;
  languages: string[];
  sessionRate: number;
  rating: number;
  totalSessions: number;
  availability: 'available' | 'busy' | 'unavailable';
  isVerified: boolean;
  avatar?: string;
  createdAt: string;
}

export type SessionStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Session {
  _id: string;
  mentorId: string | Mentor;
  userId: string | User;
  topic: string;
  scheduledDate: string;
  duration: number;
  status: SessionStatus;
  notes?: string;
  rating?: number;
  feedback?: string;
  createdAt: string;
}

export interface Feedback {
  _id: string;
  userId: string | User;
  sessionId?: string | Session;
  type: 'general' | 'session' | 'idea' | 'resource';
  rating: number;
  comment: string;
  createdAt: string;
}

export interface DashboardData {
  user: User;
  activeRoadmaps: {
    idea: BusinessIdea;
    progress: Progress;
    roadmap: Roadmap;
  }[];
  bookmarks: BusinessIdea[];
  upcomingSessions: Session[];
  recentResources: Resource[];
  stats: {
    activeRoadmaps: number;
    completedRoadmaps: number;
    bookmarks: number;
    sessions: number;
  };
}

export interface AdminStats {
  totalUsers: number;
  totalMentors: number;
  totalIdeas: number;
  totalResources: number;
  pendingMentors: number;
  pendingResources: number;
  totalSessions: number;
  totalFeedback: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  count?: number;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface IdeaFilters {
  category?: string;
  difficulty?: string;
  startupCost?: string;
  search?: string;
  page?: number;
  limit?: number;
  recommended?: boolean;
}

export interface ResourceFilters {
  type?: string;
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface MentorFilters {
  expertise?: string;
  availability?: string;
  search?: string;
  page?: number;
  limit?: number;
}
