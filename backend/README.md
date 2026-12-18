# CareConnect Backend API

## Run locally

1. Copy `.env.example` to `.env` and set `DATABASE_URL`, `JWT_SECRET`, and optional Google/admin values.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Apply Prisma migrations:
   ```bash
   npx prisma migrate deploy
   ```
4. Start the API:
   ```bash
   npm run dev
   ```

The API is available under `/api/v1`.

## Seed the admin

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `ADMIN_NAME` in `.env`, then run:

```bash
npm run seed
```

The seed is repeatable and upserts the local admin account.
