# Di Di Steel Welding & Fabrication: Website + CMS

Next.js 15 (App Router) · TypeScript · Tailwind CSS · PostgreSQL (Drizzle ORM) · Cloudinary media storage.

Public site: Home, About, Products (+ detail pages), Services, Gallery, Contact.
Admin CMS at `/admin`: dashboard, business info, page content, products, categories, services, media library, messages, website settings, account.

## 1. Run it locally (Windows PowerShell)

```powershell
npm install
Copy-Item .env.example .env.local      # then edit .env.local (see section 2)
npm run db:setup                       # creates tables + sample content + the first admin account
npm run dev                            # http://localhost:3000   (admin: http://localhost:3000/admin)
```

`db:setup` creates the admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Change the password later under **Admin > Account**.
Sample products, services and images are placeholders. Replace them from the CMS before launch.

## 2. Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string (Neon or Supabase, "pooled" URL recommended) |
| `AUTH_SECRET` | Random 32+ character string. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin, used only by `npm run db:seed` |
| `NEXT_PUBLIC_SITE_URL` | Live site address, e.g. `https://didisteel.com` (sitemap + sharing) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary dashboard > Settings > API Keys |
| `CLOUDINARY_FOLDER` | Folder for new CMS uploads (default `didisteel`) |

Without the Cloudinary variables the app still works in development: uploads are written to `public/uploads` (this does **not** work on Vercel, so set Cloudinary before deploying).

## 3. Cloudinary: how images and videos get on the website

Uploads from the CMS are signed on the server and sent **straight from the browser to Cloudinary**, so large phone photos are not limited by Vercel. Each upload is also registered in the website's media library (database).

**Files you already uploaded to Cloudinary** are not in the website's library yet. Bring them in once:

* In the CMS: **Admin > Media library > "Already uploaded to Cloudinary?" > Import from Cloudinary**. Leave the folder box empty to import everything, or type a folder/prefix to import only some.
* Or from a terminal: `npm run import:cloudinary` (optionally `npm run import:cloudinary -- my-folder`).

The import copies references only. Nothing is moved, duplicated or re-uploaded, files already in the library are skipped, and you can run it again whenever you upload more directly on Cloudinary. Cloudinary's demo `samples/` files are skipped.
Imported files are shown on the Gallery page automatically. In the Media library, tap a file (or use **Select multiple**) to **feature it on the Home page**, hide it from the gallery, edit its description, or delete it.

## 4. Deploy (Vercel + Neon)

1. Create a Neon (or Supabase) Postgres database and copy its connection string.
2. Push this project to GitHub and import it in Vercel.
3. Add every variable from section 2 in Vercel > Settings > Environment Variables.
4. From your computer, with the production `DATABASE_URL` in `.env.local`, run `npm run db:setup` once (creates tables and the admin).
5. Deploy. Add the custom domain in Vercel; HTTPS is automatic.
6. Sign in at `/admin`, change the password, run the Cloudinary import, and replace sample content.

## 5. Before going live checklist

* Replace the three hero photos. The ones supplied are **Unsplash+ preview copies with watermarks**; use licensed/clean versions or the client's own photos (Admin > Page content > Home > Hero background images).
* Delete or replace the placeholder products, services and category images ("SAMPLE IMAGE" banner).
* Add Facebook/Instagram links and a Google Maps link per location (Admin > Business info). Without a maps link the site generates a map from the address.
* Fill in the founder's name in Admin > Page content > About, or leave it empty to hide that section.
* Confirm `NEXT_PUBLIC_SITE_URL` is the real domain.

## 6. Security notes

Passwords are bcrypt-hashed; sessions are signed HTTP-only cookies; all `/admin` routes are blocked by middleware and re-checked on the server; mutation APIs also verify same-origin (CSRF); uploads are limited by type and size and verified with Cloudinary's signature before being accepted; the contact form has a honeypot, minimum-fill-time check, per-IP rate limit and server-side validation.
The in-memory rate limiter resets when a serverless instance restarts. It is adequate for a small business site.

## 7. Project map

```
app/(site)/…           public pages          app/admin/(panel)/…   CMS screens + server actions
app/api/admin/media/   signed-upload + media API
components/site|admin  UI                    lib/                  queries, storage (Cloudinary), auth, helpers
db/schema.ts           tables                db/seed.ts            first admin + sample content
```
