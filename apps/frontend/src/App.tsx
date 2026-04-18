import { Navigate, Route, Routes } from 'react-router-dom';
import type { ReactNode } from 'react';
import { Layout } from './components/Layout';
import { useAuth } from './context/AuthContext';
import { AdminPage } from './pages/AdminPage';
import { LessonsPage } from './pages/LessonsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { QuizPage } from './pages/QuizPage';
import { ReportsPage } from './pages/ReportsPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { TeacherPage } from './pages/TeacherPage';
import type { Role } from './types';

function RoleGuard({
  allowed,
  children,
}: {
  allowed: Role[];
  children: ReactNode;
}) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowed.includes(user.role)) {
    return <Navigate to={getHomeRoute(user.role)} replace />;
  }

  return children;
}

function getHomeRoute(role: Role) {
  if (role === 'teacher') return '/teacher';
  if (role === 'admin') return '/admin';
  return '/';
}

function HomeRoute() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getHomeRoute(user.role)} replace />;
}

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <HomeRoute /> : <LoginPage />} />
      <Route path="/register" element={user ? <HomeRoute /> : <RegisterPage />} />

      <Route
        element={
          user ? (
            <Layout />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route path="/" element={<RoleGuard allowed={['student']}><StudentDashboard /></RoleGuard>} />
        <Route path="/lessons" element={<RoleGuard allowed={['student']}><LessonsPage /></RoleGuard>} />
        <Route path="/quiz" element={<RoleGuard allowed={['student']}><QuizPage /></RoleGuard>} />
        <Route path="/reports" element={<RoleGuard allowed={['student', 'teacher', 'admin']}><ReportsPage /></RoleGuard>} />
        <Route path="/teacher" element={<RoleGuard allowed={['teacher', 'admin']}><TeacherPage /></RoleGuard>} />
        <Route path="/admin" element={<RoleGuard allowed={['admin']}><AdminPage /></RoleGuard>} />
        <Route path="*" element={<HomeRoute />} />
      </Route>
    </Routes>
  );
}

export default App;
