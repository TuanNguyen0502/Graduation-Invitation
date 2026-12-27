# Graduation invitation

Personalized invitations, RSVPs and a moderated wish wall. One Next.js app in [`web/`](web) backed by MySQL.

## Run locally

```bash
docker run -d --name gi-mysql -e MYSQL_ALLOW_EMPTY_PASSWORD=yes -e MYSQL_DATABASE=graduation_invite -p 3307:3306 mysql:8
cd web
cp .env.example .env.local     # set DATABASE_URL and ADMIN_PASSWORD
npm install
npm run db:init                # creates the tables (safe to re-run)
npm run dev                    # http://localhost:3000 and /admin
```

## Deploy

1. Create a MySQL database (Aiven, TiDB Cloud, ...). Run `npm run db:init` once with its `DATABASE_URL` (and `DB_CA`) set.
2. Vercel: import the repo, set **Root Directory** to `web`, and add `DATABASE_URL`, `DB_CA`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`.
3. Open `/admin` to create invitation links and approve wishes.

Edit the ceremony details and photo links in `web/lib/content.ts`.
