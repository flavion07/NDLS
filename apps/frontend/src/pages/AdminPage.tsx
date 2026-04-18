import { useEffect, useState } from 'react';
import type * as React from 'react';
import { useToast } from '../components/ToastProvider';
import { createSubject, createUser, getAdminUsage, getAuditEvents, getUsers } from '../services/api';
import type { User } from '../types';
import type { AuditEvent } from '../types/audit';

export function AdminPage() {
  const { pushToast } = useToast();
  const [usage, setUsage] = useState<Record<string, number>>({});
  const [users, setUsers] = useState<User[]>([]);
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'role'>('name');
  const [roleFilter, setRoleFilter] = useState<'all' | User['role']>('all');
  const [schoolFilter, setSchoolFilter] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [events, setEvents] = useState<AuditEvent[]>([]);

  useEffect(() => {
    Promise.all([getAdminUsage(), getUsers(), getAuditEvents(15)]).then(([usageData, usersData, auditEvents]) => {
      setUsage(usageData);
      setUsers(usersData);
      setEvents(auditEvents);
    });
  }, []);

  async function handleCreateSubject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await createSubject({
      name: String(form.get('name') || ''),
      description: String(form.get('description') || ''),
      topics: String(form.get('topics') || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    });
    setMessage('Subject created successfully.');
    pushToast('Subject created.', 'success');
    event.currentTarget.reset();
  }

  async function handleCreateUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await createUser({
      name: String(form.get('userName') || ''),
      email: String(form.get('email') || ''),
      password: String(form.get('password') || ''),
      role: String(form.get('role') || 'student') as User['role'],
      class: String(form.get('className') || ''),
      school: String(form.get('school') || 'Nabha Government School'),
    });
    setMessage('User created successfully.');
    pushToast('User account created.', 'success');
    event.currentTarget.reset();
  }

  const filteredUsers = users
    .filter((account) => {
      const q = query.toLowerCase();
      const matchesQuery = (
        account.name.toLowerCase().includes(q) ||
        account.email.toLowerCase().includes(q) ||
        account.role.toLowerCase().includes(q)
      );
      const matchesRole = roleFilter === 'all' ? true : account.role === roleFilter;
      const matchesSchool = schoolFilter === 'all' ? true : account.school === schoolFilter;
      return matchesQuery && matchesRole && matchesSchool;
    })
    .sort((a, b) => {
      if (sortBy === 'role') {
        return a.role.localeCompare(b.role);
      }
      return a.name.localeCompare(b.name);
    });

  const schools = Array.from(new Set(users.map((item) => item.school).filter(Boolean))).sort();
  const roleCounts = users.reduce(
    (acc, current) => {
      acc[current.role] += 1;
      return acc;
    },
    { student: 0, teacher: 0, admin: 0 }
  );

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const pagedUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize);

  function resetDirectoryFilters() {
    setQuery('');
    setSortBy('name');
    setRoleFilter('all');
    setSchoolFilter('all');
    setPage(1);
  }

  function exportUsersCsv() {
    const header = ['Name', 'Email', 'Role', 'Class', 'School'];
    const rows = filteredUsers.map((item) => [item.name, item.email, item.role, item.class || '-', item.school]);
    const csv = [header, ...rows]
      .map((line) => line.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ndls-user-directory.csv';
    link.click();
    URL.revokeObjectURL(url);
    pushToast('User directory exported.', 'success');
  }

  return (
    <div className="space-y-6 page-enter tone-admin">
      <div className="dashboard-hero grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] xl:items-stretch">
        <div>
          <h1 className="page-title">Admin Module</h1>
          <p className="page-subtitle">Manage users, subjects, content flow, and monitor system usage.</p>
          <div className="dashboard-chip-row">
            <span className="dashboard-chip">Users {users.length}</span>
            <span className="dashboard-chip">Subjects {Object.keys(usage).length}</span>
            <span className="dashboard-chip">Audit Alerts {events.filter((event) => event.severity === 'high').length}</span>
          </div>
        </div>
        <div className="section-card card-base border-emerald-100 bg-white/70 p-4">
          <h2 className="section-heading text-base">Admin Snapshot</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-lg bg-emerald-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Students</p>
              <p className="mt-1 text-2xl font-bold text-emerald-900">{roleCounts.student}</p>
            </div>
            <div className="rounded-lg bg-blue-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Teachers</p>
              <p className="mt-1 text-2xl font-bold text-blue-900">{roleCounts.teacher}</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Admins</p>
              <p className="mt-1 text-2xl font-bold text-amber-900">{roleCounts.admin}</p>
            </div>
          </div>
        </div>
      </div>

        <section className="stats-grid">
        {Object.entries(usage).map(([key, value]) => (
            <div key={key} className="section-card card-base stat-card">
              <p className="card-subtitle capitalize">{key}</p>
            <p className="text-2xl font-bold text-blue-900">{value}</p>
          </div>
        ))}
      </section>

        <section className="cards-grid items-start lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="section-card card-base stat-card">
            <p className="card-subtitle">Users Added</p>
          <p className="mt-1 text-2xl font-bold text-blue-900">
            {events.filter((event) => event.action === 'register' || event.action === 'create_user').length}
          </p>
        </div>
          <div className="section-card card-base stat-card">
            <p className="card-subtitle">Content Changes</p>
          <p className="mt-1 text-2xl font-bold text-blue-900">
            {events.filter((event) => event.action === 'create_lesson' || event.action === 'create_quiz' || event.action === 'create_subject').length}
          </p>
        </div>
          <div className="section-card card-base stat-card">
            <p className="card-subtitle">Audit Alerts</p>
          <p className="mt-1 text-2xl font-bold text-blue-900">
            {events.filter((event) => event.severity === 'high').length}
          </p>
        </div>
      </section>

        <section className="cards-grid">
          <form onSubmit={handleCreateUser} className="section-card form-section">
            <h2 className="section-heading">Create User</h2>
          <input name="userName" placeholder="Name" required className="input" />
          <input name="email" placeholder="Email" required className="input" />
          <input name="password" type="password" placeholder="Password" required className="input" />
          <select name="role" className="input" defaultValue="student">
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
            <option value="admin">Admin</option>
          </select>
          <input name="className" placeholder="Class" className="input" />
          <input name="school" placeholder="School" className="input" />
          <button className="btn-primary" type="submit">
            Add User
          </button>
        </form>

          <form onSubmit={handleCreateSubject} className="section-card form-section">
            <h2 className="section-heading">Create Subject</h2>
          <input name="name" placeholder="Subject name" required className="input" />
          <input name="description" placeholder="Description" required className="input" />
          <input name="topics" placeholder="Topics (comma separated)" className="input" />
          <button className="btn-primary" type="submit">
            Add Subject
          </button>
          {message && <p className="text-sm text-green-700">{message}</p>}
        </form>
      </section>

      <section className="section-card p-4">
          <h2 className="section-heading">User Directory</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="dashboard-chip">Students {roleCounts.student}</span>
          <span className="dashboard-chip">Teachers {roleCounts.teacher}</span>
          <span className="dashboard-chip">Admins {roleCounts.admin}</span>
          <button type="button" className="btn-secondary" onClick={exportUsersCsv}>Export Directory CSV</button>
        </div>
        <input
          className="input mt-3"
          placeholder="Search by name, email, or role"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-2">
            <span>Sort:</span>
            <select
              className="input w-44"
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value as 'name' | 'role');
                setPage(1);
              }}
            >
              <option value="name">Name (A-Z)</option>
              <option value="role">Role</option>
            </select>
            <select
              className="input w-40"
              value={roleFilter}
              onChange={(event) => {
                setRoleFilter(event.target.value as 'all' | User['role']);
                setPage(1);
              }}
            >
              <option value="all">All Roles</option>
              <option value="student">Students</option>
              <option value="teacher">Teachers</option>
              <option value="admin">Admins</option>
            </select>
            <select
              className="input w-48"
              value={schoolFilter}
              onChange={(event) => {
                setSchoolFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Schools</option>
              {schools.map((school) => (
                <option key={school} value={school}>{school}</option>
              ))}
            </select>
            <button type="button" className="btn-secondary" onClick={resetDirectoryFilters}>Reset</button>
          </div>
          <span>
            Page {page}/{totalPages} | Showing {filteredUsers.length} users
          </span>
        </div>
        <div className="table-shell mt-3 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="text-slate-700">
                <th className="py-2">Name</th>
                <th className="py-2">Role</th>
                <th className="py-2">Class</th>
                <th className="py-2">School</th>
              </tr>
            </thead>
            <tbody>
              {pagedUsers.map((user) => (
                <tr key={user._id}>
                  <td className="py-2">{user.name}</td>
                  <td className="py-2 capitalize">{user.role}</td>
                  <td className="py-2">{user.class || '-'}</td>
                  <td className="py-2">{user.school}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={page === 1}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      </section>

    </div>
  );
}
