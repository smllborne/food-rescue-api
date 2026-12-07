# Food Rescue API

A NestJS and PostgreSQL application for reducing food waste by connecting donors, recipients, and volunteers. The project aligns with UN Sustainable Development Goal 2 (Zero Hunger) and Goal 12 (Responsible Consumption and Production).

## Features

- Registration for donors, recipients, and volunteers
- Normalized email registration and duplicate-email protection
- Secure bcrypt password hashing
- Prisma/PostgreSQL models for users, profiles, donations, and audit logs
- Donation lifecycle states from pending through delivery or cancellation
- Whitelisted request validation and configurable CORS
- Unit and e2e test coverage for risky authentication behavior

## Tech stack

- TypeScript
- NestJS
- Prisma 7
- PostgreSQL
- bcryptjs
- class-validator / class-transformer
- Vitest and Supertest

## Project structure

- `nest-api/`: backend API
- `nest-api/prisma/`: Prisma schema and migrations
- `nest-api/src/auth/`: registration service, controller, DTO, and unit tests
- `nest-api/test/`: HTTP e2e tests
- `client/`: responsive React and TypeScript frontend

## Local setup

### Prerequisites

- Node.js 20 or newer
- npm
- A PostgreSQL database

### API setup

```bash
cd nest-api
npm ci
cp .env.example .env
```

Set `DATABASE_URL` in `.env`, then run:

```bash
npx prisma migrate deploy
npx prisma generate
npm run start:dev
```

The API listens on `http://localhost:3000` by default.

### API smoke test

```bash
curl http://localhost:3000/
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"donor@example.com","password":"strong-password","name":"Community Pantry","role":"DONOR"}'
```

## Testing

```bash
cd nest-api
npm test
npm run test:e2e
npm run build
npm run lint
```

The unit suite mocks Prisma and verifies normalization, password hashing, and duplicate-email rejection. The e2e suite verifies HTTP validation and registration behavior without requiring a live database.

### Client setup

```bash
cd client
npm ci
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` to the API base URL. The local frontend uses `http://localhost:5173` by default and expects the API at `http://localhost:3000`.

Build the frontend with:

```bash
cd client
npm run build
npm run lint
```

## Screenshots

Add final production screenshots here after the frontend is deployed.

## Live deployed URLs

- Frontend: pending deployment
- API: pending deployment

Deployment commands and known issues are documented in [DEPLOYMENT.md](DEPLOYMENT.md).
