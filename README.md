# Nabha Digital Learning System (NDLS)

Offline desktop-first learning platform for rural schools in Nabha.

## Stack

- Frontend: React + TypeScript + TailwindCSS + Recharts
- Desktop: Electron
- Backend: Node.js + Express
- Database: MongoDB (local)

## Modules Included

- Student Module
  - Dashboard, subject browsing, lessons, quiz center, reports
  - Weak area detection (accuracy < 50%)
  - Recommendation feed based on weak subjects/topics and incomplete lessons
- Teacher Module
  - Add lessons (text + video/pdf paths)
  - Create quizzes
  - View student performance and weak learners
- Admin Module
  - Manage users and subjects
  - Monitor usage metrics

## Enterprise Enhancements

- Role-based sign-in for Student, Teacher, and Admin users
- Route-level authorization in frontend
- API role checks for protected operations (teacher/admin writes, admin governance)
- Input validation on critical create endpoints
- Session-based request identity headers for backend authorization

## MongoDB Collections

- Users
- Subjects
- Lessons
- Quizzes
- Results

## Offline Behavior

- No external APIs are used
- Backend runs locally on `http://localhost:4000`
- MongoDB is expected at `mongodb://127.0.0.1:27017/ndls`
- Video/PDF fields reference local file paths

## Project Structure

- `apps/frontend` React UI
- `apps/backend` Express API + Mongoose models + seed script
- `apps/desktop` Electron shell

## Setup

1. Ensure MongoDB is installed and running locally.
2. From workspace root:
   - `npm run seed` (loads sample subjects, lessons, quizzes, users, results)
  - `npm run dev` (builds frontend and opens Electron desktop app)

If sign-in fails, run `npm run seed` again to restore default users.

## Seeded Accounts

- Student: `student@ndls.local` / `student123`
- Teacher: `teacher@ndls.local` / `teacher123`
- Admin: `admin@ndls.local` / `admin123`

## Useful Commands

- `npm run backend` start backend in dev mode
- `npm run frontend` start frontend only
- `npm run dev:web` run Electron with Vite dev server (localhost-based development)
- `npm run build` build frontend for production
- `npm run start` start Electron in production mode

## Notes

- This implementation is intentionally academic and professional with no gamification.
- All data and analytics are generated and consumed offline in the local system.
