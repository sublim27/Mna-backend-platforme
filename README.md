# SIEM Backend (NestJS)

Backend API for authentication, users, alerts, logs, clients, and incidents.

## Run locally

```bash
npm install
npm run start:dev
```

## Required environment variables

```bash
DATABASE_URL=postgresql://...
PORT=3000
FRONTEND_URL=http://localhost:5173
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=change-me
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

`FRONTEND_URL` accepts comma-separated origins for CORS.

## Useful scripts

```bash
npm run build
npm run test
npm run migrate
```
