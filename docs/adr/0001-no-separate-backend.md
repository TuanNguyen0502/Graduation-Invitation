# No separate backend: the Next.js server talks to MySQL directly

The site has almost no business logic (store an invitation, an RSVP and a moderated wish), so a Spring Boot API was dropped. Next.js Server Actions and route handlers run on the server, use `mysql2` with hand-written SQL, and hold the database credentials; the browser never connects to the database. One deployable (Vercel) plus a managed MySQL replaces three.

Considered options: a Spring Boot REST API on Render (tried first; needed an `X-Admin-Key` hop from Next.js, a Docker image, and a free tier that sleeps after 15 minutes of inactivity), and an ORM such as Prisma or Drizzle (more tooling than three tables justify).

## Consequences

Schema changes are made in `web/db/schema.sql` and applied with `npm run db:init`; there is no `ddl-auto`. Server Actions are public POST endpoints, so every input is validated in `web/lib/validate.ts`. Admin routes are guarded by a signed cookie (`ADMIN_PASSWORD`). Serverless instances multiply connections, so the pool is capped at 3.
