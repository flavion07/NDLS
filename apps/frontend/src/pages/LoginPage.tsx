import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { AnimatedPage } from '../components/AnimatedPage';
import { AnimatedButton } from '../components/AnimatedButton';
import { slideInLeftVariants, slideInRightVariants, containerVariants, listItemVariants } from '../utils/animations';

const quickLogins = [
  { label: 'Student', email: 'student@ndls.local', password: 'student123' },
  { label: 'Teacher', email: 'teacher@ndls.local', password: 'teacher123' },
  { label: 'Admin', email: 'admin@ndls.local', password: 'admin123' },
];

export function LoginPage() {
  const { login, loading, user } = useAuth();
  const [email, setEmail] = useState('student@ndls.local');
  const [password, setPassword] = useState('student123');
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    try {
      await login(email, password);
    } catch (apiError: unknown) {
      if (axios.isAxiosError(apiError)) {
        setError(apiError.response?.data?.message || 'Unable to sign in.');
      } else {
        setError('Unable to sign in.');
      }
    }
  }

  return (
    <AnimatedPage className="auth-shell px-4 py-8 sm:px-6 lg:px-8">
      <div className="auth-backdrop auth-backdrop-left" aria-hidden="true" />
      <div className="auth-backdrop auth-backdrop-right" aria-hidden="true" />
      <div className="auth-shell-inner grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <motion.aside 
          className="auth-hero tone-student"
          initial="hidden"
          animate="visible"
          variants={slideInLeftVariants}
        >
          <p className="auth-kicker">NDLS Access Portal</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Nabha Digital Learning System
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
            Offline-first learning access for students, teachers, and administrators with structured lessons,
            quizzes, analytics, and role-specific dashboards.
          </p>

          <motion.div 
            className="mt-6 grid gap-3 sm:grid-cols-3 xl:grid-cols-3"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div className="auth-metric" variants={listItemVariants}>
              <p>Offline ready</p>
              <strong>Desktop-first</strong>
            </motion.div>
            <motion.div className="auth-metric" variants={listItemVariants}>
              <p>Guided learning</p>
              <strong>Lessons + quizzes</strong>
            </motion.div>
            <motion.div className="auth-metric" variants={listItemVariants}>
              <p>Role aware</p>
              <strong>Student / Teacher / Admin</strong>
            </motion.div>
          </motion.div>

          <motion.div 
            className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-2"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div className="auth-feature-card" variants={listItemVariants}>
              <span className="auth-feature-label">Focused study</span>
              <p>Clean academic interface with quick access to lessons, progress, and reports.</p>
            </motion.div>
            <motion.div className="auth-feature-card" variants={listItemVariants}>
              <span className="auth-feature-label">Secure access</span>
              <p>Role-based login with local accounts and controlled admin / teacher access.</p>
            </motion.div>
          </motion.div>
        </motion.aside>

        <motion.section 
          className="auth-panel section-card tone-lessons"
          initial="hidden"
          animate="visible"
          variants={slideInRightVariants}
        >
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/70 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-blue-700">Sign In</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-950">Continue to your workspace</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Use your NDLS account to resume learning, teaching, or administration.
                </p>
              </div>
              <motion.div 
                className="auth-badge"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                Offline
              </motion.div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <label className="mb-1 block text-sm font-semibold text-slate-700">Email</label>
                <input
                  className="input transition-all duration-300"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@ndls.local"
                  required
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15 }}
              >
                <label className="mb-1 block text-sm font-semibold text-slate-700">Password</label>
                <input
                  type="password"
                  className="input transition-all duration-300"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Your password"
                  required
                />
              </motion.div>

              <motion.div 
                className="grid gap-2 sm:grid-cols-3"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.2 }}
              >
                {quickLogins.map((account) => (
                  <motion.button
                    key={account.label}
                    type="button"
                    className="auth-role-chip"
                    onClick={() => {
                      setEmail(account.email);
                      setPassword(account.password);
                    }}
                    variants={listItemVariants}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span>{account.label}</span>
                    <small>Quick fill</small>
                  </motion.button>
                ))}
              </motion.div>

              <motion.div 
                className="rounded-2xl border border-blue-100 bg-blue-50/80 p-4 text-sm text-slate-700"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <p className="font-semibold text-blue-900">Demo accounts</p>
                <p className="mt-1">student@ndls.local, teacher@ndls.local, admin@ndls.local</p>
              </motion.div>

              {error && (
                <motion.p 
                  className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {error}
                </motion.p>
              )}

              <AnimatedButton className="btn-primary w-full py-3 text-base" type="submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in'}
              </AnimatedButton>
            </form>

            <p className="mt-5 text-sm text-slate-600">
              New student?{' '}
              <Link to="/register" className="font-semibold text-blue-700 hover:underline transition-colors duration-300">
                Create account
              </Link>
            </p>
          </div>
        </motion.section>
      </div>
    </AnimatedPage>
  );
}
