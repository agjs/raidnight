#!/bin/sh
# Local PostgreSQL 17 for this app: its own cluster in .pg (at the repository root) on port 54329.
# Never touches other clusters or port 5432. Usage: sh scripts/db.sh init|start|stop|status
set -eu
APP=$(cd "$(dirname "$0")/.." && pwd)
PG_BIN="${PG_BIN:-/opt/homebrew/opt/postgresql@17/bin}"
if [ -d "$PG_BIN" ]; then PATH="$PG_BIN:$PATH"; export PATH; fi
PG_MAJOR=17
PGDATA="$APP/.pg/data"
PORT=54329
LOG="$APP/.pg/server.log"
HOST=localhost

check_version() {
  v=$(initdb --version | sed -n 's/.* \([0-9][0-9]*\)\..*/\1/p')
  if [ "$v" != "$PG_MAJOR" ]; then
    echo "need PostgreSQL $PG_MAJOR tools, found major $v (set PG_BIN)" >&2
    exit 1
  fi
}

start() {
  if pg_ctl -D "$PGDATA" status >/dev/null 2>&1; then
    echo "already running on port $PORT"
  else
    pg_ctl -D "$PGDATA" -l "$LOG" -w start
  fi
}

createdb_if_missing() {
  if [ "$(psql -h $HOST -p $PORT -d postgres -tAc "select 1 from pg_database where datname='$1'")" != "1" ]; then
    createdb -h $HOST -p $PORT "$1"
    echo "created database $1"
  fi
}

case "${1:-}" in
  init)
    check_version
    if [ ! -f "$PGDATA/PG_VERSION" ]; then
      mkdir -p "$APP/.pg"
      initdb -D "$PGDATA" -U "$(whoami)" -A trust -E UTF8 >/dev/null
      {
        echo "port = $PORT"
        echo "listen_addresses = 'localhost'"
        echo "unix_socket_directories = '$APP/.pg'"
      } >> "$PGDATA/postgresql.conf"
      echo "initialised PostgreSQL $PG_MAJOR cluster in $PGDATA"
    elif [ "$(cat "$PGDATA/PG_VERSION")" != "$PG_MAJOR" ]; then
      echo "cluster in $PGDATA is PostgreSQL $(cat "$PGDATA/PG_VERSION"), expected $PG_MAJOR: remove it and run init again" >&2
      exit 1
    fi
    start
    createdb_if_missing raidplanner
    createdb_if_missing raidplanner_test
    ;;
  start) check_version; start ;;
  stop) pg_ctl -D "$PGDATA" -m fast stop ;;
  status) pg_ctl -D "$PGDATA" status ;;
  *) echo "usage: sh scripts/db.sh init|start|stop|status" >&2; exit 2 ;;
esac
