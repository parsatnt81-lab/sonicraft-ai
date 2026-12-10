# SONICRAFT AI — Architecture

## System boundaries

- **Web application:** Next.js App Router, React, TypeScript, next-intl.
- **Identity and relational data:** Supabase Auth + PostgreSQL + RLS.
- **Media storage:** private S3-compatible/Supabase Storage buckets; metadata only in PostgreSQL.
- **AI orchestration:** server-side provider adapters. Gemini handles language reasoning and video understanding; a dedicated audio model/provider creates sound effects.
- **Long-running processing:** durable queue + independent workers for generation, video analysis, FFmpeg processing, and exports.
- **Billing:** payment-provider adapter + verified webhooks + idempotent credit ledger.

## Request lifecycle: sound generation

1. Browser submits a validated generation request to the application API.
2. Server authenticates the user and checks permissions, quotas, and available credits.
3. Server creates an idempotent job and reserves credits in a database transaction.
4. A worker calls the configured audio provider using server-only credentials.
5. Worker validates the provider response and transfers output to private object storage.
6. Worker writes asset metadata and final job status.
7. Client polls or subscribes to job status and receives a signed download URL after authorization.
8. Failed jobs release/refund reserved credits according to a deterministic ledger policy.

The current repository includes the provider interface and honest unconfigured implementation. Queue, transactional credit functions, and vendor-specific adapter are subsequent implementation work.

## Internationalization

- Locale-prefixed routing: `/fa/*`, `/en/*`.
- `fa` renders RTL; `en` renders LTR.
- Translation dictionaries live in `messages/`.
- Database stores locale-neutral values; user preference stores only `fa` or `en`.
- User-authored prompts and filenames are preserved verbatim.

## Data ownership

All user-owned rows include `user_id` and are protected by RLS. Service-role credentials are server-only and must never be shipped to a browser. Storage buckets must be private and storage object policies must mirror database ownership rules.

## Production deployment topology

- Next.js web app on a Node-compatible host.
- PostgreSQL/Auth/Storage on Supabase or equivalent managed services.
- Separate worker service with FFmpeg installed.
- Redis-compatible durable queue (or managed queue service).
- Object storage for source and generated media.
- Error tracking, metrics, structured logs, and alerting.

A single serverless route must not be used for long-running generation or video transcoding.
