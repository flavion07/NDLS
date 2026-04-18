export type Role = 'student' | 'teacher' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  class: string;
  school: string;
  completedLessonIds?: string[];
}

export interface Subject {
  _id: string;
  name: string;
  description: string;
  topics: string[];
}

export interface Lesson {
  _id: string;
  title: string;
  subject: string;
  topic: string;
  content: string;
  videoPath: string;
  pdfPath: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface Quiz {
  _id: string;
  title: string;
  subject: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questions: QuizQuestion[];
}

export interface Result {
  _id?: string;
  userId: string;
  quizId: string;
  subject: string;
  topic: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  date?: string;
}

export interface SubjectPerformance {
  subject: string;
  attempts: number;
  averageAccuracy: number;
  averageScore: number;
  completedLessons: number;
  totalLessons: number;
}

export interface AnalyticsResponse {
  totalQuizzes: number;
  averageAccuracy: number;
  subjectPerformance: SubjectPerformance[];
  weakSubjects: string[];
  weakTopics: { subject: string; topic: string; accuracy: number }[];
}

export interface Recommendation {
  lessonId: string;
  title: string;
  subject: string;
  topic: string;
  reason: string;
}

export interface StudentSummary {
  studentId: string;
  name: string;
  class: string;
  totalQuizzes: number;
  averageAccuracy: number;
  weak: boolean;
}
