#!/bin/sh
set -e

(cd /migrator && node node_modules/prisma/build/index.js migrate deploy)

exec "$@"
