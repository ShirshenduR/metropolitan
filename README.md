# Metropolitan School website

Next.js App Router website with TypeScript, Tailwind CSS, GSAP, Framer Motion and Lenis.

## Run locally

Use Node.js 20.9 or newer. From this directory:

```sh
npm ci
NEXT_PUBLIC_API_URL=http://localhost:5080 npm run dev
```

Open http://localhost:3000. To use a different port, run `npm run dev -- --port 3030`.

## Run the ASP.NET content backend

The API uses the Metropolitan SQL Server database and serves admin-managed notices, events, photos, videos, documents, and parent-assistant responses. The legacy database export contains school data and admin credential records, so it is excluded from Git. To initialize a fresh SQL Server, place your private copy at `backend/sql/legacy-metropolitan.sql`, run `bash backend/scripts/import-legacy-database.sh` once, then run `bash backend/scripts/ensure-site-schema.sh`. The import script creates the `Metropolitan` database if it is missing and refuses to overwrite a database that already has tables. The backend does not create or seed the database automatically when the API starts. Start SQL Server and the API from the repository root:

```sh
docker compose --env-file backend/.env -f backend/docker-compose.yml up -d --wait
bash backend/scripts/run-api.sh
```

If your terminal is already inside `backend/`, use the equivalent paths below (the `backend/` prefix is not needed):

```sh
docker compose --env-file .env -f docker-compose.yml up -d --wait
bash scripts/run-api.sh
```

The API script loads `ConnectionStrings__School` and `Jwt__Key` from `backend/.env` or uses equivalent ASP.NET environment variables. Keep `Jwt__Key` private and at least 32 bytes. The API health endpoint is `http://localhost:5080/api/health`; the admin content editor is at `/admin` on the frontend and uses the active administrator account in the legacy database.

## Validate and deploy

```sh
npm run lint
npm run typecheck
npm run build
```

Production ships as a single bundle: the Next.js site is exported as static files and served by the ASP.NET process from the same origin as the API (no Node.js server is needed at runtime). See [deployment.md](deployment.md) for the build script, server environment, database setup, systemd/nginx configuration and verification checklist. Set `NEXT_PUBLIC_SITE_URL` to the deployed site's canonical URL before building; `.env.example` shows the expected values.

## Files

- `src/app/`: routes, page metadata and global styles.
- `src/components/`: navigation, intro, motion, gallery and enquiry UI.
- `src/lib/site.ts`: shared content, branch details, links and asset paths.
- `public/images/`: the optimized crest and school photographs used by the site.
- `public/media/`: web videos and posters used by the site.
- `backend/`: ASP.NET API, SQL setup, and Docker Compose configuration.
- `backend/sql/ensure-site-schema.sql`: creates backend-owned tables after the legacy database is initialized. The credential-bearing legacy export is kept locally and ignored by Git.
- `wwwroot/uploads/`: files uploaded at runtime by administrators; this directory is excluded from Git and should use persistent storage in production.

Keep `node_modules/` and `.next/` as generated development/build directories; both are ignored by version control. Runtime uploads and local environment files are also excluded.

## Admissions enquiries

The form validates required fields and opens the parent's email app with a prepared enquiry. The parent must send it from their email app; the website does not claim a server-side submission. To receive enquiries directly on the website, connect the form to a server-side email or form service, keep service credentials in server environment variables, and show confirmation only after the service accepts the message.
