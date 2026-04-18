import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { getAnalytics, getStudents } from '../services/api';
import type { AnalyticsResponse, User } from '../types';

export function ReportsPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [students, setStudents] = useState<User[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      if (!user) {
        return;
      }

      if (user.role === 'student') {
        const data = await getAnalytics(user._id);
        if (!active) return;

        setAnalytics(data);
        setStudents([user]);
        setSelectedStudentId(user._id);
        return;
      }

      const allStudents = await getStudents();
      if (!active) return;

      setStudents(allStudents);
      const firstStudentId = allStudents[0]?._id || '';
      setSelectedStudentId(firstStudentId);

      if (firstStudentId) {
        const data = await getAnalytics(firstStudentId);
        if (active) {
          setAnalytics(data);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!selectedStudentId || user?.role === 'student') return;

    let active = true;
    getAnalytics(selectedStudentId).then((data) => {
      if (active) {
        setAnalytics(data);
      }
    });

    return () => {
      active = false;
    };
  }, [selectedStudentId, user?.role]);

  function exportCsv() {
    const rows = analytics?.subjectPerformance || [];
    const header = ['Subject', 'Attempts', 'Average Accuracy', 'Average Score', 'Completed Lessons'];
    const body = rows.map((row) => [
      row.subject,
      String(row.attempts),
      String(row.averageAccuracy),
      String(row.averageScore),
      String(row.completedLessons),
    ]);
    const csv = [header, ...body].map((line) => line.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ndls-performance-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page-layout page-enter tone-reports">
      <div className="dashboard-hero flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="page-title">Performance Analytics</h1>
          <p className="page-subtitle">Track subject-wise performance, quiz scores, and accuracy trends.</p>
          <div className="dashboard-chip-row">
            <span className="dashboard-chip">Subjects {analytics?.subjectPerformance?.length ?? 0}</span>
            <span className="dashboard-chip">Weak Topics {analytics?.weakTopics?.length ?? 0}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={exportCsv}>
            Export CSV
          </button>
          <button type="button" className="btn-secondary" onClick={() => window.print()}>
            Print Report
          </button>
        </div>
      </div>

      {user?.role !== 'student' && (
        <section className="section-card card-base max-w-sm">
          <label className="form-label mb-2">Select Student</label>
          <select
            className="input"
            value={selectedStudentId}
            onChange={(event) => setSelectedStudentId(event.target.value)}
          >
            {students.map((student) => (
              <option key={student._id} value={student._id}>
                {student.name} {student.class ? `(${student.class})` : ''}
              </option>
            ))}
          </select>
        </section>
      )}

      <section className="stats-grid">
        <Metric title="Total Quizzes" value={String(analytics?.totalQuizzes ?? 0)} />
        <Metric title="Average Accuracy" value={`${analytics?.averageAccuracy ?? 0}%`} />
        <Metric title="Weak Topics" value={String(analytics?.weakTopics?.length ?? 0)} />
      </section>

      <section className="cards-grid">
        <section className="section-card card-base">
          <h2 className="section-heading">Subject-wise Performance</h2>
          <div className="mt-4 h-72 rounded-xl border border-slate-200 bg-white p-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.subjectPerformance || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="subject" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="averageAccuracy" fill="#1d4ed8" name="Avg Accuracy" />
                <Bar dataKey="completedLessons" fill="#60a5fa" name="Completed Lessons" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="section-card card-base border-red-100 bg-gradient-to-br from-red-50 to-white">
          <h2 className="section-heading text-red-900">Weak Topics</h2>
          <p className="card-subtitle text-red-800">Topics with accuracy below 50% are flagged automatically.</p>
          <ul className="topic-list">
            {(analytics?.weakTopics || []).map((item, idx) => (
              <li key={`${item.topic}-${idx}`} className="topic-list-item border-red-200 bg-red-50/70 text-red-900">
                {item.subject} - {item.topic}: {item.accuracy}%
              </li>
            ))}
          </ul>
        </section>
      </section>
    </div>
  );
}

function Metric({ title, value }: { title: string; value: string }) {
  return (
    <div className="section-card card-base stat-card">
      <p className="card-subtitle">{title}</p>
      <p className="metric-value">{value}</p>
    </div>
  );
}
