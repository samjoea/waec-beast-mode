## WAEC Beast Mode Project Setup and Next Steps

The initial project setup for both the Expo React Native frontend and the Bun/Elysia backend is complete.

### 1. Supabase Setup (CRITICAL)

1.  **Create a Supabase Project:** If you haven't already, create a new project on Supabase.
2.  **Apply Database Schema:**
    *   Open your Supabase project dashboard.
    *   Navigate to the "SQL Editor" section.
    *   Copy the content of the `schema.sql` file (located in your project root) and paste it into the SQL Editor.
    *   Run the SQL script to create all necessary tables and extensions.
3.  **Get Supabase Credentials:**
    *   In your Supabase project dashboard, go to "Project Settings" -> "API".
    *   **For Frontend:** Note down your `Project URL` and `anon public` key.
    *   **For Backend:** Note down your `Project URL` and `service_role` key (this key has full access and should ONLY be used on the backend).
4.  **Update Project Files:**
    *   **Frontend:** Open `services/supabase.ts` and replace `'YOUR_SUPABASE_URL'` and `'YOUR_SUPABASE_ANON_KEY'` with your actual Supabase Project URL and `anon public` key.
    *   **Backend:** Open `server/src/db/supabase.ts` and replace `'YOUR_SUPABASE_URL'` and `'YOUR_SUPABASE_SERVICE_ROLE_KEY'` with your actual Supabase Project URL and `service_role` key. It's highly recommended to use environment variables for these in a production environment (e.g., by creating a `.env` file in the `server` directory).

### 2. Run the Frontend (Expo React Native)

1.  **Navigate to Project Root:** Open your terminal and ensure you are in the root directory of the `waec-beast-mode` project.
2.  **Install Dependencies (if not already done):**
    ```bash
    bun install
    ```
3.  **Start Expo Development Server:**
    ```bash
    bun start
    ```
4.  **Access the App:**
    *   Scan the QR code displayed in your terminal with the Expo Go app on your physical device.
    *   Alternatively, press `a` for Android emulator or `i` for iOS simulator (if set up).

### 3. Run the Backend (Bun/Elysia)

1.  **Navigate to Server Directory:** Open a new terminal and navigate into the `server` directory:
    ```bash
    cd server
    ```
2.  **Install Dependencies (if not already done):**
    ```bash
    bun install
    ```
3.  **Start Elysia Server:**
    ```bash
    bun run src/index.ts
    ```
    The server should start on `http://localhost:3000`.

### Next Development Steps

With the basic structure in place, you can now proceed with implementing the core features:

*   **Daily Quiz Screens:** Build `app/daily/index.tsx` (today's quiz) and `app/daily/results.tsx`.
*   **Daily Quiz Generation Logic:** Implement the logic in `server/src/jobs/sendDailyJob.ts` and expose it via the `/daily/generate` endpoint in `server/src/routes/daily.ts`.
*   **Hubtel Payment Integration:** Complete the integration in `app/(onboarding)/payment.tsx` and `server/src/routes/payment.ts` (especially the webhook handling).
*   **Remaining Routes & Utilities:** Flesh out the other placeholder routes and utility functions as needed.

Let me know if you have any questions or need further assistance with specific parts of the implementation!
