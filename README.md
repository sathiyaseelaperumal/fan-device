# Ceiling Fan Safety Device

A responsive app for registering ceiling fan devices, tracking annual inspections, and reviewing inspection history. The app is currently open without a login screen.

## Supabase setup

Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor. It works for a fresh database and renames the previous `fans` and `fan_inspections` tables in place when they exist, preserving rows and removing the inspection `remarks` column.

The database tables are:

- `devices`: device serial number (`sno`), electrician, installation date, room, and current status.
- `device_inspection`: device serial (`device_sno`), inspection date, result, and electrician.

## Local development

Copy `.env.example` to `.env`, add the Supabase project URL and publishable key, then run:

```bash
npm install
npm run dev
```

## Vercel deployment

Import the GitHub repository in Vercel using the Vite preset, `npm run build` as the build command, and `dist` as the output directory. Add these environment variables in Vercel:

```text
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Then deploy the project.

Inspection due dates are calculated one year after installation or the most recent inspection.
