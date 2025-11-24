export enum ViewState {
  LANDING = 'LANDING',
  DASHBOARD = 'DASHBOARD',
  CATALOG = 'CATALOG',
  COURSE = 'COURSE',
  CERTIFICATE_VIEW = 'CERTIFICATE_VIEW',
  ADMIN = 'ADMIN',
  BLOG = 'BLOG'
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  photoUrl?: string;
  registeredAt: Date;
}

export interface CourseProgress {
  courseId: string;
  progress: number; // 0 to 100
  score: number; // 0 to 20
  lastAccessed: Date;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface Certificate {
  id: string;
  courseId: string;
  courseTitle: string;
  issueDate: string;
  studentName: string;
  downloadUrl?: string; // In a real app, this would be a PDF link
}

export interface Course {
  id: string;
  title: string;
  imageUrl: string; // Replaces icon
  description: string;
  color: string;
  category?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; // Base64 data string
  timestamp: Date;
}

export interface BlogPost {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string; // ISO string
  tags: string[];
  imageUrl?: string;
  type: 'MORNING' | 'EVENING';
}

export interface StudentSummary {
  user: User;
  activeCourses: number;
  completedCourses: number;
  averageScore: number;
  lastLogin: Date;
}