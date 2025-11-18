# Change Log - v0.1.0

## Summary
This initial version completes a major architectural refactoring to align with the project specification of having the frontend application communicate solely with the backend server, eliminating all direct calls to Supabase from the client. This improves security, centralizes business logic, and creates a more robust and maintainable codebase.

## Major Changes
- **Architectural Shift**: Refactored the entire frontend application to use a new backend-for-frontend (BFF) pattern. All data access now goes through the Elysia server.
- **Centralized API Service**: Introduced a new `api.ts` service in the frontend to manage all communication with the backend, including automatic handling of JWT authentication tokens.
- **State Management**: Implemented a `Zustand` store (`authStore.ts`) for robust session management, persisting the user's authentication state across app sessions using `AsyncStorage`.

## Feature Implementation & Refactoring
- **Authentication**: The phone login and OTP verification flow (`app/(auth)`) now uses the `/auth/otp` and `/auth/verify` backend endpoints.
- **Onboarding**: The programme and subject selection screens (`app/(onboarding)`) were refactored to fetch data from and submit data to the new `/user/*` endpoints.
- **Home Screen**: The main dashboard (`app/(home)`) now fetches user streak and daily quiz status from a dedicated `/user/me/dashboard` endpoint.
- **Admin & Questions Routes**: Implemented full CRUD (Create, Read, Update, Delete) functionality for the `/questions` endpoint and management endpoints for `/admin`, both protected by a new role-based admin middleware.
- **Daily Cron Job**: Implemented the core logic for the `sendDailyJob.ts`, which generates daily quizzes for all paid users and sends notifications via placeholder push and SMS utilities.
- **Database Schema**:
  - Added a `role` column to the `users` table to support admin privileges.
  - Added a `push_token` column to the `users` table to store tokens for notifications.
  - Created the `increment_streak` PostgreSQL function to handle user streak logic atomically in the database.
- **Services**:
  - Created a `questionService.ts` on the backend to centralize the complex logic for generating daily question sets, now used by both the on-demand endpoint and the cron job.
  - Added placeholder `push.ts` and `sms.ts` utilities to simulate notifications.
