# Cinematic Dance Competition — Event App

Next.js + Supabase app for the Cinematic Dance Competition (January 9, 2027): QR-code
ticket check-in and audience voting, with an admin dashboard.

## Stack

- Next.js 16 (App Router, TypeScript, Tailwind CSS)
- Supabase (Postgres, Auth, Storage, Realtime)
- `html5-qrcode` for browser-camera QR scanning
- `xlsx` (SheetJS) for Excel/CSV import — parsed entirely client-side

No Supabase **service-role** key is used anywhere in this app. Every read/write goes
through the signed-in user's own session and is enforced by Postgres Row Level
Security (RLS) and the `SECURITY DEFINER` functions in the migration — this is what
makes check-ins atomic and enforces the adult-ticket vote limit safely under
concurrency.

## 1. Create the Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. In **Authentication → URL Configuration**, add your deployed site URL.
3. Open the **SQL Editor** and run, in order:
   [`0001_init.sql`](supabase/migrations/0001_init.sql),
   [`0002_grants.sql`](supabase/migrations/0002_grants.sql),
   [`0003_vote_without_otp.sql`](supabase/migrations/0003_vote_without_otp.sql), and
   [`0004_adult_ticket_vote_limit.sql`](supabase/migrations/0004_adult_ticket_vote_limit.sql)
   (or run the whole folder with the Supabase CLI: `supabase db push`). Together these create:
   - `tickets`, `dance_teams`, `votes`, `event_settings`, `profiles` tables
   - RLS policies and table-level grants for every table
   - `check_in_ticket()`, `cast_vote()`, `ticket_exists_for_email()`, `has_voted()`
     functions (atomic, `SECURITY DEFINER`)
   - the `team_vote_counts` view used by the leaderboard
   - a public `team-photos` Storage bucket with read-for-everyone /
     write-for-admins policies
   - adds `votes` to the `supabase_realtime` publication (live leaderboard)

## 2. Create your first admin user

There's no public admin signup page by design. Create the first admin from the
Supabase dashboard:

1. **Authentication → Users → Add user** — create a user with an email/password.
2. In the **SQL Editor**, give that user an admin profile:

   ```sql
   insert into public.profiles (id, email, role)
   values ('<the user''s UUID from the Users page>', 'admin@example.com', 'admin');
   ```

Roles are `admin` (full access) and `staff` (Dashboard + QR Scanner only — useful
for volunteers who only need to check people in). Admins can add more staff/admin
rows the same way, or you can build that into the `profiles` table UI later.

## 3. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your project's values (found in
**Project Settings → API**):

```powershell
Copy-Item .env.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

Both are safe to expose to the browser — they're the public anon key, not the
service-role key. All real authorization happens via RLS.

## 4. Run locally

```powershell
npm install
npm run dev
```

Visit `http://localhost:3000`. The QR scanner needs camera access, which most
browsers only grant over HTTPS or `localhost`.

## 5. Deploy

Any Next.js host works (e.g. Vercel):

1. Push this repo to GitHub.
2. Import it into Vercel (or your host of choice).
3. Set the two `NEXT_PUBLIC_SUPABASE_*` environment variables in the host's project
   settings.
4. Deploy. Update **Authentication → URL Configuration** in Supabase with the final
   production URL so admin auth/login works.

## App structure

| Page | Path | Access |
|---|---|---|
| Home | `/` | Public |
| Audience Voting | `/vote` | Public (must enter a registered ticket email) |
| Admin Login | `/admin/login` | Public |
| Admin Dashboard | `/admin/dashboard` | Staff + Admin |
| QR Scanner / Check-In | `/admin/scanner` | Staff + Admin |
| Ticket Management | `/admin/tickets` | Admin only |
| PDF to Excel | `/admin/pdf-to-excel` | Admin only |
| Dance Team Management | `/admin/teams` | Admin only |
| Voting Results | `/admin/results` | Admin only |
| Projector / Leaderboard | `/admin/results-present` | Admin only (open this on the venue's projector laptop, logged in as admin, and share/cast that browser tab) |

## How voting eligibility works

1. Voter picks a team, enters their registered email, and submits.
2. The app calls `cast_vote(email, team_id)`, a `SECURITY DEFINER` function that
   checks voting is open, the email matches a registered ticket, the team is active,
   and the email has not used all its adult-ticket votes. The function serializes
   submissions per email, so concurrent requests cannot exceed the sum of that
   email's adult ticket quantities. Multiple votes may be assigned to the same or
   different teams.

> **Trade-off (explicit product decision):** there is no email verification step.
> Votes are limited to the email's adult-ticket quantity, but nothing stops someone
> from voting using an attendee's email address if they know it — the original
> design used Supabase
> email OTP to prevent that, and the previous `cast_vote(uuid)` function required an
> OTP-verified session. That check was intentionally removed in
> [`0003_vote_without_otp.sql`](supabase/migrations/0003_vote_without_otp.sql) to
> simplify the voting flow. Re-add OTP (see git history for the previous
> implementation) if impersonation risk becomes a concern.

## Ticket import

Admins upload `.xlsx`/`.csv` on the Ticket Management page. The file is parsed in the
browser (not on the server) and only the resulting plain-JSON rows are sent to
`/api/tickets/import`, which validates each row and bulk-upserts with
`ignoreDuplicates` so re-uploading the same file (or a file with overlapping ticket
numbers) never creates duplicates or throws. Expected columns (case-insensitive,
some aliases accepted): `ticketno`, `email`, `adult`, `children`, `kids`, `veg`, `non`.

> Note: the `xlsx` (SheetJS) npm package has known advisories (prototype pollution /
> ReDoS) with no upstream fix on the npm registry build. Parsing only ever happens in
> an authenticated admin's own browser on a file they chose, not on the server or on
> untrusted public input, which limits the blast radius — but if you want the patched
> build, SheetJS publishes one from their own CDN (see their GitHub releases) instead
> of npm.

## PDF to Excel

Admins can use **PDF to Excel** in the admin menu to convert PDFs containing selectable text
into `.xlsx` workbooks. Conversion runs in the browser; PDFs are not uploaded. Text is grouped
into rows and larger horizontal gaps are split into columns. Image-only/scanned PDFs are not
supported and require OCR. Files are limited to 50 MB.

## Known simplifications

- Admin/staff accounts are provisioned manually via SQL (see step 2) rather than
  through a self-service UI — intentional, since there's no requirement for public
  admin signup and it keeps the attack surface small.
- The projector/leaderboard view is an admin-only authenticated page rather than a
  public URL, matching the spec's "Voting Results: Admin-only voting statistics."
  Cast that browser tab to the venue screen, or extend it with a public
  `results_public` flag if you'd rather have a URL anyone can open.