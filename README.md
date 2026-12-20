# FanSafe React + Supabase

This is a React single-page application built with Vite. Vercel should deploy the repository root as a Vite app. The previous Spring Boot code under `src/main` and an earlier Next.js prototype under `app/` are retained in this repository, but the active Vite entrypoint is `src/main.jsx`.

## Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor**, paste and run [`supabase/schema.sql`](supabase/schema.sql).
3. In **Authentication → Settings**, disable public sign-ups.
4. In **Authentication → Users**, add an admin user and copy its UUID.
5. In SQL Editor, authorize the user (replace the example UUID):

   ```sql
   insert into public.fan_safe_admins (user_id)
   values ('00000000-0000-0000-0000-000000000000');
   ```

6. Copy your project URL and publishable key from Supabase project settings. The app uses signed-in Supabase sessions and row-level security; never place a service-role key in this client app.

## Deploy to Vercel

1. Commit and push this project to GitHub.
2. In Vercel, import the repository as a new project. Set the root directory to the repository root.
3. Vercel should detect **Vite**. The build command is `npm run build`; the output directory is `dist`.
4. Add these environment variables in Vercel for Production (and Preview if needed):

   ```text
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

5. Deploy, then sign in with the admin user created in Supabase.

## Run locally

Copy `.env.example` to `.env`, fill in the Supabase URL and publishable key, then run:

```bash
npm install
npm run dev
```

## Data model

- `fans`: serial, electrician, room, installation date, and latest inspection status.
- `fan_inspections`: dated inspection outcomes and optional remarks.
- `fan_safe_admins`: allowlist for users permitted to access or change records.

Annual due dates are one year after installation or the latest inspection. The schema uses PostgreSQL and does not migrate existing MySQL/TiDB records automatically.
