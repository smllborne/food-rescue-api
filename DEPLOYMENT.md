# Deployment Guide

## API (`nest-api/`)

1. Create a PostgreSQL database and set `DATABASE_URL` to its connection string.
2. Set `PORT` when required by the host (or allow the API to default to port `3000`).
3. Optionally set `FRONTEND_URL` to a comma-separated allowlist of deployed frontend origins.
4. Install dependencies and apply migrations:
   ```bash
   cd nest-api
   npm ci
   npx prisma migrate deploy
   npm run build
   npm run start:prod
   ```
5. Configure the platform start command as `npm run start:prod`, expose the selected port, and verify `GET /`.

### Current status

No production API URL has been verified in this repository yet. Add the final public URL here only after deployment and smoke testing.

## Client (`client/`)

1. Set `VITE_API_URL` to the public API origin.
2. Install dependencies and create the production bundle:
   ```bash
   cd client
   npm ci
   npm run build
   ```
3. Deploy the generated `client/dist/` directory to a static host.
4. Configure the host's SPA routing fallback to `index.html`.
5. Allow the client origin in the API's `FRONTEND_URL` environment variable.

### Current status

No production frontend URL has been verified in this repository yet. Add the final public URL after deployment and browser smoke testing.

## Deployment issues resolved

- Prisma 7 requires a PostgreSQL adapter and the generated Prisma client under `src/generated/prisma`.
- E2E tests override `PrismaService` so they do not require a live database.
- CORS uses `FRONTEND_URL` when configured instead of allowing an undeclared production origin.
- Validation rejects unlisted request fields and transforms validated DTO input.
