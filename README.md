# SONICRAFT AI

Bilingual (Persian/English) AI sound-design SaaS foundation with a warm caramel Liquid Glass interface.

## Current implementation

- Next.js App Router + TypeScript foundation.
- Locale-prefixed routes: `/fa/...` and `/en/...`.
- RTL Persian and LTR English document direction.
- Centralized translation dictionaries.
- Responsive caramel/espresso visual system.
- Dashboard shell and sound-generation form.
- Zod-validated generation API boundary.
- Explicit unconfigured audio provider (returns an honest 503; no fake audio).
- Supabase browser/server client helpers.
- Initial PostgreSQL schema and ownership RLS policies.

## Requirements

- Node.js 20.9+ (Node 22 LTS recommended)
- npm
- Supabase project for authentication and persistence
- An audio-generation API account for real sound generation

## Run locally

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000/fa/dashboard` or `http://localhost:3000/en/dashboard`.

The UI can be explored without Supabase credentials. Supabase-backed features are not enabled until environment variables and migrations are configured.

## Supabase setup

1. Create a Supabase project.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`.
3. Run `supabase/migrations/0001_initial_schema.sql` in the Supabase SQL editor or through the Supabase CLI.
4. Create a private Storage bucket named `audio-private` and configure storage policies before enabling uploads.

## Audio provider integration

Implement `AudioGenerationProvider` from `lib/ai/types.ts` in a server-only adapter, then select it in `lib/ai/provider.ts`. Keep credentials server-side. The current provider intentionally throws `PROVIDER_NOT_CONFIGURED` until a real adapter is installed.

## Important production work still required

- Provider-specific generation adapter and integration tests.
- Durable background queue and worker deployment.
- Supabase Auth screens and session middleware.
- Storage upload/download routes and bucket policies.
- Project CRUD and asset library workflows.
- Video analysis and media processing workers.
- Timeline editor and real audio processing pipeline.
- Credit reservation/settlement RPCs and payment webhooks.
- Admin RBAC, audit logging, rate limiting, monitoring, and full test suite.

This repository is a real, runnable foundation, not a claim that every production integration is already live.

## مرحله دوم: حساب کاربری، پروژه‌ها و فایل‌های خصوصی

این مرحله به کد پایه اضافه شده است:

- ورود و ثبت‌نام ایمیلی با Supabase Auth و نشست مبتنی بر Cookie/PKCE
- محافظت از داشبورد در صورت پیکربندی Supabase
- API واقعی ساخت، فهرست، ویرایش، بایگانی و حذف نرم پروژه‌ها
- نمایش پروژه‌های کاربر در داشبورد
- ایجاد Signed Upload URL برای فایل‌های صوتی و ویدئویی در Bucket خصوصی
- Migration مستقل برای Bucket و سیاست‌های RLS مبتنی بر شناسه کاربر

### راه‌اندازی Supabase

1. یک پروژه Supabase بساز.
2. مقدار Project URL و Publishable key را در `.env.local` قرار بده. کلید `service_role` را هرگز در متغیر `NEXT_PUBLIC_` قرار نده.
3. فایل `supabase/migrations/0001_initial_schema.sql` و سپس `0002_auth_projects_private_storage.sql` را به ترتیب در SQL Editor اجرا کن.
4. در Auth > URL Configuration، آدرس سایت را تنظیم کن و Redirect URL زیر را اضافه کن: `http://localhost:3000/auth/callback`.
5. در محیط توسعه، ایمیل تأیید را مطابق نیاز فعال یا غیرفعال کن.

### APIهای افزوده‌شده

- `GET /api/projects` — فهرست پروژه‌های کاربر
- `POST /api/projects` — ساخت پروژه
- `PATCH /api/projects/:id` — ویرایش یا بایگانی پروژه
- `DELETE /api/projects/:id` — حذف نرم پروژه
- `POST /api/storage/upload-url` — ساخت آدرس آپلود موقت برای فایل خصوصی

**نکته:** API آپلود در این مرحله فقط URL امن آپلود را صادر می‌کند؛ ثبت metadata فایل و رابط کتابخانه صوتی در مرحله بعد تکمیل می‌شود. هیچ URL عمومی برای فایل‌های خصوصی ساخته نمی‌شود.
