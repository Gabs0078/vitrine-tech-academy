#!/bin/sh
set -eu

npx prisma migrate deploy
if [ ! -f /data/.demo-seeded ]; then
  npx prisma db seed
  touch /data/.demo-seeded
fi
exec node dist/server.js
