#!/bin/sh

# Exit immediately if a command exits with a non-zero status
set -e

# Wait for database if POSTGRES_URL is provided, or rely on docker-compose depends_on.
# But it's always good to be safe. We'll simply run prisma commands.
echo "Deploying Prisma Migrations..."
npx prisma migrate deploy

echo "Starting Next.js Server..."
exec node server.js
