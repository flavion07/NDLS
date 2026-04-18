import axios from 'axios';
import { getStoredSession } from './session';
import type {
  AnalyticsResponse,
  Lesson,
  Quiz,
  Recommendation,
  Result,
  StudentSummary,
  Subject,
  Role,
  User,
} from '../types';
import type { AuditEvent } from '../types/audit';

const api = axios.create({
  baseURL: 'http://localhost:4000/api',
  timeout: 15000,
});

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: Role;
  registrationCode?: string;
  class?: string;
  school?: string;
}

api.interceptors.request.use((config) => {
  const session = getStoredSession();
  if (session?.user?.role) {
    config.headers['x-ndls-role'] = session.user.role;
    config.headers['x-ndls-user-id'] = session.user._id;
  }
  return config;
});

export async function loginUser(email: string, password: string) {
  const { data } = await api.post<{ token: string; user: User }>('/auth/login', { email, password });
  return data;
}

export async function registerUser(payload: RegisterPayload) {
  const { data } = await api.post<{ token: string; user: User }>('/auth/register', payload);
  return data;
}

export async function getStudents() {
  const { data } = await api.get<User[]>('/users', { params: { role: 'student' } });
  return data;
}

export async function getUsers() {
  const { data } = await api.get<User[]>('/users');
  return data;
}

export async function createUser(payload: Partial<User> & { password: string }) {
  const { data } = await api.post<User>('/users', payload);
  return data;
}

export async function getSubjects() {
  const { data } = await api.get<Subject[]>('/subjects');
  return data;
}

export async function createSubject(payload: Partial<Subject>) {
  const { data } = await api.post<Subject>('/subjects', payload);
  return data;
}

export async function getLessons(subject?: string) {
  const { data } = await api.get<Lesson[]>('/lessons', { params: { subject } });
  return data;
}

export async function createLesson(payload: Partial<Lesson>) {
  const { data } = await api.post<Lesson>('/lessons', payload);
  return data;
}

export async function markLessonComplete(userId: string, lessonId: string) {
  const { data } = await api.patch<User>(`/users/${userId}/complete-lesson`, { lessonId });
  return data;
}

export async function getQuizzes(subject?: string) {
  const { data } = await api.get<Quiz[]>('/quizzes', { params: { subject } });
  return data;
}

export async function createQuiz(payload: Partial<Quiz>) {
  const { data } = await api.post<Quiz>('/quizzes', payload);
  return data;
}

export async function submitResult(payload: Result) {
  const { data } = await api.post<Result>('/results', payload);
  return data;
}

export async function getResults(userId: string) {
  const { data } = await api.get<Result[]>(`/results/${userId}`);
  return data;
}

export async function getAnalytics(userId: string) {
  const { data } = await api.get<AnalyticsResponse>(`/analytics/${userId}`);
  return data;
}

export async function getRecommendations(userId: string) {
  const { data } = await api.get<Recommendation[]>(`/recommendations/${userId}`);
  return data;
}

export async function getStudentPerformance() {
  const { data } = await api.get<StudentSummary[]>('/teacher/students/performance');
  return data;
}

export async function getAdminUsage() {
  const { data } = await api.get<Record<string, number>>('/admin/usage');
  return data;
}

export async function getAuditEvents(limit = 15) {
  const { data } = await api.get<AuditEvent[]>('/audit-events', { params: { limit } });
  return data;
}
