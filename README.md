# FanSafe React + Supabase

FanSafe is a responsive React single-page app built with Vite. It deploys to Vercel and reads/writes data through Supabase. Supabase Auth and row-level security protect fan and inspection records.

## Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor**, paste and run [`supabase/schema.sql`](supabase/schema.sql).
3. In **Authentication → Settings**, disable public sign-ups.
4. In **Authentication → Users**, add an admin user.
5. Authorize the user in SQL Editor by email (replace the example email):

   ```sql
   insert into public.fan_safe_admins (user_id)
   select id from auth.users where email = 'admin@example.com'
   on conflict (user_id) do nothing;
   ```

6. Copy the Supabase project URL and publishable key from project settings.

## Local development

Copy `.env.example` to `.env`, fill in the Supabase URL and publishable key, then run:

```bash
npm install
npm run dev
```

## Vercel deployment

1. Push the project to GitHub.
2. Import the repository in Vercel and select **Vite** with the repository root as the project root.
3. Set the build command to `npm run build` and output directory to `dist`.
4. Add these environment variables to Vercel:

   ```text
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

5. Deploy and sign in using the admin user created in Supabase.

## Database model

- `fans` stores fan serials, installation details, and current inspection status.
- `fan_inspections` stores inspection results and optional remarks.
- `fan_safe_admins` is the allowlist for users who can access those records.

Inspection due dates are calculated one year after installation or the most recent inspection. The schema creates empty tables; it does not migrate existing MySQL/TiDB records.
