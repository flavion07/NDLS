import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ToastProvider';
import { getAnalytics, getLessons, getRecommendations, getSubjects } from '../services/api';
import { AnimatedPage } from '../components/AnimatedPage';
import { AnimatedCard } from '../components/AnimatedCard';
import { containerVariants, listItemVariants } from '../utils/animations';
import type { AnalyticsResponse, Lesson, Recommendation, Subject } from '../types';

const STUDY_GOAL_KEY = 'ndls-study-goal';
const RECENT_LESSONS_KEY = 'ndls-recent-lessons';
const BOOKMARKED_LESSONS_KEY = 'ndls-bookmarked-lessons';

function readStoredStringArray(key: string) {
  if (typeof localStorage === 'undefined') return [] as string[];

  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as string[]) : [];
  } catch {
    return [];
  }
}

function loadStudyGoal() {
  if (typeof localStorage === 'undefined') return 5;

  const stored = localStorage.getItem(STUDY_GOAL_KEY);
  const parsed = stored ? Number(stored) : 5;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 5;
}

export function StudentDashboard() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studyGoal, setStudyGoal] = useState(() => loadStudyGoal());
  const [recommendationQuery, setRecommendationQuery] = useState('');
  const [showAllRecommendations, setShowAllRecommendations] = useState(false);

  useEffect(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STUDY_GOAL_KEY, String(studyGoal));
    }
  }, [studyGoal]);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const [subjectData, lessonData, analyticsData, recommendationData] = await Promise.all([
          getSubjects(),
          getLessons(),
          getAnalytics(user._id),
          getRecommendations(user._id),
        ]);

        if (!active) return;

        setSubjects(subjectData);
        setAllLessons(lessonData);
        setAnalytics(analyticsData);
        setRecommendations(recommendationData);
      } catch (apiError: unknown) {
        if (!active) return;
        if (axios.isAxiosError(apiError)) {
          setError(apiError.response?.data?.message || 'Unable to load your dashboard.');
        } else {
          setError('Unable to load your dashboard.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [user]);

  const completedCount = analytics?.subjectPerformance?.reduce((sum, item) => sum + item.completedLessons, 0) || 0;
  const goalProgress = Math.min(100, Math.round((completedCount / Math.max(studyGoal, 1)) * 100));

  const recentLessons = useMemo(() => {
    const recentIds = readStoredStringArray(RECENT_LESSONS_KEY);
    return recentIds
      .map((id) => allLessons.find((lesson) => lesson._id === id))
      .filter((lesson): lesson is Lesson => Boolean(lesson))
      .slice(0, 4);
  }, [allLessons]);

  const bookmarkedLessons = useMemo(() => {
    const bookmarkedIds = readStoredStringArray(BOOKMARKED_LESSONS_KEY);
    return bookmarkedIds
      .map((id) => allLessons.find((lesson) => lesson._id === id))
      .filter((lesson): lesson is Lesson => Boolean(lesson))
      .slice(0, 4);
  }, [allLessons]);

  const filteredRecommendations = useMemo(() => {
    const query = recommendationQuery.trim().toLowerCase();
    if (!query) return recommendations;

    return recommendations.filter((item) => {
      return (
        item.title.toLowerCase().includes(query) ||
        item.subject.toLowerCase().includes(query) ||
        item.topic.toLowerCase().includes(query) ||
        item.reason.toLowerCase().includes(query)
      );
    });
  }, [recommendationQuery, recommendations]);

  const visibleRecommendations = showAllRecommendations
    ? filteredRecommendations
    : filteredRecommendations.slice(0, 4);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  function saveGoal() {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STUDY_GOAL_KEY, String(studyGoal));
    }

    pushToast('Weekly study goal updated.', 'success');
  }

  function resetGoal() {
    setStudyGoal(5);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STUDY_GOAL_KEY, '5');
    }
    pushToast('Study goal reset to default (5).', 'info');
  }

  return (
    <AnimatedPage className="page-layout tone-student">
      <motion.div 
        className="dashboard-hero grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] lg:items-stretch"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <motion.div variants={listItemVariants}>
          <h1 className="page-title">Student Dashboard</h1>
          <p className="page-subtitle">Structured offline learning with lessons, quizzes, and progress insights.</p>
          <p className="mt-2 text-sm font-semibold text-slate-700">
            {greeting}, {user?.name || 'Student'}.
          </p>
          <motion.div 
            className="dashboard-chip-row"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.span className="dashboard-chip" variants={listItemVariants}>Offline Mode</motion.span>
            <motion.span className="dashboard-chip" variants={listItemVariants}>Goal {studyGoal}/week</motion.span>
            <motion.span className="dashboard-chip" variants={listItemVariants}>Progress {goalProgress}%</motion.span>
            <motion.span className="dashboard-chip" variants={listItemVariants}>
              {analytics?.averageAccuracy && analytics.averageAccuracy >= 80
                ? 'Performance: Strong'
                : analytics?.averageAccuracy && analytics.averageAccuracy >= 50
                  ? 'Performance: Developing'
                  : 'Performance: Needs Focus'}
            </motion.span>
          </motion.div>
          <motion.div className="mt-3 flex flex-wrap gap-2" variants={containerVariants} initial="hidden" animate="visible">
            <motion.div variants={listItemVariants} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link to="/lessons" className="btn-secondary">Open Lessons</Link>
            </motion.div>
            <motion.div variants={listItemVariants} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link to="/quiz" className="btn-secondary">Start Quiz</Link>
            </motion.div>
            <motion.div variants={listItemVariants} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link to="/reports" className="btn-secondary">View Reports</Link>
            </motion.div>
          </motion.div>
        </motion.div>

        <AnimatedCard className="section-card card-base border-emerald-100 bg-white/70 p-4">
          <h2 className="section-heading text-base">At a Glance</h2>
          <motion.div 
            className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div className="rounded-lg bg-emerald-50 p-3" variants={listItemVariants}>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Lessons Ready</p>
              <p className="mt-1 text-2xl font-bold text-emerald-900">{allLessons.length}</p>
            </motion.div>
            <motion.div className="rounded-lg bg-blue-50 p-3" variants={listItemVariants}>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Saved Lessons</p>
              <p className="mt-1 text-2xl font-bold text-blue-900">{recentLessons.length + bookmarkedLessons.length}</p>
            </motion.div>
            <motion.div className="rounded-lg bg-amber-50 p-3" variants={listItemVariants}>
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Recommendation Matches</p>
              <p className="mt-1 text-2xl font-bold text-amber-900">{filteredRecommendations.length}</p>
            </motion.div>
            <motion.div className="rounded-lg bg-slate-50 p-3" variants={listItemVariants}>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Weak Subjects</p>
              <p className="mt-1 text-2xl font-bold text-slate-800">{analytics?.weakSubjects?.length ?? 0}</p>
            </motion.div>
          </motion.div>
        </AnimatedCard>
      </motion.div>

      {error && (
        <motion.div 
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {error}
        </motion.div>
      )}

      {loading && (
        <motion.section 
          className="stats-grid"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {[1, 2, 3, 4].map((i) => (
            <motion.div key={i} className="skeleton h-20" variants={listItemVariants} />
          ))}
        </motion.section>
      )}

      <motion.section 
        className="stats-grid"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {[
          { title: 'Active Student', value: user?.name ?? 'Loading...' },
          { title: 'Subjects', value: String(subjects.length) },
          { title: 'Quizzes Taken', value: String(analytics?.totalQuizzes ?? 0) },
          { title: 'Overall Accuracy', value: `${analytics?.averageAccuracy ?? 0}%` },
        ].map((stat, index) => (
          <motion.div key={index} variants={listItemVariants}>
            <StatCard title={stat.title} value={stat.value} />
          </motion.div>
        ))}
      </motion.section>

      <AnimatedCard className="section-card card-base">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="section-heading">Study Goal Tracker</h2>
            <p className="card-subtitle">Set a weekly lesson completion goal and track your progress.</p>
          </div>
          <motion.div 
            className="flex items-center gap-2"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.input
              className="input w-24"
              type="number"
              min={1}
              value={studyGoal}
              onChange={(event) => setStudyGoal(Number(event.target.value || 1))}
              variants={listItemVariants}
            />
            <motion.button 
              className="btn-primary" 
              type="button" 
              onClick={saveGoal}
              variants={listItemVariants}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Save Goal
            </motion.button>
            <motion.button 
              className="btn-secondary" 
              type="button" 
              onClick={resetGoal}
              variants={listItemVariants}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Reset
            </motion.button>
          </motion.div>
        </div>
        <motion.div 
          className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div 
            className="h-full rounded-full bg-blue-700"
            initial={{ width: 0 }}
            animate={{ width: `${goalProgress}%` }}
            transition={{ duration: 1 }}
          />
        </motion.div>
        <p className="mt-2 text-sm text-slate-700">
          {completedCount} lessons completed out of goal {studyGoal} ({goalProgress}%)
        </p>
      </AnimatedCard>

      <AnimatedCard className="section-card card-base">
        <h2 className="section-heading">Weak Area Detection</h2>
        {analytics?.weakSubjects?.length ? (
          <motion.ul 
            className="topic-list"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {analytics.weakSubjects.map((subject) => (
              <motion.li 
                key={subject} 
                className="topic-list-item"
                variants={listItemVariants}
              >
                {subject} needs focused revision (accuracy below 50%).
              </motion.li>
            ))}
          </motion.ul>
        ) : (
          <p className="mt-2 card-subtitle">No weak subjects currently detected.</p>
        )}
      </AnimatedCard>

      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={containerVariants}
      >
        <h2 className="section-heading">Recommended Lessons</h2>
        <motion.div 
          className="mt-3 flex flex-wrap items-center gap-2"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.input
            className="input max-w-xs"
            placeholder="Search recommendations"
            value={recommendationQuery}
            onChange={(event) => setRecommendationQuery(event.target.value)}
            variants={listItemVariants}
          />
          <motion.span className="dashboard-chip" variants={listItemVariants}>
            {filteredRecommendations.length} matches
          </motion.span>
        </motion.div>
        <motion.div 
          className="mt-3 cards-grid"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {visibleRecommendations.length ? (
            visibleRecommendations.map((item) => (
              <AnimatedCard key={item.lessonId} className="section-card card-base">
                <h3 className="card-title">{item.title}</h3>
                <p className="card-subtitle">
                  {item.subject} - {item.topic}
                </p>
                <p className="mt-3 inline-block rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">
                  {item.reason}
                </p>
              </AnimatedCard>
            ))
          ) : (
            <p className="card-subtitle">Recommendations will appear after quiz activity.</p>
          )}
        </motion.div>
        {filteredRecommendations.length > 4 && (
          <motion.button
            type="button"
            className="btn-secondary mt-3"
            onClick={() => setShowAllRecommendations((prev) => !prev)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {showAllRecommendations ? 'Show Top 4' : 'Show All Recommendations'}
          </motion.button>
        )}
      </motion.section>

      <motion.section 
        className="cards-grid"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        <AnimatedCard className="section-card card-base">
          <h3 className="card-title">Continue Learning</h3>
          <motion.div 
            className="mt-2 space-y-2"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {recentLessons.length === 0 && <p className="card-subtitle">No recent lessons yet.</p>}
            {recentLessons.map((lesson) => (
              <motion.div 
                key={lesson._id} 
                className="rounded-lg bg-slate-50 p-2"
                variants={listItemVariants}
                whileHover={{ x: 4 }}
              >
                <p className="card-title text-sm">{lesson.title}</p>
                <p className="card-subtitle text-xs">
                  {lesson.subject} - {lesson.topic}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </AnimatedCard>

        <AnimatedCard className="section-card card-base">
          <h3 className="card-title">Bookmarked Lessons</h3>
          <motion.div 
            className="mt-2 space-y-2"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {bookmarkedLessons.length === 0 && <p className="card-subtitle">No bookmarks added.</p>}
            {bookmarkedLessons.map((lesson) => (
              <motion.div 
                key={lesson._id} 
                className="rounded-lg bg-slate-50 p-2"
                variants={listItemVariants}
                whileHover={{ x: 4 }}
              >
                <p className="card-title text-sm">{lesson.title}</p>
                <p className="card-subtitle text-xs">
                  {lesson.subject} - {lesson.topic}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </AnimatedCard>
      </motion.section>
    </AnimatedPage>
  );
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <motion.div 
      className="section-card card-base stat-card"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <p className="card-subtitle">{title}</p>
      <p className="metric-value">{value}</p>
    </motion.div>
  );
}
