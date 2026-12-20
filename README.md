# FanSafe on Vercel + Supabase

This repository now includes a Next.js application for Vercel. The previous Spring Boot application remains under `src/main` as the legacy implementation; Vercel should deploy the Next.js app at the repository root.

## Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor**, paste and run [`supabase/schema.sql`](supabase/schema.sql).
3. In **Authentication → Settings**, disable public sign-ups. Admins are created manually.
4. In **Authentication → Users**, add an admin user and copy its user UUID.
5. In SQL Editor, authorize that user (replace the UUID):

   ```sql
   insert into public.fan_safe_admins (user_id)
   values ('00000000-0000-0000-0000-000000000000');
   ```

6. In **Project Settings → API**, copy the Project URL and publishable key. The app uses Supabase Auth and row-level security; do not put a secret/service-role key in the browser or Vercel variables.

## Deploy to Vercel

1. Push the project to GitHub.
2. In Vercel, choose **New Project** and import the repository.
3. Select the repository root as the project root. Vercel should detect **Next.js** automatically.
4. Add these environment variables for Production (and Preview if needed):

   ```text
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

5. Deploy. Vercel installs dependencies from `package.json` and runs the Next.js build.
6. Open the deployed URL and sign in with the admin account created in Supabase.

## Run locally

Copy `.env.example` to `.env.local`, fill in the Supabase URL and publishable key, then run:

```bash
npm install
npm run dev
```

## Data model

- `fans`: serial, electrician, room, installation date, and latest inspection status.
- `fan_inspections`: dated inspection outcomes and optional remarks.
- `fan_safe_admins`: allowlist for users permitted to access or change records.

Annual due dates are calculated as one year after installation or the latest inspection. The schema uses PostgreSQL and is not compatible with the existing MySQL database without exporting and transforming its data.
