## Budding Portfolio – Supabase-enabled UI Design Showcase

This Next.js 16 project powers a cinematic UI designer portfolio with live 3D hero scenes, glassmorphism UI, account-based project management, and customer reviews backed by Supabase.

### Features
- 🔐 Supabase email/password authentication with role-aware profiles (`admin` vs `customer`)
- 🧑‍🎨 Owner dashboard (`/dashboard`) to create, publish, and remove portfolio projects
- 💬 Authenticated customers can submit reviews; admins moderate/approve
- 🌌 Cinematic hero scene (React Three Fiber) plus glassmorphism navigation/buttons
- 🧱 Fully typed Supabase helpers + SQL schema for easy provisioning

---

## 1. Environment setup

Create a Supabase project and add the following variables to `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_OWNER_EMAIL=owner@yourstudio.com   # email that should be treated as admin
```

The owner email is used to auto-upgrade the matching account to `admin` the first time it logs in.

---

## 2. Database schema & policies

Run `supabase/schema.sql` inside your Supabase SQL editor (or `supabase db push`) to create the required tables, enums, triggers, and row-level security policies:

- `profiles` (extends `auth.users` with role + display info)
- `projects` (portfolio entries the owner manages)
- `reviews` (customer testimonials with moderation status)

Policies allow:
- public read access to published projects + approved reviews
- signed-in customers to insert their own reviews
- the owner (`role = 'admin'`) to manage projects and moderate/delete reviews

## 3. Storage bucket for avatars

1. In the Supabase dashboard, open **Storage → Create bucket** and name it `avatars`.
2. Enable “Public bucket” so profile photos can be displayed without signed URLs (or keep it private and generate signed URLs yourself).
3. No further configuration is needed; the dashboard’s profile settings will upload to this bucket automatically.

---

## 4. Local development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`. The floating auth widget (top-right) links to `/login` and `/signup`.

---

## 5. Workflows

### Owner (UI designer)
1. Sign up using the email defined in `NEXT_PUBLIC_OWNER_EMAIL`.
2. After confirming the email, visit `/dashboard`.
3. Use the **Add new work** form to publish projects (title, category, summary, imagery, links).
4. Use the **Moderate testimonials** panel to approve/reject/remove customer reviews.

### Customers / collaborators
1. Create an account on `/signup` or sign in via `/login`.
2. Scroll to the **Leave a review** section and submit a testimonial tied to a project (optional).
3. Reviews remain pending until the owner approves them.

---

## 6. Tech stack
- **Framework**: Next.js 16 (App Router) + React 19
- **Styling**: Tailwind CSS 4 (with custom glassmorphism utilities)
- **3D**: React Three Fiber + Drei
- **Backend**: Supabase Auth + Postgres (queried via `@supabase/ssr`)
- **State**: Custom Supabase + Session providers for client components

---

## 7. Deployment notes
- Provide the same Supabase environment variables on Vercel (or your host).
- Ensure the SQL schema has been applied to production before deploying.
- The owner dashboard and review form depend on Supabase policies—double-check roles if access looks incorrect.

Happy designing! 💫
