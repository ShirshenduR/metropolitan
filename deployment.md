# Deploying Metropolitan School as a single bundle

The website and the ASP.NET API ship as **one folder** (`dist/`). At build time the Next.js
site is statically exported to `out/`, and `dotnet publish` copies that export into the
bundle's `wwwroot/` next to the compiled API. On the server a single `dotnet` process serves:

| URL | Served by |
| --- | --- |
| `/`, `/about`, `/gallery`, `/admin`, ... | Exported HTML from `wwwroot/` (clean URLs rewritten to `*.html`) |
| `/_next/static/*`, `/images/*`, `/media/*`, `/favicon.ico`, `/robots.txt`, `/sitemap.xml` | Static files from `wwwroot/` |
| `/uploads/*` | Uploaded media from the uploads directory (persistent storage) |
| `/api/*` | ASP.NET controllers (content, admin auth, uploads) |
| anything else | `wwwroot/404.html` with HTTP 404, or a plain 404 for `/api/*`, `/uploads/*` and file-like paths |

There is no Node.js process and no Next.js server in production, so the server only needs the
ASP.NET Core 8 runtime and a SQL Server database. The browser calls `/api/...` and `/uploads/...`
on the same origin the page was loaded from, which is why no API URL, CORS or TLS setup between
two hosts is required.

## Prerequisites

**Build machine**

- Node.js 20.9 or newer (`npm ci` at the repository root)
- .NET SDK 8 (`dotnet --version` 8.x)

**Server**

- ASP.NET Core 8 runtime (`Microsoft.AspNetCore.App` 8.0.x). Installing the .NET 8 SDK works too.
  On Debian/Ubuntu: `sudo apt-get install -y aspnetcore-runtime-8.0`.
- A reachable SQL Server database that already contains the school data and the site tables
  (see [Database](#database)). **The API does not create or seed the database on start.**
- A reverse proxy that terminates TLS (nginx shown below). Kestrel itself only listens on
  loopback.

## 1. Build the bundle

From the repository root:

```sh
npm ci
NEXT_PUBLIC_SITE_URL=https://metropolitanschool.edu.in bash backend/scripts/publish-bundle.sh
```

`publish-bundle.sh` runs `npm run build` (static export to `out/`) and then
`dotnet publish -c Release -o dist`, which copies `out/**` into `dist/wwwroot/`.

- `NEXT_PUBLIC_SITE_URL` is **baked into the exported HTML** (canonical links, Open Graph URLs,
  `sitemap.xml`, `robots.txt`). Set it to the public origin before building; changing it later
  requires a rebuild.
- Do **not** set `NEXT_PUBLIC_API_URL` for this build. Left unset, the exported site calls the API
  on its own origin. If it is set, that origin is baked into the JavaScript bundle and the
  browser will call it instead of the bundle that served the page.
- `dist/` is ignored by Git. The result is roughly 65 MB: the API assemblies, `appsettings.json`,
  and `wwwroot/` with the 157 exported site files (`index.html`, `404.html`, `*.html` per route,
  `_next/static/*`, `images/`, `media/`, `favicon.ico`, `robots.txt`, `sitemap.xml`).

To check the bundle locally before shipping:

```sh
set -a; source backend/.env; set +a
ASPNETCORE_ENVIRONMENT=Production ASPNETCORE_URLS=http://127.0.0.1:5082 \
UPLOADS_DIRECTORY="$PWD/wwwroot/uploads" dotnet dist/Metropolitan.Api.dll
# then open http://127.0.0.1:5082/
```

## 2. Server environment

The bundle reads the same configuration keys as local development, supplied as environment
variables (ASP.NET maps `A__B` to configuration key `A:B`). Create `/etc/metropolitan/metropolitan.env`,
owned by root with mode `600`, because it holds the JWT signing key and the SQL password:

```ini
ASPNETCORE_ENVIRONMENT=Production
ASPNETCORE_URLS=http://127.0.0.1:5080

ConnectionStrings__School=Server=localhost,1433;Database=Metropolitan;User Id=sa;Encrypt=True;TrustServerCertificate=True
Jwt__Key=<at least 32 random characters; keep private>
FrontendOrigin=https://metropolitanschool.edu.in

# Persistent storage for administrator uploads. Keep it OUTSIDE the deploy folder so a
# redeploy cannot delete uploaded photos, videos and PDFs. The API creates it on first start.
UPLOADS_DIRECTORY=/var/lib/metropolitan/uploads

# Only when the TLS-terminating proxy is not on loopback of this host (another container,
# load balancer, CDN). Leave unset when nginx runs on the same machine.
# TRUST_FORWARDED_HEADERS=true
```

Notes:

- `ConnectionStrings__School`: use a least-privilege SQL login if the database server is shared;
  the API only needs read/write on the `Metropolitan` database. Keep `TrustServerCertificate=True`
  only when the SQL Server uses a self-signed certificate on a private network.
- `Jwt__Key`: the API refuses to start if it is missing, and login returns `503` if it is shorter
  than 32 bytes. Generate one with `openssl rand -base64 48`.
- `FrontendOrigin`: the public site origin. When the site and API share an origin (the normal
  bundle deployment) browser CORS is not exercised, but the value is still used to build the CORS
  policy, so set it to the public URL rather than `localhost`.
- `UPLOADS_DIRECTORY`: uploads are served under `/uploads` from this directory and cached by
  browsers for one day. If it is unset the API uses `<content root>/wwwroot/uploads`, which is
  **inside the bundle** and would be lost on the next deploy — set it explicitly in production.
- `TRUST_FORWARDED_HEADERS=true` makes the API accept `X-Forwarded-Proto`/`X-Forwarded-For` from
  any proxy so `Request.IsHttps` is true behind TLS and the `admin_token` cookie is issued with
  `Secure`. With nginx on the same host, leave it unset: the default trusts loopback proxies.

## 3. Database

The API expects an existing `Metropolitan` database:

- `dbo.Metropolitan_admin_detail`, `dbo.Metropolitan_admin_menu` (admin accounts, roles,
  password hashes, per-menu permissions)
- `dbo.Metropolitan_notice`, `dbo.Metropolitan_event`, `dbo.Metropolitan_photo`,
  `dbo.Metropolitan_video`, `dbo.Metropolitan_document`, `dbo.Metropolitan_SiteDocument`
  (the tables created by `backend/sql/ensure-site-schema.sql`)

The legacy export (`backend/sql/legacy-metropolitan.sql`) is deliberately **not in Git** because
it contains school data and credential records. To initialise a fresh SQL Server from your private
copy, run the existing scripts once on the machine that holds the dump and `backend/.env`:

```sh
bash backend/scripts/import-legacy-database.sh   # imports the legacy dump into a new database
bash backend/scripts/ensure-site-schema.sh        # creates the backend-owned tables
```

For a hosted SQL Server (Azure SQL, a managed instance, a separate VM), run the same two SQL
files with `sqlcmd` against that server instead. Neither script has to run on the web server,
and neither is run by the API at startup. Take a backup of the database before deploying the
first bundle, and again before any upgrade that changes the schema.

## 4. Install the bundle on the server

Paths below use `/opt/metropolitan` for the bundle and `metropolitan` as the service account.

```sh
sudo useradd --system --no-create-home --shell /usr/sbin/nologin metropolitan
sudo mkdir -p /opt/metropolitan /var/lib/metropolitan/uploads
sudo chown -R metropolitan:metropolitan /opt/metropolitan /var/lib/metropolitan

# copy the built bundle from the build machine (rsync over SSH, scp, or a CI artifact)
sudo rsync -a --delete dist/ /opt/metropolitan/

sudo mkdir -p /etc/metropolitan
sudo install -m 600 -o root -g root metropolitan.env /etc/metropolitan/metropolitan.env
```

`/opt/metropolitan` only needs read access at runtime; only `/var/lib/metropolitan/uploads` is
written to.

### systemd unit

Create `/etc/systemd/system/metropolitan.service`:

```ini
[Unit]
Description=Metropolitan School website and API
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=metropolitan
Group=metropolitan
WorkingDirectory=/opt/metropolitan
EnvironmentFile=/etc/metropolitan/metropolitan.env
ExecStart=/usr/bin/dotnet /opt/metropolitan/Metropolitan.Api.dll
Restart=always
RestartSec=5
# Hardening: the bundle is read-only; uploads are the only writable path.
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/var/lib/metropolitan/uploads

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl daemon-reload
sudo systemctl enable --now metropolitan
sudo systemctl status metropolitan
journalctl -u metropolitan -f
```

Adjust `ExecStart` if `dotnet` is elsewhere (`command -v dotnet`). On startup the log shows
`Now listening on: http://127.0.0.1:5080` and `Hosting environment: Production`.

## 5. Reverse proxy and HTTPS (nginx)

Kestrel listens on loopback only, so nginx handles ports 80/443 and TLS. The upload limit must
match the API's 256 MB request limit, and the admin session cookie is `HttpOnly; SameSite=Lax`
and becomes `Secure` once `X-Forwarded-Proto: https` reaches the API.

`/etc/nginx/sites-available/metropolitan`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name metropolitanschool.edu.in www.metropolitanschool.edu.in;
    return 301 https://metropolitanschool.edu.in$request_uri;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name metropolitanschool.edu.in www.metropolitanschool.edu.in;

    ssl_certificate     /etc/letsencrypt/live/metropolitanschool.edu.in/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/metropolitanschool.edu.in/privkey.pem;

    # Must be at least the API's 256 MB upload limit, or uploads fail with 413 at the proxy.
    client_max_body_size 256m;

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;
    gzip_min_length 1024;

    location / {
        proxy_pass http://127.0.0.1:5080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        # Large uploads and video streaming: stream responses instead of buffering them on disk.
        proxy_request_buffering off;
        proxy_buffering off;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
    }
}
```

```sh
sudo ln -s /etc/nginx/sites-available/metropolitan /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

Get the certificate with certbot (`sudo certbot --nginx -d metropolitanschool.edu.in -d www.metropolitanschool.edu.in`)
or install an existing certificate at the paths above.

Caching behaviour is already handled by the API, so nginx needs no extra rules:

- `/_next/static/*` — `Cache-Control: public, max-age=31536000, immutable` (content-hashed files)
- `*.html` pages — `Cache-Control: no-cache` (revalidated, so a new deploy appears immediately)
- `/uploads/*` — `Cache-Control: public, max-age=86400` plus `X-Content-Type-Options: nosniff`

Do not add a separate static-files location in nginx for the exported site or `/uploads`; the API
already serves them (including clean-URL rewriting and uploads from `UPLOADS_DIRECTORY`), and
splitting the paths would bypass the 404 handling.

## 6. Verify the deployment

Replace `https://metropolitanschool.edu.in` with your domain (or use `http://127.0.0.1:5080`
locally). The following matrix was verified against a published bundle; expected results:

```sh
BASE=https://metropolitanschool.edu.in
for p in / /about /academics /gallery /admin /news-events /mandatory-disclosures \
         /favicon.ico /icon.png /robots.txt /sitemap.xml \
         /api/health /api/content/notice /api/content/event /api/content/photo \
         /api/admin/session /api/admin/users /uploads/missing.png /nope /apple-touch-icon.png /about/; do
  printf '%-28s ' "$p"
  curl -s -o /dev/null -w '%{http_code} %{content_type}\n' "$BASE$p"
done
```

| Request | Expected |
| --- | --- |
| `/`, `/about`, `/academics`, `/gallery`, `/admin`, `/news-events`, `/mandatory-disclosures` | `200 text/html` (styled page, not plain text) |
| `/favicon.ico` | `200 image/x-icon` |
| `/icon.png`, `/_next/static/...` | `200`, hashed assets carry `Cache-Control: public,max-age=31536000,immutable` |
| `/robots.txt`, `/sitemap.xml` | `200 text/plain`, `200 text/xml`, pointing at the public domain |
| `/api/health` | `200` `{"status":"ok"}` |
| `/api/content/notice`, `/event`, `/photo` | `200 application/json` (array of published items) |
| `/api/admin/session`, `/api/admin/users` without a cookie | `401` |
| `/uploads/<existing file>` | `200` with the right image/video/PDF content type |
| `/uploads/missing.png` | `404` |
| `/nope` | `404 text/html` (branded 404 page, real 404 status) |
| `/404.html` | `404 text/html` |
| `/about/` | `301` redirect to `/about` |
| `/apple-touch-icon.png`, `/api/unknown` | `404` |

Also check by hand:

1. Open the home page in a browser, navigate to `/gallery`, and confirm no requests fail in the
   browser devtools network tab (the page should load notices/photos from `/api/...`).
2. Sign in at `/admin` with an administrator account. Confirm the response sets `admin_token`
   with `Secure` (devtools → Application → Cookies over HTTPS), add a notice, and confirm it
   appears publicly after saving.
3. `sudo journalctl -u metropolitan -n 50` shows no errors or pipeline warnings.

## 7. Updating a deployment

```sh
# build machine
NEXT_PUBLIC_SITE_URL=https://metropolitanschool.edu.in bash backend/scripts/publish-bundle.sh

# server
sudo rsync -a --delete dist/ /opt/metropolitan/
sudo systemctl restart metropolitan
```

- Uploads live in `/var/lib/metropolitan/uploads`, outside `/opt/metropolitan`, so `--delete`
  cannot remove them. If you left `UPLOADS_DIRECTORY` unset, copy `wwwroot/uploads` out before
  syncing and back after.
- If a release includes SQL changes, run the updated `backend/sql/ensure-site-schema.sql`
  against the database before restarting the service.
- `rsync --delete` replaces `wwwroot/` including `_next/static/*`. Because pages are `no-cache`,
  browsers fetch the new HTML and the new hashed bundles on the next visit.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `Set Jwt:Key using user secrets or environment variables` on start | `Jwt__Key` is missing from `/etc/metropolitan/metropolitan.env` or the unit does not load it. |
| Login returns `503` "JWT key is not configured." | `Jwt__Key` is shorter than 32 bytes. |
| Pages return the API's JSON 400/404 instead of the site | `dist/wwwroot` is empty: the bundle was published before `npm run build` created `out/`. Re-run `bash backend/scripts/publish-bundle.sh`. |
| Every page loads as unstyled HTML | `/_next/static/*` is not reachable (a proxy rule or base-path issue). All assets are referenced from the root, so the site must be served at `/`. |
| Uploads fail with `413` | nginx `client_max_body_size` is below 256 MB. |
| Uploads disappear after a redeploy | `UPLOADS_DIRECTORY` is unset, so they were stored inside the bundle's `wwwroot/uploads`. Set it to a persistent path and move existing files there. |
| Admin login succeeds but the browser does not keep the session over HTTPS | The proxy does not send `X-Forwarded-Proto`. Check the nginx `proxy_set_header` lines, and set `TRUST_FORWARDED_HEADERS=true` if the proxy is not on loopback. |
| Live content (notices, gallery uploads) is empty but pages load | The browser is calling a wrong API origin baked into the JS: rebuild without `NEXT_PUBLIC_API_URL` (see step 1). |
| `Unable to connect to SQL Server` in the journal | `ConnectionStrings__School` is wrong or the database host is not reachable from the server. |
| A new deploy still shows the old page | Confirm the response header for a page is `Cache-Control: no-cache`; if a CDN sits in front, purge it or honour `no-cache` for HTML. |

## Security notes

- Never commit `backend/.env`, `/etc/metropolitan/metropolitan.env`, or
  `backend/sql/legacy-metropolitan.sql` (already gitignored).
- The admin area is the `/admin` page calling `/api/admin/*`; Swagger is not exposed
  (`AddSwaggerGen` is registered but no Swagger middleware is mapped).
- The API enforces authentication and roles on every `/api/admin/*` and write endpoint; the
  static website files under `wwwroot/` are public by design.
- Keep the OS, the .NET runtime and the SQL Server patched; restart the service after runtime
  updates.
