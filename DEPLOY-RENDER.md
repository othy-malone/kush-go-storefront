# Free hosting: Render (website) + Neon (database)

Render's free web service has no permanent disk, so photos are stored in the database (`Upload` table).
Render's free Postgres is deleted after 30 days, so the database is on Neon's free plan instead.

## 1. Database (Neon, free)
1. Sign up at https://neon.tech and create a project (region: Frankfurt / EU Central).
2. Copy the connection string (`postgresql://...neon.tech/neondb?sslmode=require`).
3. Copy the local menu, photos and settings into it (from this folder):
   ```
   pg_dump -Fc --no-owner --no-acl "postgresql://kushgo:kushgo_local@127.0.0.1:5438/kushgo" -f kushgo.dump
   pg_restore --no-owner --no-acl -d "<NEON URL>" kushgo.dump
   ```

## 2. Website (Render, free)
1. Sign up at https://render.com with GitHub.
2. New -> Blueprint -> pick this repository. Render reads `render.yaml`.
3. When asked, paste the Neon URL as `DATABASE_URL`.
4. Each push to `main` redeploys. The build runs `prisma migrate deploy` itself.

## Notes
- Free services sleep after 15 minutes without visitors; the first visit after that takes ~1 minute.
- Photos added through the admin go straight into the database. Old photos still in
  `storage/uploads` can be copied in with `npm run uploads:import`.
