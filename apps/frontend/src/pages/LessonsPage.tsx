import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ToastProvider';
import { getLessons, getSubjects, markLessonComplete } from '../services/api';
import type { Lesson, Subject, User } from '../types';

function buildExplanationPoints(content: string) {
  return content
    .split(/[.!?]/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4);
}

export function LessonsPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [student, setStudent] = useState<User | null>(user);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'title' | 'topic'>('title');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [completedOnly, setCompletedOnly] = useState(false);
  const [bookmarked, setBookmarked] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem('ndls-bookmarked-lessons') || '[]') as string[]
  );

  useEffect(() => {
    async function load() {
      const allSubjects = await getSubjects();
      setSubjects(allSubjects);
      setStudent(user);
      if (allSubjects[0]) {
        setSelectedSubject(allSubjects[0].name);
      }
    }
    load();
  }, [user]);

  useEffect(() => {
    if (!selectedSubject) return;
    getLessons(selectedSubject).then(setLessons);
  }, [selectedSubject]);

  async function completeLesson(lessonId: string) {
    if (!student) return;
    const updated = await markLessonComplete(student._id, lessonId);
    setStudent(updated);
    saveRecentLesson(lessonId);
    pushToast('Lesson marked as completed.', 'success');
  }

  function saveRecentLesson(lessonId: string) {
    const previous = JSON.parse(localStorage.getItem('ndls-recent-lessons') || '[]') as string[];
    const updated = [lessonId, ...previous.filter((item) => item !== lessonId)].slice(0, 12);
    localStorage.setItem('ndls-recent-lessons', JSON.stringify(updated));
  }

  function toggleBookmark(lessonId: string) {
    const updated = bookmarked.includes(lessonId)
      ? bookmarked.filter((item) => item !== lessonId)
      : [lessonId, ...bookmarked];
    setBookmarked(updated);
    localStorage.setItem('ndls-bookmarked-lessons', JSON.stringify(updated));
    pushToast(
      bookmarked.includes(lessonId) ? 'Bookmark removed.' : 'Lesson bookmarked.',
      'info'
    );
  }

  const filteredLessons = [...lessons]
    .filter((lesson) => {
      const q = query.toLowerCase();
      const matchesQuery = (
        lesson.title.toLowerCase().includes(q) ||
        lesson.topic.toLowerCase().includes(q) ||
        lesson.content.toLowerCase().includes(q)
      );

      const isBookmarked = bookmarked.includes(lesson._id);
      const isCompleted = Boolean(student?.completedLessonIds?.includes(lesson._id));

      if (bookmarkedOnly && !isBookmarked) return false;
      if (completedOnly && !isCompleted) return false;

      return matchesQuery;
    })
    .sort((a, b) => a[sortBy].localeCompare(b[sortBy]));

  return (
    <div className="space-y-4 page-enter tone-lessons">
      <h1 className="page-title">Lesson Management</h1>
      <p className="page-subtitle">Access text lessons, offline videos, and PDFs by subject.</p>

      <div className="flex flex-wrap gap-2">
        {subjects.map((subject) => (
          <button
            key={subject._id}
            onClick={() => setSelectedSubject(subject.name)}
              className={`filter-badge ${selectedSubject === subject.name ? 'active' : ''}`}
          >
            {subject.name}
          </button>
        ))}
      </div>

        <div className="form-grid form-grid-2">
        <input
          className="input"
          placeholder="Search lessons by title, topic, or content"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select className="input" value={sortBy} onChange={(event) => setSortBy(event.target.value as 'title' | 'topic')}>
          <option value="title">Sort by Title</option>
          <option value="topic">Sort by Topic</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={`filter-badge ${bookmarkedOnly ? 'active' : ''}`}
          onClick={() => setBookmarkedOnly((prev) => !prev)}
        >
          {bookmarkedOnly ? 'Showing Bookmarks' : 'Bookmarked Only'}
        </button>
        <button
          type="button"
          className={`filter-badge ${completedOnly ? 'active' : ''}`}
          onClick={() => setCompletedOnly((prev) => !prev)}
        >
          {completedOnly ? 'Showing Completed' : 'Completed Only'}
        </button>
        <span className="dashboard-chip">
          Showing {filteredLessons.length} of {lessons.length}
        </span>
      </div>

        <div className="cards-grid">
        {filteredLessons.length === 0 && <p className="text-sm text-slate-500">No lessons available for this filter.</p>}
        {filteredLessons.map((lesson) => {
          const done = student?.completedLessonIds?.includes(lesson._id);
          const isBookmarked = bookmarked.includes(lesson._id);
          const explanationPoints = buildExplanationPoints(lesson.content);
          return (
              <article key={lesson._id} className="section-card card-base">
                <h2 className="card-title">{lesson.title}</h2>
                <p className="card-subtitle">
                {lesson.subject} - {lesson.topic}
              </p>
                <p className="card-content mt-3">{lesson.content}</p>
              <div className="mt-3 space-y-1 text-sm text-slate-600">
                <p><span className="font-semibold text-slate-700">Video:</span> {lesson.videoPath ? 'Available from teacher upload' : 'Not uploaded'}</p>
                <p><span className="font-semibold text-slate-700">PDF:</span> {lesson.pdfPath || 'Not uploaded'}</p>
              </div>
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-sm font-semibold text-slate-800">Lesson Explanation</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                  {explanationPoints.length > 0 ? (
                    explanationPoints.map((point) => <li key={point}>{point}</li>)
                  ) : (
                    <li>Study the lesson title, topic, and summary before attempting the quiz.</li>
                  )}
                </ul>
              </div>
              <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                Video playback is disabled here so no random clip shows. The lesson text and explanation above are the study guide.
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => completeLesson(lesson._id)} className="btn-primary" type="button">
                  {done ? 'Completed' : 'Mark as Completed'}
                </button>
                <button
                  onClick={() => toggleBookmark(lesson._id)}
                  className="btn-secondary"
                  type="button"
                >
                  {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
