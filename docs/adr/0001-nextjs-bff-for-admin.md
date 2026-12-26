# Admin goes through the Next.js server; Spring Boot trusts an API key

The frontend (Vercel) and API (Render) sit on different domains, so a Spring Security session cookie would be third-party and get blocked. The `/admin` pages live in Next.js, which checks the admin password, keeps its own cookie, and calls Spring Boot's admin endpoints with a secret API key. We rejected JWT and cross-site sessions as more machinery than a one-admin site needs.

## Consequences

Admin endpoints must never be called from the browser directly, and the API key must stay server-side in Next.js.
