#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
ENV_FILE="$ROOT/backend/.env"
set -a
source "$ENV_FILE"
set +a
docker exec -u 0 metropolitan-sql chmod 644 /tmp/ensure-site-schema.sql >/dev/null 2>&1 || true
docker cp "$ROOT/backend/sql/ensure-site-schema.sql" metropolitan-sql:/tmp/ensure-site-schema.sql >/dev/null
docker exec -u 0 metropolitan-sql chmod 644 /tmp/ensure-site-schema.sql
docker exec metropolitan-sql bash -lc 'SQLCMD="/opt/mssql-tools18/bin/sqlcmd"; [ -x "$SQLCMD" ] || SQLCMD="/opt/mssql-tools/bin/sqlcmd"; "$SQLCMD" -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -C -b -d Metropolitan -i /tmp/ensure-site-schema.sql'
