#!/usr/bin/env bash
# Builds the static Next.js export and publishes the API with that export inside its wwwroot,
# producing one self-contained folder (dist/) that serves the website and the API together.
# See deployment.md for server configuration.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
PROJECT="$ROOT/backend/Metropolitan.Api/Metropolitan.Api.csproj"
DIST="$ROOT/dist"

# NEXT_PUBLIC_SITE_URL is baked into the exported HTML (canonical links, sitemap, robots.txt).
# Leave NEXT_PUBLIC_API_URL unset or empty so the site calls the API on its own origin.
if [[ -z "${NEXT_PUBLIC_SITE_URL:-}" ]]; then
  echo "Using default NEXT_PUBLIC_SITE_URL; set it to the public site URL for production." >&2
fi

cd "$ROOT"
npm run build
rm -rf "$DIST"
dotnet publish "$PROJECT" -c Release -o "$DIST" --disable-build-servers -m:1 -p:UseSharedCompilation=false
echo "Bundle ready at $DIST. Start it with: dotnet $DIST/Metropolitan.Api.dll"
