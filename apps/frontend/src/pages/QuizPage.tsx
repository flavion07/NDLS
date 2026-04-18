import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ToastProvider';
import { getQuizzes, getSubjects, submitResult } from '../services/api';
import { AnimatedPage } from '../components/AnimatedPage';
import { AnimatedCard } from '../components/AnimatedCard';
import { containerVariants, listItemVariants } from '../utils/animations';
import type { Quiz, User } from '../types';

const TARGET_SUBJECT_QUESTIONS = 20;
const QUIZ_PROGRESS_KEY_PREFIX = 'ndls-quiz-progress';

type QuizProgressSnapshot = {
  quizId: string;
  answers: Record<number, number>;
  timeLeft: number;
  currentQuestionIndex: number;
  totalQuestions: number;
};

function buildProgressKey(subject: string) {
  return `${QUIZ_PROGRESS_KEY_PREFIX}-${subject.toLowerCase().replace(/\s+/g, '-')}`;
}

function buildSubjectQuiz(subject: string, data: Quiz[]): Quiz | null {
  if (data.length === 0) return null;

  const questionPool = data.flatMap((quiz) => quiz.questions);
  if (questionPool.length === 0) return null;

  const questions = [...questionPool.slice(0, TARGET_SUBJECT_QUESTIONS)];
  let variantIndex = 1;

  while (questions.length < TARGET_SUBJECT_QUESTIONS) {
    const source = questionPool[questions.length % questionPool.length];
    questions.push({
      ...source,
      question: `${source.question} (Practice ${variantIndex})`,
    });
    variantIndex += 1;
  }

  return {
    ...data[0],
    title: `${subject} Quiz Center Set`,
    topic: 'Mixed Topics',
    questions,
  };
}

export function QuizPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [subjects, setSubjects] = useState<string[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [feedback, setFeedback] = useState<string>('');
  const [student, setStudent] = useState<User | null>(user);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isQuizStarted, setIsQuizStarted] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [resumeSnapshot, setResumeSnapshot] = useState<QuizProgressSnapshot | null>(null);

  useEffect(() => {
    async function load() {
      const subjectData = await getSubjects();
      const names = subjectData.map((s) => s.name);
      setSubjects(names);
      setSelectedSubject(names[0] || '');
      setStudent(user);
    }

    load();
  }, [user]);

  useEffect(() => {
    if (!selectedSubject) return;

    getQuizzes(selectedSubject).then((data) => {
      setQuizzes(data);
      const builtQuiz = buildSubjectQuiz(selectedSubject, data);
      setSelectedQuiz(builtQuiz);

      const progressKey = buildProgressKey(selectedSubject);
      const rawSnapshot = localStorage.getItem(progressKey);
      let parsedSnapshot: QuizProgressSnapshot | null = null;

      if (rawSnapshot && builtQuiz) {
        try {
          const candidate = JSON.parse(rawSnapshot) as QuizProgressSnapshot;
          const isCompatible =
            candidate.quizId === builtQuiz._id &&
            candidate.totalQuestions === builtQuiz.questions.length &&
            candidate.timeLeft > 0;
          parsedSnapshot = isCompatible ? candidate : null;
        } catch {
          parsedSnapshot = null;
        }
      }

      if (!parsedSnapshot) {
        localStorage.removeItem(progressKey);
      }

      setResumeSnapshot(parsedSnapshot);
      setAnswers({});
      setFeedback('');
      setTimeLeft(0);
      setIsQuizStarted(false);
      setHasSubmitted(false);
      setCurrentQuestionIndex(0);
    });
  }, [selectedSubject]);

  useEffect(() => {
    if (!selectedQuiz || !isQuizStarted || !selectedSubject) return;

    const payload: QuizProgressSnapshot = {
      quizId: selectedQuiz._id,
      answers,
      timeLeft,
      currentQuestionIndex,
      totalQuestions: selectedQuiz.questions.length,
    };

    localStorage.setItem(buildProgressKey(selectedSubject), JSON.stringify(payload));
  }, [answers, currentQuestionIndex, isQuizStarted, selectedQuiz, selectedSubject, timeLeft]);

  useEffect(() => {
    if (!selectedQuiz || !isQuizStarted || timeLeft <= 0) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [isQuizStarted, selectedQuiz, timeLeft]);

  useEffect(() => {
    if (!isQuizStarted || timeLeft !== 0 || !selectedQuiz || !student) return;
    handleSubmit(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isQuizStarted, timeLeft]);

  const totalQuestions = selectedQuiz?.questions.length ?? 0;

  const score = useMemo(() => {
    if (!selectedQuiz) return 0;

    return selectedQuiz.questions.reduce((total, question, index) => {
      return answers[index] === question.correctAnswer ? total + 1 : total;
    }, 0);
  }, [answers, selectedQuiz]);

  async function handleSubmit(autoSubmit = false) {
    if (!selectedQuiz || !student) return;

    if (!autoSubmit && Object.keys(answers).length < totalQuestions) {
      setFeedback('Please answer all questions before submitting.');
      pushToast('Please complete all quiz answers.', 'info');
      return;
    }

    const accuracy = totalQuestions ? Number(((score / totalQuestions) * 100).toFixed(1)) : 0;

    await submitResult({
      userId: student._id,
      quizId: selectedQuiz._id,
      subject: selectedQuiz.subject,
      topic: selectedQuiz.topic,
      score,
      totalQuestions,
      accuracy,
    });

    setFeedback(
      `Score: ${score}/${totalQuestions} | Accuracy: ${accuracy}%. ${
        accuracy < 50 ? 'This topic is marked as weak.' : 'Good progress.'
      }`
    );
    if (selectedSubject) {
      localStorage.removeItem(buildProgressKey(selectedSubject));
    }
    setIsQuizStarted(false);
    setHasSubmitted(true);
    setResumeSnapshot(null);
    pushToast(autoSubmit ? 'Time ended. Quiz auto-submitted.' : 'Quiz submitted successfully.', 'success');
  }

  function handleStartQuiz() {
    if (!selectedQuiz) return;

    setAnswers({});
    setFeedback('');
    setTimeLeft(selectedQuiz.questions.length * 15);
    setIsQuizStarted(true);
    setHasSubmitted(false);
    setCurrentQuestionIndex(0);
    setResumeSnapshot(null);
    pushToast('Quiz started. Best of luck!', 'info');
  }

  function handleResumeQuiz() {
    if (!selectedQuiz || !resumeSnapshot) return;

    setAnswers(resumeSnapshot.answers);
    setTimeLeft(resumeSnapshot.timeLeft);
    setCurrentQuestionIndex(
      Math.min(Math.max(resumeSnapshot.currentQuestionIndex, 0), selectedQuiz.questions.length - 1)
    );
    setFeedback('');
    setHasSubmitted(false);
    setIsQuizStarted(true);
    pushToast('Resumed your saved quiz attempt.', 'info');
  }

  function handleStartFreshQuiz() {
    if (selectedSubject) {
      localStorage.removeItem(buildProgressKey(selectedSubject));
    }
    setResumeSnapshot(null);
    handleStartQuiz();
  }

  const currentQuestion = selectedQuiz?.questions[currentQuestionIndex];

  return (
    <AnimatedPage className="space-y-4 tone-quiz">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="page-title">Quiz System</h1>
        <p className="page-subtitle">Take subject quizzes with immediate feedback and score summary.</p>
      </motion.div>

      <motion.div 
        className="flex gap-2 flex-wrap"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {subjects.map((subject) => (
          <motion.button
            key={subject}
            onClick={() => setSelectedSubject(subject)}
            className={`filter-badge ${selectedSubject === subject ? 'active' : ''}`}
            variants={listItemVariants}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {subject}
          </motion.button>
        ))}
      </motion.div>

      {selectedQuiz ? (
        <AnimatedCard className="section-card space-y-4 p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="section-heading">{selectedQuiz?.title}</h2>
            <p className="text-sm text-slate-600">
              Topic: {selectedQuiz?.topic} | Difficulty: {selectedQuiz?.difficulty}
            </p>
            <p className="mt-2 text-xs font-semibold text-blue-700">
              Progress: {Object.keys(answers).length}/{totalQuestions} answered
            </p>
            <p className={`mt-1 text-xs font-semibold ${timeLeft < 20 && isQuizStarted ? 'text-red-700' : 'text-slate-600'}`}>
              Time Left: {Math.max(timeLeft, 0)} sec
            </p>
          </motion.div>

          {!isQuizStarted && (
            <div className="flex flex-wrap gap-2">
              {resumeSnapshot ? (
                <>
                  <button onClick={handleResumeQuiz} className="btn-primary" type="button">
                    Resume Quiz
                  </button>
                  <button onClick={handleStartFreshQuiz} className="btn-secondary" type="button">
                    Start Fresh
                  </button>
                </>
              ) : (
                <button onClick={handleStartQuiz} className="btn-primary" type="button">
                  {hasSubmitted ? 'Retake Quiz' : 'Start Quiz'}
                </button>
              )}
            </div>
          )}

          {isQuizStarted && (
            <>
              {currentQuestion && (
                <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-3">
                  <p className="font-medium text-slate-800">
                    Q{currentQuestionIndex + 1}. {currentQuestion.question}
                  </p>
                  <div className="mt-2 space-y-1">
                    {currentQuestion.options.map((option, optionIndex) => (
                      <label
                        key={`${currentQuestion.question}-${optionIndex}`}
                        className="flex items-center gap-2 rounded-md px-2 py-1 text-sm text-slate-700 transition hover:bg-white"
                      >
                        <input
                          type="radio"
                          name={`q-${currentQuestionIndex}`}
                          checked={answers[currentQuestionIndex] === optionIndex}
                          onChange={() => setAnswers((prev) => ({ ...prev, [currentQuestionIndex]: optionIndex }))}
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {selectedQuiz?.questions.map((_, index) => {
                  const answered = answers[index] !== undefined;
                  const active = index === currentQuestionIndex;
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setCurrentQuestionIndex(index)}
                      className={`rounded-md border px-2 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-teal-700 bg-teal-700 text-white'
                          : answered
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentQuestionIndex === 0}
                >
                  Previous Question
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setCurrentQuestionIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
                  disabled={currentQuestionIndex === totalQuestions - 1}
                >
                  Next Question
                </button>
              </div>

              <button onClick={() => handleSubmit(false)} className="btn-primary" type="button">
                Submit Quiz
              </button>
            </>
          )}

          {feedback && (
            <motion.p 
              className="rounded-xl bg-blue-50 p-3 text-sm font-medium text-blue-900"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {feedback}
            </motion.p>
          )}
        </AnimatedCard>
      ) : (
        <p className="text-slate-600">
          {quizzes.length > 0
            ? 'No questions available for this subject yet.'
            : 'No quizzes available for this subject.'}
        </p>
      )}
    </AnimatedPage>
  );
}
