# KaamConnect

**Tagline:** *“Connecting Local Skills with Local Opportunities.”*

KaamConnect is a modern, responsive, community-based job and skill matching web application built to connect **daily wage workers** with **local employers**.

---

## Tech Stack

- **Frontend:** React.js 18 (Vite 5)
- **Styling:** Tailwind CSS 3 (Deep Navy & Teal startup marketplace theme)
- **Backend / Database:** Firebase Cloud Firestore
- **Authentication:** Firebase Authentication (separate Worker, Employer & Admin portals)
- **File Storage:** Firebase Storage (optional worker profile photos)
- **Icons:** Lucide React
- **AI Endpoint (Optional):** Vercel Serverless Function (`/api/recommend`) with server-side API key only & deterministic rule-based fallback
- **Hosting:** Vercel (`vercel.json` included)

---

## Core Features Implemented

1. **Startup-Style Landing Page (`HomePage`)**: Hero search, Find Jobs / Hire Workers CTAs, 10 popular job categories, How It Works, Featured Jobs, Featured Workers, Platform Stats, Testimonials, Footer.
2. **Worker Registration & Login**: 11 registration fields including mobile number, optional email, profile photo upload, town/village, skills, experience, expected daily wage, preferred category, bio, and **privacy controls** (`isPublic`, `sharePhone`, `shareEmail`). Workers can sign in using their **10-digit mobile number OR email address**.
3. **Employer Registration & Login**: 7 registration fields including company/employer name, contact person, mobile, email, password, business location, and employer type.
4. **Worker Dashboard**: Welcome header, profile completion %, Smart Skill Matches, AI-assisted explanations & upskilling suggestions, recent jobs, applied jobs with status (`Pending`, `Accepted`, `Rejected`), saved jobs, profile editor (with availability toggle), notifications, logout.
5. **Employer Dashboard**: KPI cards (total jobs, active jobs, applications received, available workers), post/edit/close/reopen/delete job listings, applicant review with match %, accept/reject with automatic worker in-app notifications, skilled workers browser, notifications.
6. **Find Jobs Page**: Search by title/keyword, filter by skill, location, category, daily wage range, and experience, sort by latest/wage/skill match, Load More pagination, Save/Apply/Contact/Report actions.
7. **Find Skilled Workers Page**: Directory respecting worker privacy choices, filtered by skill, location, category, experience, max daily wage, and availability.
8. **Transparent Smart Skill Matching Engine (`src/utils/matchingEngine.js`)**:
   - Matching Skills: **35%**
   - Location Compatibility (with town cluster proximity): **25%**
   - Expected Daily Wage Compatibility: **15%**
   - Work Experience: **15%**
   - Job Category Preference: **10%**
   - Total = **100%** (deterministic — zero randomness).
9. **AI-Assisted Job Recommendations (`/api/recommend.js`)**: Explains *why* jobs match and suggests practical adjacent skills. Uses server-side `GEMINI_API_KEY` only when configured; otherwise safely falls back to the built-in rule-based engine.
10. **Admin Dashboard (`/admin`)**: Separate protected admin portal to monitor workers, employers, jobs, applications, review safety reports, block/unblock suspicious accounts, and delete inappropriate listings.
11. **Language Support (English + Kannada Ready)**: Organized i18n dictionary structure (`src/i18n/en.js`, `src/i18n/kn.js`) with a working navbar toggle preview.
12. **Informational & Legal Pages**: About Us, Contact Us (writes to Firestore `contactMessages`), Searchable FAQ, Privacy Policy, Terms & Conditions, and 404 page.

---

## Firestore Database Collections

| Collection | Purpose | Security Highlight |
| :--- | :--- | :--- |
| `users` | Private role metadata (`worker`/`employer`/`admin`), `isBlocked` | Readable only by owner or admin; users cannot self-assign `admin` |
| `workers` | Worker profiles & privacy flags (`isPublic`, `sharePhone`, `shareEmail`) | Public read only when `isPublic == true`; owner-only edits |
| `employers` | Employer business profiles | Owner-only edits; protected read |
| `jobs` | Job postings with status (`active`, `closed`, `expired`) | Active jobs public; only owning employer or admin can edit/delete |
| `applications` | Deterministic ID `${workerId}_${jobId}` | Atomically prevents duplicate applications |
| `savedJobs` | Deterministic ID `${workerId}_${jobId}` | Owner-only read/create/delete |
| `notifications` | In-app notifications for applications & status updates | Recipient-only read/update/delete |
| `reports` | Reported job listings queue | Signed-in create; admin-only moderation |
| `contactMessages` | Contact Us submissions | Public create; admin-only read |

---

## Local Setup & Firebase Configuration

### 1. Prerequisites
Install **Node.js 18+** (includes `npm`).

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Firebase
1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication → Sign-in method → Email/Password**.
   *(Note: Workers registering without an email automatically use a deterministic synthetic email `w_<10digitphone>@auth.kaamconnect.local` solely inside Firebase Email/Password Auth, while keeping `email: ""` in their Firestore profile. You can optionally upgrade to Firebase Phone OTP Auth later.)*
3. Create a **Cloud Firestore** database (Production mode).
4. Enable **Firebase Storage** (for profile photo uploads).
5. Register a Web App in Firebase Project Settings and copy the config values.
6. Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   VITE_AI_RECOMMEND_ENABLED=false
   ```

### 4. Deploy Firestore & Storage Security Rules
Using the Firebase CLI (`npm install -g firebase-tools`):
```bash
firebase login
firebase init firestore storage   # select existing files: firestore.rules, firestore.indexes.json, storage.rules
firebase deploy --only firestore:rules,firestore:indexes,storage
```

### 5. Create an Admin Account
Normal users **cannot** register as admin from the UI (blocked in both UI and `firestore.rules`).
1. In **Firebase Console → Authentication**, add a user (e.g., `admin@yourdomain.com`).
2. Copy that user's **UID**.
3. In **Firestore → `users` collection**, create a document with ID `<UID>` containing:
   ```json
   {
     "uid": "<UID>",
     "role": "admin",
     "displayName": "KaamConnect Admin",
     "email": "admin@yourdomain.com",
     "isBlocked": false
   }
   ```
4. Sign in via `/login/admin`.

### 6. Run Locally
```bash
npm run dev
```

### 7. Build for Production
```bash
npm run build
npm run preview
```

---

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com/).
3. Vercel automatically detects Vite (`npm run build`, output `dist`) and picks up `vercel.json` and `/api/recommend.js`.
4. Add your `VITE_FIREBASE_*` variables under **Project Settings → Environment Variables**.
5. *(Optional AI)* Add `GEMINI_API_KEY` (without `VITE_` prefix!) as a server-side secret env var and set `VITE_AI_RECOMMEND_ENABLED=true`.
6. Deploy!

---

## Honest Testing & Demo Data Note

- **Sample Demo Data**: Public listings and worker cards shown when Firebase is unconfigured (or empty) come from `src/constants/demoData.js` and are explicitly labeled **“Sample Demo Data”**. Real user actions (register, login, post job, edit/delete, apply, save, report, admin actions) **always** interact directly with Firebase and display a clear configuration notice if credentials are missing — no data saving is ever faked.
- **Verification Status**: Static code, import resolution, export names, bracket balancing, and Tailwind class checks have been run locally. Live `npm install`, `vite build`, and live Firebase backend/auth tests require Node.js and real Firebase credentials in your environment and have **not** been executed in this workspace.
