#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
ENV_FILE="$ROOT/backend/.env"
if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing backend/.env; configure the SQL Server connection and private JWT signing key first." >&2
  exit 1
fi
set -a
source "$ENV_FILE"
set +a
cd "$ROOT"
PROJECT="$ROOT/backend/Metropolitan.Api/Metropolitan.Api.csproj"
dotnet build "$PROJECT" --no-restore --disable-build-servers -m:1 -p:UseSharedCompilation=false
exec dotnet "$ROOT/backend/Metropolitan.Api/bin/Debug/net8.0/Metropolitan.Api.dll" --urls http://localhost:5080
