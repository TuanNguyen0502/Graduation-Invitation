# Graduation invitation site (release 1)

Personalized **Invitation** pages, **RSVP**, and a moderated **Wish Wall** for the 09/01/2027 **Ceremony**. Vietnamese only. Monorepo: Spring Boot API at root, Next.js in `web/`. Static content and Cloudinary image links live in `web/content.ts`.

Out of scope: in-app uploads, guest photos, album, export, Archive Mode, music, spam checks, JWT, events/admin_users tables.

API (`/api/v1`): GET /invitations/{slug}; PUT /invitations/{slug}/rsvp; GET,POST /wishes; admin (header `X-Admin-Key`): GET,POST /admin/invitations; GET /admin/wishes; PATCH,DELETE /admin/wishes/{id}; GET /admin/dashboard.
Slug format: `anh-khoa-x7k2`. See `docs/adr/0001-nextjs-bff-for-admin.md`.
