WAEC BEAST MODE - FULL AI-READY PROJECT SPECIFICATION
Owner: @joeadev
Country: Ghana
Date: November 15, 2025
Target Launch: January 6, 2026
Goal: 5,000 paying users at GH₵299-399 before August 2026 WASSCE
Revenue Target Month 3: > GH₵1,500,000

PROJECT DESCRIPTION
In 2024 WASSCE, 38% of candidates failed Core Mathematics and 34% failed English Language in Ghana. Parents and students spend over GH₵2.8 billion yearly on extra classes and materials that deliver poor results. Existing solutions are either GH₵50 PDFs with zero engagement or GH₵2,000 extra classes with low attendance.

WAEC Beast Mode solves this with a daily forced-discipline mobile app: every morning at 6 AM, every paid student receives exactly 10 new timed past questions + chief examiner tricks. Solutions drop at 8 PM. Streak system + engagement-based money-back guarantee (pass 5+ subjects or 100% refund if you maintain 80%+ daily completion). This turns preparation into an unbreakable habit and beats the 90% of apps that students abandon after 3 days.

PROBLEM SOLVED
- High failure rates in core subjects
- Zero daily accountability in existing apps
- Parents waste thousands on ineffective tuition
- Students procrastinate until one month to exams

SOLUTION
Daily streak gamification + examiner tricks + a fair, verifiable refund guarantee = addictive preparation that actually moves grades from C6 to A1.

TECH STACK (FINAL - NO CHANGES ALLOWED)
Frontend: React Native + Expo 51 (Android APK + PWA)
State Management: Zustand + TanStack Query
Navigation: Expo Router (file-based)
Backend: Bun.sh + Elysia framework
Database & Auth & Storage: Supabase (PostgreSQL + Auth + Storage)
Payments: Hubtel Checkout API (MTN MoMo, Vodafone Cash, Telecel)
SMS & Push: Africa's Talking + Expo Notifications
Hosting: Expo EAS (mobile) + Vercel (PWA) + Railway.app or Fly.io (Bun backend)
Analytics: PostHog self-hosted

USER ROLES
1. Student (paying user)
2. Admin (@joeadev + future tutors)
3. Parent (future - progress monitoring)

PRICING (LOCKED)
Early bird (Dec 2025 - Jan 2026): GH₵299 one-time
Regular: GH₵399 one-time
NovDec private candidates: GH₵499 one-time
Refund rate target: <8%

POSTGRESQL SCHEMA (Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone TEXT UNIQUE NOT NULL,
  name TEXT,
  school TEXT,
  programme TEXT CHECK (programme IN ('WASSCE 2026', 'NovDec 2026', 'WASSCE 2027')),
  subjects TEXT[] DEFAULT '{English,Core Maths,Integrated Science,Social Studies}',
  streak INT DEFAULT 0,
  last_active DATE,
  paid BOOLEAN DEFAULT false,
  payment_ref TEXT,
  refund_requested BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE questions (
  id SERIAL PRIMARY KEY,
  subject TEXT NOT NULL,
  year INT NOT NULL,
  question_number TEXT,
  question_text TEXT NOT NULL,
  image_url TEXT,
  options JSONB,
  correct_answer TEXT NOT NULL,
  explanation TEXT NOT NULL,
  difficulty INT CHECK (difficulty BETWEEN 1 AND 5),
  used_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE daily_sets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE DEFAULT CURRENT_DATE,
  questions JSONB NOT NULL, -- array of objects per subject
  answers JSONB DEFAULT '[]',
  score INT DEFAULT 0,
  completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  amount DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'pending',
  momo_phone TEXT,
  network TEXT,
  hubtel_ref TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

REACT NATIVE FOLDER STRUCTURE (Expo)
app/
├── (auth)/
│   ├── index.tsx          (phone entry)
│   └── verify.tsx         (OTP)
├── (onboarding)/
│   ├── programme.tsx
│   ├── subjects.tsx
│   └── payment.tsx
├── (home)/
│   ├── index.tsx          (dashboard + streak fire)
│   └── daily-button.tsx
├── daily/
│   ├── index.tsx          (today's quiz)
│   └── results.tsx
├── progress/
├── profile/
├── components/
├── stores/                (Zustand)
├── services/
│   ├── supabase.ts
│   ├── hubtel.ts
│   └── africasTalking.ts
└── lib/

BUN + ELYSIA BACKEND STRUCTURE
server/
├── src/
│   ├── index.ts           (Elysia app + Bun.serve)
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── questions.ts
│   │   ├── daily.ts       (CRITICAL - generates daily sets)
│   │   ├── payment.ts     (Hubtel webhook)
│   │   └── admin.ts
│   ├── db/
│   │   └── supabase.ts    (client + drizzle if needed)
│   ├── jobs/
│   │   └── sendDailyJob.ts (runs 05:50 AM daily via Railway Cron)
│   └── utils/
│       ├── sms.ts
│       └── push.ts
├── package.json
└── bunfig.toml

CRITICAL DAILY JOB LOGIC (05:50 AM)
1. Select all paid users who completed yesterday
2. For each user → pick 10 random questions per subject (unseen first, then hardest)
3. Insert into daily_sets
4. Send Expo push + SMS + WhatsApp: "Your 10 questions are ready! Streak: 24🔥"
5. At 20:00 release solutions automatically

PAYMENT FLOW
User clicks Pay → Hubtel Checkout → selects MoMo network → pays → webhook hits /webhook/hubtel → update users.paid = true + unlock content

REFUND FLOW
1.  **Eligibility Check:** Refund is available if a user (a) completed at least 80% of daily quizzes and (b) did not achieve a grade of B3 or better in at least 5 core & elective subjects.
2.  **Request:** User initiates refund request in-app. System auto-verifies the 80% completion rate.
3.  **Verification:** User submits their WASSCE Index Number & Results Checker PIN.
4.  **Admin Review:** Admin securely verifies results on the official WAEC portal.
5.  **Process:** If criteria are met, admin processes refund via Hubtel API.

LAUNCH TIMELINE (NON-NEGOTIABLE)
15-21 Nov 2025 → Validation sprint (already running)
22-30 Nov 2025 → Complete question bank (3,000+ questions)
01-18 Dec 2025 → Full development
19-25 Dec 2025 → Beta with 100 paid testers
06 Jan 2026 → Public launch (schools resume)

SUCCESS METRICS (MISS ANY = PROJECT IS TRASH)
Week 1: 500 paid users
Month 1: 2,000 paid users
Month 3 revenue: > GH₵500,000
2026 WASSCE refund rate: <10% (among eligible, high-engagement users)

IMMEDIATE AI CODING COMMAND (COPY-PASTE THIS NOW)
You are building WAEC Beast Mode EXACTLY as specified above using:
- Expo React Native 51
- Expo Router
- Zustand + TanStack Query
- Supabase (PostgreSQL + Auth + Storage)
- Bun + Elysia backend
- Hubtel payments
- Africa's Talking SMS

Start by:
1. Creating the full Expo project with Supabase phone auth initialized for Ghana numbers only
2. Building the complete phone login → onboarding → subject selection flow
3. Building the home screen with streak counter, fire emoji, and "Start Today's Quiz" button
4. Building the daily quiz screen with 10 questions, timer, and submit that locks until 8 PM
5. Setting up the Bun + Elysia server with Supabase client and /daily/generate endpoint

Output complete working code with all files and instructions to run.
Do it now.

## RECOMMENDATIONS
This section provides suggestions to enhance robustness, scalability, and strategy while respecting the core tech stack.

### Database & Backend
1.  **Schema Normalization:**
    *   **Subjects Table:** Create a `subjects` table (`id`, `name`, `category`). Change `users.subjects` to a `subject_ids` foreign key array and `questions.subject` to a `subject_id` foreign key. This enforces data integrity and simplifies analytics (e.g., "how many students take Physics?").
    *   **Daily Sets Content:** In `daily_sets`, instead of embedding full question objects in the `questions` JSONB field, store an array of `question_ids`. This reduces data duplication and makes question updates easier. The frontend can fetch the full question details when the user starts the quiz.

2.  **Efficient Question Selection:**
    *   **Track Seen Questions:** The "unseen first" logic for the daily job requires knowing which questions a user has already answered. Create a `user_seen_questions` join table (`user_id`, `question_id`, `answered_at`). Querying this table will be far more scalable than scanning all previous `daily_sets` for a user.
    *   **Indexing:** Add indexes to foreign key columns (`daily_sets.user_id`, `payments.user_id`) and frequently queried columns like `users.paid` and `users.phone` to ensure high performance as the user base grows.

3.  **Cron Job Scalability:**
    *   The daily job iterates through all paid users. As the app scales to 5,000+ users, this sequential process could become slow. Consider using a Supabase database function triggered by `pg_cron`. This keeps the logic close to the data and is highly scalable.

4.  **Security:**
    *   **Webhook Verification:** The `payment.ts` route that handles the Hubtel webhook must be secured. Implement signature verification on incoming webhooks to ensure the requests are genuinely from Hubtel and not from a malicious actor.

### Frontend & UX
1.  **Offline Support:**
    *   Users may have unstable internet at 6 AM. To prevent breaking the "forced-discipline" habit, consider caching the daily set of questions to the device once fetched. This allows the user to complete the quiz offline. The results can be synced back to the server when a connection is restored.

2.  **Accessibility (a11y):**
    *   To reach the widest possible audience, ensure the React Native app follows accessibility best practices. This includes support for screen readers, dynamic font sizes, and sufficient color contrast.

### Product & Strategy
1.  **Enhanced Gamification:**
    *   While the streak system is powerful, consider adding more gamification layers to boost long-term engagement:
        *   **Leaderboards:** Anonymous or friend-based weekly leaderboards.
        *   **Badges/Achievements:** For milestones like "Perfect Score," "10-Day Streak," or "Maths Whiz."

2.  **Parental Involvement (MVP):**
    *   For the future "Parent" role, an easy MVP would be a weekly summary email. This email could report on the student's streak, subjects practiced, and recent performance, providing value to the paying parent and increasing accountability.

3.  **Question Bank Quality Assurance:**
    *   The quality of the 3,000+ questions is critical. A rigorous QA process is essential. Consider a feature for students to flag potential errors in questions or explanations, which can be reviewed by the admin team. This crowdsources quality control and builds user trust.