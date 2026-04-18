import { useState } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';

const roleCards: Array<{ value: Role; title: string; description: string }> = [
  { value: 'student', title: 'Student', description: 'Track lessons, quizzes, and progress.' },
  { value: 'teacher', title: 'Teacher', description: 'Create content and monitor class performance.' },
  { value: 'admin', title: 'Admin', description: 'Manage users, subjects, and reports.' },
];

export function RegisterPage() {
  const { register, loading, user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<Role>('student');
  const [registrationCode, setRegistrationCode] = useState('');
  const [className, setClassName] = useState('');
  const [school, setSchool] = useState('Nabha Government School');
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Password and confirm password must match.');
      return;
    }

    try {
      await register({
        name,
        email,
        password,
        role,
        registrationCode: registrationCode || undefined,
        class: className,
        school,
      });
    } catch (apiError: unknown) {
      if (axios.isAxiosError(apiError)) {
        setError(apiError.response?.data?.message || 'Unable to register account.');
      } else {
        setError('Unable to register account.');
      }
    }
  }

  return (
    <div className="auth-shell px-4 py-8 sm:px-6 lg:px-8">
      <div className="auth-backdrop auth-backdrop-left" aria-hidden="true" />
      <div className="auth-backdrop auth-backdrop-right" aria-hidden="true" />
      <div className="auth-shell-inner grid gap-6 xl:grid-cols-[0.95fr_1.05fr] xl:items-center">
        <aside className="auth-hero page-enter tone-teacher xl:order-2">
          <p className="auth-kicker">Role Based Registration</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Create your NDLS account
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
            Choose the right role to get the correct dashboard, permissions, and learning tools from the start.
          </p>

          <div className="mt-6 grid gap-3">
            {roleCards.map((card) => (
              <div key={card.value} className="auth-feature-card">
                <span className="auth-feature-label">{card.title}</span>
                <p>{card.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-blue-100 bg-white/80 p-4 shadow-sm backdrop-blur">
            <p className="text-sm font-semibold text-blue-900">Registration code required</p>
            <p className="mt-1 text-sm text-slate-600">
              Teachers and administrators need a valid code before the account can be created.
            </p>
          </div>
        </aside>

        <section className="auth-panel section-card page-enter tone-admin xl:order-1">
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/70 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-blue-700">Create Account</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-950">Set up your profile</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Complete the form once, then start using your NDLS workspace immediately.
                </p>
              </div>
              <div className="auth-badge">Secure</div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-semibold text-slate-700">Full Name</label>
                <input
                  className="input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-semibold text-slate-700">Email</label>
                <input
                  className="input"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@ndls.local"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">Role</label>
                <div className="grid gap-2 sm:grid-cols-3">
                  {roleCards.map((card) => (
                    <button
                      key={card.value}
                      type="button"
                      className={`auth-role-card ${role === card.value ? 'auth-role-card-active' : ''}`}
                      onClick={() => {
                        setRole(card.value);
                        setRegistrationCode('');
                      }}
                    >
                      <span>{card.title}</span>
                      <small>{card.description}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">Password</label>
                <input
                  type="password"
                  className="input"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Create a password"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">Confirm Password</label>
                <input
                  type="password"
                  className="input"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repeat the password"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">Class</label>
                <input
                  className="input"
                  value={className}
                  onChange={(event) => setClassName(event.target.value)}
                  placeholder="e.g. 8"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">School</label>
                <input className="input" value={school} onChange={(event) => setSchool(event.target.value)} />
              </div>

              {(role === 'teacher' || role === 'admin') && (
                <div className="md:col-span-2 rounded-2xl border border-blue-100 bg-blue-50/80 p-4">
                  <label className="mb-1 block text-sm font-semibold text-slate-700">Role Registration Code</label>
                  <input
                    type="password"
                    className="input"
                    value={registrationCode}
                    onChange={(event) => setRegistrationCode(event.target.value)}
                    placeholder={role === 'teacher' ? 'Teacher code required' : 'Admin code required'}
                    required
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Contact the system administrator for the {role} registration code.
                  </p>
                </div>
              )}

              {error && (
                <p className="md:col-span-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button className="btn-primary md:col-span-2 py-3 text-base" type="submit" disabled={loading}>
                {loading ? 'Creating account...' : 'Register'}
              </button>
            </form>

            <p className="mt-5 text-sm text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-blue-700 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
