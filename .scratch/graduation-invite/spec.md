# Graduation invitation site (release 1)

Personalized **Invitation** pages, **RSVP**, and a moderated **Wish Wall** for the 09/01/2027 **Ceremony**. Vietnamese only. A single Next.js app in `web/` (deployed on Vercel) that talks to MySQL directly through Server Actions and route handlers (see `docs/adr/0001-no-separate-backend.md`). Static content and Cloudinary image links live in `web/lib/content.ts`.

Out of scope: in-app uploads, guest photos, album, export, Archive Mode, music, spam checks, JWT, events/admin_users tables, a separate backend service.

Data (`web/db/schema.sql`): `invitations`, `rsvps`, `wishes`. Wishes always start `PENDING` and appear on the wall only after the host approves them in `/admin`.
Slug format: `anh-khoa-x7k2`. A guest's personal note replaces the default invitation paragraph; the headline stays short.
