export type UserRole = 'instructor' | 'student';
export type Language = 'bn' | 'en';

export interface User {
  id: string;
  name: string;
  nameEn: string;
  email: string;
  password?: string;
  phone?: string;
  role: UserRole;
  avatar: string;
  designation?: string;
  designationEn?: string;
  batch?: string;
  batchEn?: string;
  studentId?: string;
  typingSpeed: number; // WPM
  typingAccuracy: number; // %
  points: number;
  rank: number;
  completedTasks: number;
  totalSubmissions: number;
  status?: 'active' | 'inactive';
  createdAt?: string;
}

export interface Notice {
  id: string;
  title: string;
  titleEn: string;
  content: string;
  contentEn: string;
  date: string;
  author: string;
  authorRole: string;
  category: 'general' | 'exam' | 'schedule' | 'holiday' | 'urgent';
  isPinned?: boolean;
}

export interface Assignment {
  id: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  module: string;
  moduleEn: string;
  deadline: string; // e.g. "2026-03-15"
  totalMarks: number;
  attachmentName?: string;
  attachmentSize?: string;
  downloadUrl?: string;
  createdAt: string;
  instructions: string[];
  instructionsEn: string[];
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  submittedAt: string;
  fileName?: string;
  fileSize?: string;
  notes: string;
  status: 'pending' | 'graded' | 'resubmit';
  marksScored?: number;
  feedback?: string;
  gradedBy?: string;
  gradedAt?: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  receiverId: string;
  text: string;
  timestamp: string;
  isRead: boolean;
}

export interface TypingLesson {
  id: string;
  language: 'bn' | 'en';
  difficulty: 'easy' | 'medium' | 'hard';
  title: string;
  text: string;
}

export interface TypingResult {
  id: string;
  userId: string;
  date: string;
  language: 'bn' | 'en';
  wpm: number;
  accuracy: number;
  cpm: number;
  timeSpentSec: number;
  errorsCount: number;
  pointsEarned: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  nameEn: string;
  avatar: string;
  points: number;
  rank: number;
  avgWpm: number;
  accuracy: number;
  tasksCompleted: number;
  badge?: string;
}
