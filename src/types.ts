export enum UserRole {
  Student = "student",
  Teacher = "teacher",
  Admin = "admin",
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  profilePic?: string;
  streak: number;
  studyHours: number;
  achievements: string[];
  weakTopics: string[];
  strongTopics: string[];
  dailyProgress: number; // 0 to 100
  savedQuestions?: string[];
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  citations?: {
    documentName: string;
    paragraph: string;
    pageNumber: number;
    confidence: number;
  }[];
  inlineImage?: string;
  fileName?: string;
  isVoice?: boolean;
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  completed: boolean;
  videoUrl?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  enrolled: boolean;
  rating: number;
  lessons: Lesson[];
  progress: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
  summary?: string;
  translatedText?: string;
}

export interface Question {
  id: string;
  text: string;
  type: 'mcq' | 'tf' | 'fill' | 'code' | 'essay';
  options?: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Quiz {
  id: string;
  title: string;
  category: string;
  questions: Question[];
  durationMinutes: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Notification {
  id: string;
  title: string;
  description: string;
  type: 'assignment' | 'deadline' | 'exam' | 'reminder' | 'achievement' | 'update';
  timestamp: string;
  read: boolean;
}

export interface RagDocument {
  id: string;
  name: string;
  size?: string;
  content?: string;
  uploadedAt: string;
  chunkCount?: number;
  chunksCount?: number;
  processingStatus?: "processing" | "ready" | "failed";
  pageCount?: number;
  vectorCollectionId?: string;
  metadata?: any;
}
