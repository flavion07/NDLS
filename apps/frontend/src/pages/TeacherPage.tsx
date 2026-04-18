import { useEffect, useMemo, useState } from 'react';
import { useToast } from '../components/ToastProvider';
import { createLesson, createQuiz, getAuditEvents, getStudentPerformance, getSubjects } from '../services/api';
import type { StudentSummary, Subject } from '../types';
import type { AuditEvent } from '../types/audit';

type LessonDraft = {
  title: string;
  subject: string;
  topic: string;
  content: string;
  videoPath: string;
  pdfPath: string;
};

type QuizQuestionDraft = {
  question: string;
  options: [string, string, string, string];
  correctAnswer: number;
};

type QuizDraft = {
  title: string;
  subject: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questions: QuizQuestionDraft[];
};

const LESSON_DRAFT_KEY = 'ndls-teacher-lesson-draft';
const QUIZ_DRAFT_KEY = 'ndls-teacher-quiz-draft';

const lessonTemplates: Array<{ id: string; label: string; draft: Partial<LessonDraft> }> = [
  {
    id: 'revision',
    label: 'Revision Session',
    draft: {
      title: 'Revision and Recap',
      topic: 'Revision',
      content:
        'Review the key concepts, answer short practice questions, and discuss common mistakes before the next quiz.',
      videoPath: 'offline/media/revision.mp4',
      pdfPath: 'offline/docs/revision-notes.pdf',
    },
  },
  {
    id: 'concept',
    label: 'Concept Lesson',
    draft: {
      title: 'Core Concept Lesson',
      topic: 'Concepts',
      content:
        'Introduce the core topic, explain the main steps, and end with a guided practice activity.',
      videoPath: 'offline/media/concept-lesson.mp4',
      pdfPath: 'offline/docs/concept-handout.pdf',
    },
  },
  {
    id: 'remedial',
    label: 'Remedial Support',
    draft: {
      title: 'Remedial Support Class',
      topic: 'Support',
      content:
        'Focus on weak areas first, use simpler examples, and build confidence with short checks for understanding.',
      videoPath: 'offline/media/remedial-support.mp4',
      pdfPath: 'offline/docs/remedial-practice.pdf',
    },
  },
];

const quizBlueprints: Array<{ id: string; label: string; draft: Partial<QuizDraft> }> = [
  {
    id: 'diagnostic',
    label: 'Diagnostic Check',
    draft: {
      title: 'Diagnostic Check',
      topic: 'Baseline',
      difficulty: 'Easy',
      questions: [
        {
          question: 'What is the first step in solving a lesson problem?',
          options: ['Read carefully', 'Guess quickly', 'Skip to the answer', 'Submit instantly'],
          correctAnswer: 0,
        },
        {
          question: 'Which approach helps most with revision?',
          options: ['Rote memorization only', 'Practice and review', 'Ignoring mistakes', 'Random answers'],
          correctAnswer: 1,
        },
      ],
    },
  },
  {
    id: 'practice',
    label: 'Practice Quiz',
    draft: {
      title: 'Practice Quiz',
      topic: 'Practice',
      difficulty: 'Medium',
      questions: [
        {
          question: 'Which option best describes guided learning?',
          options: ['No support', 'Step-by-step practice', 'Only reading once', 'Skipping examples'],
          correctAnswer: 1,
        },
        {
          question: 'What should a student do after a wrong answer?',
          options: ['Ignore it', 'Review the topic', 'Quit the quiz', 'Delete the lesson'],
          correctAnswer: 1,
        },
        {
          question: 'Why are quizzes useful?',
          options: ['They delay learning', 'They show understanding', 'They replace lessons', 'They remove revision'],
          correctAnswer: 1,
        },
      ],
    },
  },
  {
    id: 'exit-ticket',
    label: 'Exit Ticket',
    draft: {
      title: 'Exit Ticket',
      topic: 'Exit Check',
      difficulty: 'Easy',
      questions: [
        {
          question: 'What is one thing you should review before the next class?',
          options: ['Everything new', 'Only the first page', 'Nothing', 'A random topic'],
          correctAnswer: 0,
        },
      ],
    },
  },
];

function createEmptyQuestion(): QuizQuestionDraft {
  return { question: '', options: ['', '', '', ''], correctAnswer: 0 };
}

function normalizeQuestions(questions: QuizQuestionDraft[] = []): QuizQuestionDraft[] {
  const normalized = questions.map((question) => ({
    question: question?.question || '',
    options: [
      question?.options?.[0] || '',
      question?.options?.[1] || '',
      question?.options?.[2] || '',
      question?.options?.[3] || '',
    ] as [string, string, string, string],
    correctAnswer: Number.isFinite(Number(question?.correctAnswer)) ? Number(question.correctAnswer) : 0,
  }));

  const meaningful = normalized.filter(
    (question) => question.question.trim().length > 0 || question.options.some((option) => option.trim().length > 0)
  );

  return meaningful.length > 0 ? meaningful : [createEmptyQuestion()];
}

function readStoredJson<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;

  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

function loadLessonDraft(): LessonDraft {
  return readStoredJson<LessonDraft>(LESSON_DRAFT_KEY, {
    title: '',
    subject: '',
    topic: '',
    content: '',
    videoPath: '',
    pdfPath: '',
  });
}

function loadQuizDraft(): QuizDraft {
  const fallback: QuizDraft = {
    title: '',
    subject: '',
    topic: '',
    difficulty: 'Medium',
    questions: [createEmptyQuestion()],
  };

  const parsed = readStoredJson<QuizDraft>(QUIZ_DRAFT_KEY, fallback);
  return {
    ...parsed,
    questions: normalizeQuestions(parsed.questions),
  };
}

function bandLabel(accuracy: number) {
  if (accuracy < 50) return 'Needs support';
  if (accuracy < 80) return 'Developing';
  return 'Strong';
}

function bandDescription(accuracy: number) {
  if (accuracy < 50) return 'Schedule a recovery lesson and extra practice.';
  if (accuracy < 80) return 'Assign guided practice and review the hardest topic.';
  return 'Use extension work and a quick challenge quiz.';
}

function buildCsvRows(students: StudentSummary[]) {
  const header = ['Student,Class,Quizzes,Average Accuracy,Status'];
  const rows = students.map((student) =>
    [
      student.name,
      student.class,
      String(student.totalQuizzes),
      `${student.averageAccuracy}%`,
      student.weak ? 'Needs Support' : 'On Track',
    ]
      .map((value) => `"${String(value).replace(/"/g, '""')}"`)
      .join(',')
  );

  return [...header, ...rows].join('\r\n');
}

export function TeacherPage() {
  const { pushToast } = useToast();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [lessonDraft, setLessonDraft] = useState<LessonDraft>(() => loadLessonDraft());
  const [quizDraft, setQuizDraft] = useState<QuizDraft>(() => loadQuizDraft());
  const [lessonMessage, setLessonMessage] = useState('');
  const [quizMessage, setQuizMessage] = useState('');
  const [search, setSearch] = useState('');
  const [weakOnly, setWeakOnly] = useState(false);
  const [topPerformersOnly, setTopPerformersOnly] = useState(false);
  const [quizActiveOnly, setQuizActiveOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'accuracy' | 'quizzes'>('accuracy');
  const [classFilter, setClassFilter] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  useEffect(() => {
    let active = true;

    Promise.all([getSubjects(), getStudentPerformance(), getAuditEvents(12)]).then(
      ([subjectData, studentData, auditEvents]) => {
        if (!active) return;
        setSubjects(subjectData);
        setStudents(studentData);
        setEvents(auditEvents);
      }
    );

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LESSON_DRAFT_KEY, JSON.stringify(lessonDraft));
    }
  }, [lessonDraft]);

  useEffect(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(QUIZ_DRAFT_KEY, JSON.stringify(quizDraft));
    }
  }, [quizDraft]);

  const defaultSubject = subjects[0]?.name || '';
  const classOptions = useMemo(
    () => ['all', ...Array.from(new Set(students.map((student) => student.class).filter(Boolean)))],
    [students]
  );

  const filteredStudents = useMemo(
    () =>
      students
        .filter((student) => {
          const matchesSearch = student.name.toLowerCase().includes(search.toLowerCase());
          const matchesWeak = weakOnly ? student.weak : true;
          const matchesTopPerformers = topPerformersOnly ? student.averageAccuracy >= 80 : true;
          const matchesQuizActivity = quizActiveOnly ? student.totalQuizzes > 0 : true;
          const matchesClass = classFilter === 'all' ? true : student.class === classFilter;
          return matchesSearch && matchesWeak && matchesTopPerformers && matchesQuizActivity && matchesClass;
        })
        .sort((a, b) => {
          if (sortBy === 'name') return a.name.localeCompare(b.name);
          if (sortBy === 'quizzes') return b.totalQuizzes - a.totalQuizzes;
          return b.averageAccuracy - a.averageAccuracy;
        }),
    [classFilter, quizActiveOnly, search, sortBy, students, topPerformersOnly, weakOnly]
  );

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedStudents = filteredStudents.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const weakStudents = students.filter((student) => student.weak);
  const averageAccuracy = students.length
    ? Math.round(students.reduce((sum, student) => sum + student.averageAccuracy, 0) / students.length)
    : 0;
  const totalLessonsCreated = events.filter((event) => event.action === 'create_lesson').length;
  const totalQuizzesPublished = events.filter((event) => event.action === 'create_quiz').length;
  const highPriorityAlerts = events.filter((event) => event.severity === 'high').length;
  const estimatedQuizDurationMinutes = Math.ceil((quizDraft.questions.length * 15) / 60);

  function applyLessonTemplate(templateId: string) {
    const template = lessonTemplates.find((item) => item.id === templateId);
    if (!template) return;

    setLessonDraft((prev) => ({
      ...prev,
      ...template.draft,
      subject: prev.subject || defaultSubject,
    }));
    pushToast(`${template.label} loaded into the lesson form.`, 'info');
  }

  function applyQuizBlueprint(blueprintId: string) {
    const blueprint = quizBlueprints.find((item) => item.id === blueprintId);
    if (!blueprint) return;

    setQuizDraft((prev) => ({
      ...prev,
      title: blueprint.draft.title || prev.title,
      topic: blueprint.draft.topic || prev.topic,
      difficulty: blueprint.draft.difficulty || prev.difficulty,
      subject: prev.subject || defaultSubject,
      questions: normalizeQuestions(blueprint.draft.questions),
    }));
    pushToast(`${blueprint.label} loaded into the quiz form.`, 'info');
  }

  async function submitLesson(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await createLesson({ ...lessonDraft, subject: lessonDraft.subject || defaultSubject });
    setLessonMessage('Lesson added successfully.');
    pushToast('Lesson saved successfully.', 'success');
    setLessonDraft({ title: '', subject: defaultSubject, topic: '', content: '', videoPath: '', pdfPath: '' });
    if (typeof localStorage !== 'undefined') localStorage.removeItem(LESSON_DRAFT_KEY);
  }

  async function submitQuiz(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const questions = quizDraft.questions
      .filter((question) => question.question.trim().length > 0)
      .map((question) => ({
        question: question.question,
        options: question.options,
        correctAnswer: Number(question.correctAnswer),
      }));

    if (questions.length === 0) {
      setQuizMessage('Add at least one question before publishing the quiz.');
      pushToast('Quiz needs at least one question.', 'error');
      return;
    }

    await createQuiz({
      title: quizDraft.title,
      subject: quizDraft.subject || defaultSubject,
      topic: quizDraft.topic,
      difficulty: quizDraft.difficulty,
      questions,
    });

    setQuizMessage('Quiz created successfully.');
    pushToast('Quiz published successfully.', 'success');
    setQuizDraft({
      title: '',
      subject: defaultSubject,
      topic: '',
      difficulty: 'Medium',
      questions: [createEmptyQuestion()],
    });
    if (typeof localStorage !== 'undefined') localStorage.removeItem(QUIZ_DRAFT_KEY);
  }

  function updateQuizQuestion(index: number, value: Partial<QuizQuestionDraft>) {
    setQuizDraft((prev) => ({
      ...prev,
      questions: prev.questions.map((question, questionIndex) =>
        questionIndex === index ? { ...question, ...value } : question
      ),
    }));
  }

  function updateQuizOption(questionIndex: number, optionIndex: number, value: string) {
    setQuizDraft((prev) => ({
      ...prev,
      questions: prev.questions.map((question, currentIndex) => {
        if (currentIndex !== questionIndex) return question;
        const options = [...question.options] as [string, string, string, string];
        options[optionIndex] = value;
        return { ...question, options };
      }),
    }));
  }

  function addQuizQuestion() {
    setQuizDraft((prev) => ({
      ...prev,
      questions: [...prev.questions, createEmptyQuestion()],
    }));
    pushToast('Question added to quiz builder.', 'info');
  }

  function removeLastQuizQuestion() {
    setQuizDraft((prev) => {
      if (prev.questions.length <= 1) return prev;
      return {
        ...prev,
        questions: prev.questions.slice(0, -1),
      };
    });
    pushToast('Removed last question.', 'info');
  }

  function resetStudentFilters() {
    setSearch('');
    setWeakOnly(false);
    setTopPerformersOnly(false);
    setQuizActiveOnly(false);
    setSortBy('accuracy');
    setClassFilter('all');
    setPage(1);
    pushToast('Student filters reset.', 'info');
  }

  function clearQuizBuilder() {
    setQuizDraft({
      title: '',
      subject: defaultSubject,
      topic: '',
      difficulty: 'Medium',
      questions: [createEmptyQuestion()],
    });
    if (typeof localStorage !== 'undefined') localStorage.removeItem(QUIZ_DRAFT_KEY);
    setQuizMessage('');
    pushToast('Quiz builder cleared.', 'info');
  }

  function exportCsv() {
    const csv = buildCsvRows(filteredStudents);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = 'ndls-teacher-students.csv';
    link.click();
    URL.revokeObjectURL(url);
    pushToast('Student performance exported as CSV.', 'success');
  }

  function printReport() {
    window.print();
    pushToast('Print dialog opened for the teacher report.', 'info');
  }

  return (
    <div className="page-layout page-enter tone-teacher">
      <div className="dashboard-hero grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] xl:items-stretch">
        <div>
          <h1 className="page-title">Teacher Module</h1>
          <p className="page-subtitle">A compact teaching workstation for lesson design, quiz creation, and learner support.</p>
          <p className="mt-2 card-subtitle">
            Teaching activity: {totalLessonsCreated} lessons created, {totalQuizzesPublished} quizzes published, and {highPriorityAlerts} high priority alerts.
          </p>
          <div className="dashboard-chip-row">
            <span className="dashboard-chip">Students {students.length}</span>
            <span className="dashboard-chip">Accuracy {averageAccuracy}%</span>
            <span className="dashboard-chip">Support Cases {weakStudents.length}</span>
          </div>
        </div>
        <div className="section-card card-base border-emerald-100 bg-white/70 p-4">
          <h2 className="section-heading text-base">Teacher Overview</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-lg bg-emerald-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Lessons Created</p>
              <p className="mt-1 text-2xl font-bold text-emerald-900">{totalLessonsCreated}</p>
            </div>
            <div className="rounded-lg bg-blue-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Quizzes Published</p>
              <p className="mt-1 text-2xl font-bold text-blue-900">{totalQuizzesPublished}</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Students Monitored</p>
              <p className="mt-1 text-2xl font-bold text-amber-900">{students.length}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={exportCsv}>Export CSV</button>
            <button type="button" className="btn-secondary" onClick={printReport}>Print Report</button>
          </div>
        </div>
      </div>

      <section className="stats-grid">
        <StatCard title="Students Monitored" value={students.length} />
        <StatCard title="Average Accuracy" value={`${averageAccuracy}%`} />
        <StatCard title="Needs Support" value={weakStudents.length} />
        <StatCard title="High Priority Alerts" value={highPriorityAlerts} />
      </section>

      <section className="cards-grid items-start lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)]">
        <div className="section-card card-base">
          <div className="section-header">
            <h2 className="section-heading">Student Performance Monitoring</h2>
            <p className="card-subtitle">Page {currentPage} of {totalPages}</p>
          </div>

          <div className="control-bar mt-4">
            <input className="input" placeholder="Search students by name" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
            <select className="input" value={classFilter} onChange={(event) => { setClassFilter(event.target.value); setPage(1); }}>
              {classOptions.map((className) => (
                <option key={className} value={className}>{className === 'all' ? 'All Classes' : `Class ${className}`}</option>
              ))}
            </select>
            <select className="input" value={sortBy} onChange={(event) => { setSortBy(event.target.value as 'name' | 'accuracy' | 'quizzes'); setPage(1); }}>
              <option value="accuracy">Highest Accuracy</option>
              <option value="name">Alphabetical</option>
              <option value="quizzes">Most Quizzes</option>
            </select>
            <button type="button" className="btn-secondary" onClick={() => { setWeakOnly((prev) => !prev); setPage(1); }}>
              {weakOnly ? 'Show All Students' : 'Weak Students Only'}
            </button>
            <button type="button" className="btn-secondary" onClick={() => { setTopPerformersOnly((prev) => !prev); setPage(1); }}>
              {topPerformersOnly ? 'Show All Performance Bands' : 'Top Performers (80%+)'}
            </button>
            <button type="button" className="btn-secondary" onClick={() => { setQuizActiveOnly((prev) => !prev); setPage(1); }}>
              {quizActiveOnly ? 'Include Inactive' : 'Quiz Active Only'}
            </button>
            <button type="button" className="btn-secondary" onClick={resetStudentFilters}>
              Reset Filters
            </button>
          </div>

          <div className="table-shell mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="text-slate-700">
                  <th className="py-2">Student</th>
                  <th className="py-2">Class</th>
                  <th className="py-2">Quizzes</th>
                  <th className="py-2">Avg Accuracy</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {pagedStudents.length === 0 ? (
                  <tr>
                    <td className="py-4 text-sm text-slate-500" colSpan={5}>No matching students found.</td>
                  </tr>
                ) : (
                  pagedStudents.map((student) => (
                    <tr key={student.studentId}>
                      <td className="py-2">{student.name}</td>
                      <td className="py-2">{student.class || '-'}</td>
                      <td className="py-2">{student.totalQuizzes}</td>
                      <td className="py-2">{student.averageAccuracy}%</td>
                      <td className="py-2">
                        <span className={`rounded px-2 py-1 text-xs font-semibold ${student.weak ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {student.weak ? 'Needs Support' : 'On Track'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setPage((prev) => Math.max(1, prev - 1))} disabled={currentPage === 1}>Previous</button>
            <button type="button" className="btn-secondary" onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages}>Next</button>
          </div>
        </div>

        <div className="section-card card-base">
          <div className="section-header">
            <h2 className="section-heading">Intervention Planner</h2>
            <p className="card-subtitle">Suggested follow-up actions for learners who need support.</p>
          </div>
          <div className="mt-4 space-y-3">
            {weakStudents.slice(0, 4).map((student) => (
              <div key={student.studentId} className="rounded-xl border border-red-100 bg-red-50/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="card-title text-sm">{student.name}</p>
                  <span className="rounded-full bg-white px-2 py-1 text-xs font-bold text-red-700">{student.averageAccuracy}%</span>
                </div>
                <p className="card-subtitle mt-1 text-sm">{bandLabel(student.averageAccuracy)}</p>
                <p className="mt-2 text-sm text-slate-700">{bandDescription(student.averageAccuracy)}</p>
              </div>
            ))}
            {weakStudents.length === 0 && <p className="text-sm text-slate-500">No students currently need intervention.</p>}
          </div>
        </div>
      </section>

      <section className="cards-grid items-start lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <form onSubmit={submitLesson} className="section-card card-base form-section">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="section-heading">Lesson Studio</h2>
              <p className="card-subtitle">Save lesson drafts, apply templates, and publish content quickly.</p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Drafted</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {lessonTemplates.map((template) => (
              <button key={template.id} type="button" className="btn-secondary" onClick={() => applyLessonTemplate(template.id)}>{template.label}</button>
            ))}
          </div>

          <div className="form-grid form-grid-2">
            <input className="input" placeholder="Lesson title" value={lessonDraft.title} onChange={(event) => setLessonDraft((prev) => ({ ...prev, title: event.target.value }))} required />
            <select className="input" value={lessonDraft.subject || defaultSubject} onChange={(event) => setLessonDraft((prev) => ({ ...prev, subject: event.target.value }))} required>
              <option value="">Select subject</option>
              {subjects.map((subject) => <option key={subject._id} value={subject.name}>{subject.name}</option>)}
            </select>
            <input className="input" placeholder="Topic" value={lessonDraft.topic} onChange={(event) => setLessonDraft((prev) => ({ ...prev, topic: event.target.value }))} required />
            <input className="input" placeholder="Offline video path" value={lessonDraft.videoPath} onChange={(event) => setLessonDraft((prev) => ({ ...prev, videoPath: event.target.value }))} />
            <input className="input" placeholder="Offline PDF path" value={lessonDraft.pdfPath} onChange={(event) => setLessonDraft((prev) => ({ ...prev, pdfPath: event.target.value }))} />
          </div>

          <textarea className="input min-h-32" placeholder="Lesson content" value={lessonDraft.content} onChange={(event) => setLessonDraft((prev) => ({ ...prev, content: event.target.value }))} required />

          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" type="submit">Save Lesson</button>
            <button className="btn-secondary" type="button" onClick={() => { setLessonDraft({ title: '', subject: defaultSubject, topic: '', content: '', videoPath: '', pdfPath: '' }); if (typeof localStorage !== 'undefined') localStorage.removeItem(LESSON_DRAFT_KEY); pushToast('Lesson draft cleared.', 'info'); }}>
              Clear Draft
            </button>
          </div>

          {lessonMessage && <p className="text-sm text-green-700">{lessonMessage}</p>}
        </form>

        <form onSubmit={submitQuiz} className="section-card card-base form-section">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="section-heading">Quiz Builder</h2>
              <p className="card-subtitle">Create an offline assessment with no fixed question limit.</p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-blue-700">{quizDraft.difficulty}</span>
          </div>
          <p className="card-subtitle">Estimated duration: about {estimatedQuizDurationMinutes} minute(s) for {quizDraft.questions.length} question(s).</p>

          <div className="flex flex-wrap gap-2">
            {quizBlueprints.map((blueprint) => (
              <button key={blueprint.id} type="button" className="btn-secondary" onClick={() => applyQuizBlueprint(blueprint.id)}>{blueprint.label}</button>
            ))}
            <button type="button" className="btn-secondary" onClick={addQuizQuestion}>Add Question</button>
            <button type="button" className="btn-secondary" onClick={removeLastQuizQuestion} disabled={quizDraft.questions.length <= 1}>Remove Last</button>
          </div>

          <div className="form-grid form-grid-2">
            <input className="input" placeholder="Quiz title" value={quizDraft.title} onChange={(event) => setQuizDraft((prev) => ({ ...prev, title: event.target.value }))} required />
            <select className="input" value={quizDraft.subject || defaultSubject} onChange={(event) => setQuizDraft((prev) => ({ ...prev, subject: event.target.value }))} required>
              <option value="">Select subject</option>
              {subjects.map((subject) => <option key={subject._id} value={subject.name}>{subject.name}</option>)}
            </select>
            <input className="input" placeholder="Topic" value={quizDraft.topic} onChange={(event) => setQuizDraft((prev) => ({ ...prev, topic: event.target.value }))} required />
            <select className="input" value={quizDraft.difficulty} onChange={(event) => setQuizDraft((prev) => ({ ...prev, difficulty: event.target.value as QuizDraft['difficulty'] }))}>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div className="space-y-4">
            {quizDraft.questions.map((question, index) => (
              <div key={index} className="rounded-xl border border-blue-200 bg-blue-50/40 p-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="card-title">Question {index + 1}</h3>
                  <select className="input w-36" value={question.correctAnswer} onChange={(event) => updateQuizQuestion(index, { correctAnswer: Number(event.target.value) })}>
                    <option value={0}>Answer A</option>
                    <option value={1}>Answer B</option>
                    <option value={2}>Answer C</option>
                    <option value={3}>Answer D</option>
                  </select>
                </div>
                <input className="input mt-3" placeholder="Question text" value={question.question} onChange={(event) => updateQuizQuestion(index, { question: event.target.value })} />
                <div className="form-grid form-grid-2 mt-3">
                  {question.options.map((option, optionIndex) => (
                    <input key={optionIndex} className="input" placeholder={`Option ${String.fromCharCode(65 + optionIndex)}`} value={option} onChange={(event) => updateQuizOption(index, optionIndex, event.target.value)} />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button className="btn-primary" type="submit">Publish Quiz</button>
          <button className="btn-secondary" type="button" onClick={clearQuizBuilder}>Clear Quiz Builder</button>
          {quizMessage && <p className="text-sm text-green-700">{quizMessage}</p>}
        </form>
      </section>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="section-card card-base stat-card">
      <p className="card-subtitle">{title}</p>
      <p className="metric-value">{value}</p>
    </div>
  );
}
