const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');

const User = require('./models/User');
const Subject = require('./models/Subject');
const Lesson = require('./models/Lesson');
const Quiz = require('./models/Quiz');
const Result = require('./models/Result');
const AuditEvent = require('./models/AuditEvent');

const app = express();
const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ndls';
const TEACHER_REGISTRATION_CODE = process.env.TEACHER_REGISTRATION_CODE || 'NDLS-TEACHER-2026';
const ADMIN_REGISTRATION_CODE = process.env.ADMIN_REGISTRATION_CODE || 'NDLS-ADMIN-2026';

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

const ALL_ROLES = ['student', 'teacher', 'admin'];

function authorize(allowedRoles = ALL_ROLES) {
  return asyncHandler(async (req, res, next) => {
    const role = req.headers['x-ndls-role'];
    const userId = req.headers['x-ndls-user-id'];

    if (!role || !userId) {
      return res.status(401).json({ message: 'Unauthorized: missing auth headers' });
    }

    const authUser = await User.findById(userId).select('_id role').lean();
    if (!authUser) {
      return res.status(401).json({ message: 'Unauthorized: user not found' });
    }

    if (authUser.role !== role) {
      return res.status(403).json({ message: 'Forbidden: invalid role context' });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(403).json({ message: 'Forbidden: insufficient role permissions' });
    }

    req.authUser = {
      id: String(authUser._id),
      role,
    };

    next();
  });
}

function canAccessUserScope(req, targetUserId) {
  return req.authUser.role !== 'student' || req.authUser.id === String(targetUserId);
}

async function logAuditEvent({ actorId, actorName, actorRole, action, entityType, entityLabel, details = '', severity = 'low' }) {
  try {
    await AuditEvent.create({
      actorId,
      actorName,
      actorRole,
      action,
      entityType,
      entityLabel,
      details,
      severity,
    });
  } catch (error) {
    console.error('Audit log failure:', error.message);
  }
}

function sanitizeUser(user) {
  if (!user) return null;
  const plain = user.toObject ? user.toObject() : user;
  // Remove password before sending user payloads to clients.
  const { password: _password, ...safeUser } = plain;
  return safeUser;
}

app.get('/api/health', (_, res) => {
  res.json({ ok: true, message: 'NDLS backend is running offline.' });
});

app.post(
  '/api/auth/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    res.json({
      token: `ndls-${user._id}-${Date.now()}`,
      user: sanitizeUser(user),
    });

    await logAuditEvent({
      actorId: user._id,
      actorName: user.name,
      actorRole: user.role,
      action: 'login',
      entityType: 'auth',
      entityLabel: 'User Session',
      details: `${user.email} signed in`,
      severity: 'low',
    });
  })
);

app.post(
  '/api/auth/register',
  asyncHandler(async (req, res) => {
    const {
      name,
      email,
      password,
      role: requestedRole,
      registrationCode,
      class: className,
      school,
    } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required.' });
    }

    const role = requestedRole || 'student';
    if (!ALL_ROLES.includes(role)) {
      return res.status(400).json({ message: 'Invalid role provided.' });
    }

    if (role === 'teacher' && registrationCode !== TEACHER_REGISTRATION_CODE) {
      return res.status(403).json({ message: 'Invalid teacher registration code.' });
    }

    if (role === 'admin' && registrationCode !== ADMIN_REGISTRATION_CODE) {
      return res.status(403).json({ message: 'Invalid admin registration code.' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    const createdUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role,
      class: className ? String(className).trim() : '',
      school: school ? String(school).trim() : 'Nabha Government School',
    });

    res.status(201).json({
      token: `ndls-${createdUser._id}-${Date.now()}`,
      user: sanitizeUser(createdUser),
    });

    await logAuditEvent({
      actorId: createdUser._id,
      actorName: createdUser.name,
      actorRole: createdUser.role,
      action: 'register',
      entityType: 'auth',
      entityLabel: 'New Account',
      details: `${createdUser.email} registered as ${createdUser.role}`,
      severity: 'low',
    });
  })
);

app.get('/api/users', authorize(['teacher', 'admin']), asyncHandler(async (req, res) => {
  const query = req.query.role ? { role: req.query.role } : {};
  if (req.query.q) {
    const q = String(req.query.q).trim();
    query.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
    ];
  }

  const users = await User.find(query).select('-password').lean();
  res.json(users);
}));

app.post('/api/users', authorize(['admin']), asyncHandler(async (req, res) => {
  const payload = req.body || {};
  if (!payload.name || !payload.email || !payload.password || !payload.role) {
    return res.status(400).json({ message: 'name, email, password and role are required.' });
  }

  payload.email = String(payload.email).toLowerCase().trim();
  const user = await User.create(payload);
  res.status(201).json(sanitizeUser(user));
}));

app.patch('/api/users/:id/complete-lesson', authorize(['student', 'teacher', 'admin']), asyncHandler(async (req, res) => {
  const { lessonId } = req.body;
  if (!lessonId) {
    return res.status(400).json({ message: 'lessonId is required.' });
  }

  if (!canAccessUserScope(req, req.params.id)) {
    return res.status(403).json({ message: 'Students can only update their own progress.' });
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { completedLessonIds: lessonId } },
    { new: true }
  );

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json(sanitizeUser(user));

  await logAuditEvent({
    actorId: req.authUser.id,
    actorName: user.name,
    actorRole: req.authUser.role,
    action: 'complete_lesson',
    entityType: 'lesson',
    entityLabel: lessonId,
    details: `${user.name} completed a lesson`,
    severity: 'low',
  });
}));

app.get('/api/subjects', authorize(ALL_ROLES), asyncHandler(async (_, res) => {
  const subjects = await Subject.find().sort({ name: 1 }).lean();
  res.json(subjects);
}));

app.post('/api/subjects', authorize(['admin']), asyncHandler(async (req, res) => {
  if (!req.body?.name) {
    return res.status(400).json({ message: 'Subject name is required.' });
  }

  const subject = await Subject.create(req.body);
  res.status(201).json(subject);

  await logAuditEvent({
    actorId: req.authUser.id,
    actorName: 'Administrator',
    actorRole: req.authUser.role,
    action: 'create_subject',
    entityType: 'subject',
    entityLabel: subject.name,
    details: subject.description || '',
    severity: 'medium',
  });
}));

app.get('/api/lessons', authorize(ALL_ROLES), asyncHandler(async (req, res) => {
  const query = req.query.subject ? { subject: req.query.subject } : {};
  if (req.query.topic) {
    query.topic = req.query.topic;
  }
  const lessons = await Lesson.find(query).sort({ createdAt: -1 }).lean();
  res.json(lessons);
}));

app.post('/api/lessons', authorize(['teacher', 'admin']), asyncHandler(async (req, res) => {
  const payload = req.body || {};
  if (!payload.title || !payload.subject || !payload.topic || !payload.content) {
    return res.status(400).json({ message: 'title, subject, topic and content are required.' });
  }

  const lesson = await Lesson.create(req.body);
  res.status(201).json(lesson);

  await logAuditEvent({
    actorId: req.authUser.id,
    actorName: 'Teacher/Admin',
    actorRole: req.authUser.role,
    action: 'create_lesson',
    entityType: 'lesson',
    entityLabel: lesson.title,
    details: `${lesson.subject} - ${lesson.topic}`,
    severity: 'medium',
  });
}));

app.get('/api/quizzes', authorize(ALL_ROLES), asyncHandler(async (req, res) => {
  const query = req.query.subject ? { subject: req.query.subject } : {};
  const quizzes = await Quiz.find(query).sort({ createdAt: -1 }).lean();
  res.json(quizzes);
}));

app.post('/api/quizzes', authorize(['teacher', 'admin']), asyncHandler(async (req, res) => {
  const payload = req.body || {};
  if (!payload.title || !payload.subject || !payload.topic || !Array.isArray(payload.questions)) {
    return res
      .status(400)
      .json({ message: 'title, subject, topic and questions are required.' });
  }

  if (payload.questions.length < 1) {
    return res.status(400).json({ message: 'Quiz must contain at least 1 question.' });
  }

  const invalidQuestion = payload.questions.find((question) => {
    if (!question?.question || !Array.isArray(question.options) || question.options.length !== 4) {
      return true;
    }

    const answerIndex = Number(question.correctAnswer);
    return Number.isNaN(answerIndex) || answerIndex < 0 || answerIndex > 3;
  });

  if (invalidQuestion) {
    return res.status(400).json({ message: 'Each question must have text, 4 options, and a valid correct answer.' });
  }

  const quiz = await Quiz.create(req.body);
  res.status(201).json(quiz);

  await logAuditEvent({
    actorId: req.authUser.id,
    actorName: 'Teacher/Admin',
    actorRole: req.authUser.role,
    action: 'create_quiz',
    entityType: 'quiz',
    entityLabel: quiz.title,
    details: `${quiz.subject} - ${quiz.topic}`,
    severity: 'medium',
  });
}));

app.post('/api/results', authorize(ALL_ROLES), asyncHandler(async (req, res) => {
  const payload = req.body || {};
  const requiredFields = ['userId', 'quizId', 'subject', 'topic', 'score', 'totalQuestions', 'accuracy'];
  for (const field of requiredFields) {
    if (payload[field] === undefined || payload[field] === null) {
      return res.status(400).json({ message: `${field} is required.` });
    }
  }

  if (!canAccessUserScope(req, payload.userId)) {
    return res.status(403).json({ message: 'Students can only submit their own results.' });
  }

  const result = await Result.create(req.body);
  res.status(201).json(result);

  await logAuditEvent({
    actorId: req.authUser.id,
    actorName: 'Learner',
    actorRole: req.authUser.role,
    action: 'submit_result',
    entityType: 'result',
    entityLabel: result.subject,
    details: `Accuracy ${result.accuracy}% for ${result.topic}`,
    severity: result.accuracy < 50 ? 'high' : 'low',
  });
}));

app.get('/api/results/:userId', authorize(ALL_ROLES), asyncHandler(async (req, res) => {
  if (!canAccessUserScope(req, req.params.userId)) {
    return res.status(403).json({ message: 'Students can only view their own results.' });
  }

  const results = await Result.find({ userId: req.params.userId }).sort({ date: -1 }).lean();
  res.json(results);
}));

app.get('/api/analytics/:userId', authorize(ALL_ROLES), asyncHandler(async (req, res) => {
  if (!canAccessUserScope(req, req.params.userId)) {
    return res.status(403).json({ message: 'Students can only view their own analytics.' });
  }

  const user = await User.findById(req.params.userId).lean();
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const [results, lessons] = await Promise.all([
    Result.find({ userId: req.params.userId }).lean(),
    Lesson.find().lean(),
  ]);

  const lessonCountBySubject = lessons.reduce((acc, lesson) => {
    acc[lesson.subject] = (acc[lesson.subject] || 0) + 1;
    return acc;
  }, {});

  const completedLessons = new Set((user.completedLessonIds || []).map((id) => String(id)));
  const completedBySubject = lessons.reduce((acc, lesson) => {
    if (completedLessons.has(String(lesson._id))) {
      acc[lesson.subject] = (acc[lesson.subject] || 0) + 1;
    }
    return acc;
  }, {});

  const subjectScores = {};
  const weakTopics = [];

  for (const result of results) {
    if (!subjectScores[result.subject]) {
      subjectScores[result.subject] = { attempts: 0, totalAccuracy: 0, totalScore: 0 };
    }

    subjectScores[result.subject].attempts += 1;
    subjectScores[result.subject].totalAccuracy += result.accuracy;
    subjectScores[result.subject].totalScore += result.score;

    if (result.accuracy < 50) {
      weakTopics.push({
        subject: result.subject,
        topic: result.topic,
        accuracy: result.accuracy,
      });
    }
  }

  const subjectPerformance = Object.entries(subjectScores).map(([subject, value]) => ({
    subject,
    attempts: value.attempts,
    averageAccuracy: Number((value.totalAccuracy / value.attempts).toFixed(1)),
    averageScore: Number((value.totalScore / value.attempts).toFixed(1)),
    completedLessons: completedBySubject[subject] || 0,
    totalLessons: lessonCountBySubject[subject] || 0,
  }));

  const weakSubjects = subjectPerformance
    .filter((item) => item.averageAccuracy < 50)
    .map((item) => item.subject);

  const totalQuizzes = results.length;
  const averageAccuracy = totalQuizzes
    ? Number((results.reduce((sum, item) => sum + item.accuracy, 0) / totalQuizzes).toFixed(1))
    : 0;

  res.json({
    totalQuizzes,
    averageAccuracy,
    subjectPerformance,
    weakSubjects,
    weakTopics,
  });
}));

app.get('/api/recommendations/:userId', authorize(ALL_ROLES), asyncHandler(async (req, res) => {
  if (!canAccessUserScope(req, req.params.userId)) {
    return res.status(403).json({ message: 'Students can only view their own recommendations.' });
  }

  const user = await User.findById(req.params.userId).lean();
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const [analyticsResponse, lessons] = await Promise.all([
    Result.find({ userId: user._id }).lean(),
    Lesson.find().lean(),
  ]);

  const weakSubjects = new Set();
  const weakTopics = new Set();

  for (const result of analyticsResponse) {
    if (result.accuracy < 50) {
      weakSubjects.add(result.subject);
      weakTopics.add(`${result.subject}::${result.topic}`);
    }
  }

  const completed = new Set((user.completedLessonIds || []).map((id) => String(id)));

  const recommendations = lessons
    .filter((lesson) => {
      const weakTopicKey = `${lesson.subject}::${lesson.topic}`;
      return (
        weakSubjects.has(lesson.subject) ||
        weakTopics.has(weakTopicKey) ||
        !completed.has(String(lesson._id))
      );
    })
    .slice(0, 10)
    .map((lesson) => ({
      lessonId: lesson._id,
      title: lesson.title,
      subject: lesson.subject,
      topic: lesson.topic,
      reason: weakSubjects.has(lesson.subject)
        ? 'Subject needs improvement'
        : !completed.has(String(lesson._id))
          ? 'Incomplete lesson'
          : 'Topic needs revision',
    }));

  res.json(recommendations);
}));

app.get('/api/teacher/students/performance', authorize(['teacher', 'admin']), asyncHandler(async (_, res) => {
  const students = await User.find({ role: 'student' }).lean();
  const summaries = [];

  for (const student of students) {
    const results = await Result.find({ userId: student._id }).lean();
    const averageAccuracy = results.length
      ? Number((results.reduce((sum, r) => sum + r.accuracy, 0) / results.length).toFixed(1))
      : 0;

    summaries.push({
      studentId: student._id,
      name: student.name,
      class: student.class,
      totalQuizzes: results.length,
      averageAccuracy,
      weak: averageAccuracy < 50,
    });
  }

  res.json(summaries);
}));

app.get('/api/admin/usage', authorize(['admin']), asyncHandler(async (_, res) => {
  const [users, subjects, lessons, quizzes, results] = await Promise.all([
    User.countDocuments(),
    Subject.countDocuments(),
    Lesson.countDocuments(),
    Quiz.countDocuments(),
    Result.countDocuments(),
  ]);

  res.json({ users, subjects, lessons, quizzes, results });
}));

app.get('/api/audit-events', authorize(['student', 'teacher', 'admin']), asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit || 15), 50);
  const query = req.authUser.role === 'student' ? { actorId: req.authUser.id } : {};
  const events = await AuditEvent.find(query).sort({ createdAt: -1 }).limit(limit).lean();
  res.json(events);
}));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong', error: err.message });
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    app.listen(PORT, () => {
      console.log(`NDLS backend running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start backend:', error.message);
    process.exit(1);
  }
}

startServer();
