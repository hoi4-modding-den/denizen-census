# Story Maps slice — upstream contract

## Getting started

Everything here can run locally, provided you ignore 

**Your database is local and entirely yours.** It runs in Docker, holds
only your own test stories, and you can wipe and rebuild it any time with
`docker compose down -v`. Nothing you do in it can affect anyone else.

```bash
git clone --filter=blob:none --sparse <this-repo-url>
cp .env.example .env.local   # fill in the keys
docker compose up -d         # local Postgres on port 5433
npm install
npm run dev                  # → http://localhost:3000/
```

## Scope — where to make changes

Work stays inside these paths:

- `app/` — any website changes

Changes **outside** these paths (shared `src/lib`, `src/components`, config,
`package.json`,) are sometimes necessary but need explicit
sign-off from the project administrator

## Rules

1. **Never commit `.env.local`** or paste its values anywhere public.
2. **Schema changes:** prototype freely against your local DB (`db:push`
   is fine there), but to ship one, include the change in
   `src/lib/db/schema.ts` **plus** a matching SQL file in
   `drizzle/migrations/` in your PR

## Workflow

- Branch from `main`, open a PR into `main` of this repo; a Den moderator will approve