#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
ENV_FILE="$ROOT/backend/.env"
SQL_DUMP="$ROOT/backend/sql/legacy-metropolitan.sql"
TEMP_SQL="$(mktemp)"
trap 'rm -f "$TEMP_SQL"' EXIT
if [[ ! -f "$ENV_FILE" || ! -f "$SQL_DUMP" ]]; then echo "Set up backend/.env and verify the legacy SQL dump exists." >&2; exit 1; fi
set -a
source "$ENV_FILE"
set +a
docker compose --env-file "$ENV_FILE" -f "$ROOT/backend/docker-compose.yml" up -d --wait sqlserver
cp "$SQL_DUMP" "$TEMP_SQL"
docker cp "$TEMP_SQL" metropolitan-sql:/tmp/metropolitan-import.sql >/dev/null
docker exec -u 0 metropolitan-sql chmod 644 /tmp/metropolitan-import.sql
docker exec metropolitan-sql bash -lc 'SQLCMD="/opt/mssql-tools18/bin/sqlcmd"; [ -x "$SQLCMD" ] || SQLCMD="/opt/mssql-tools/bin/sqlcmd"; "$SQLCMD" -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -C -b -Q "DECLARE @db sysname=NCHAR(77)+NCHAR(101)+NCHAR(116)+NCHAR(114)+NCHAR(111)+NCHAR(112)+NCHAR(111)+NCHAR(108)+NCHAR(105)+NCHAR(116)+NCHAR(97)+NCHAR(110); IF DB_ID(@db) IS NULL CREATE DATABASE [Metropolitan]; ELSE IF EXISTS (SELECT 1 FROM Metropolitan.sys.tables) THROW 51000,@db,1;"; "$SQLCMD" -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -C -b -i /tmp/metropolitan-import.sql'
echo "Legacy SQL import completed into the new Metropolitan database."
