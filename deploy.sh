#!/usr/bin/env bash
# Update the app from v1.0 to v2.0 with zero downtime.
set -euo pipefail

echo "Step 1: Start app_v2 (app_v1 keeps serving users)"
docker compose --profile v2 up -d --build app_v2

echo "Step 2: Wait until app_v2 is healthy"
for i in $(seq 1 30); do
  status=$(docker inspect -f '{{.State.Health.Status}}' app_v2)
  echo "  app_v2 is: $status"
  if [ "$status" = "healthy" ]; then
    break
  fi
  if [ "$i" -eq 30 ]; then
    echo "app_v2 never became healthy. Stopping here. app_v1 is still running."
    exit 1
  fi
  sleep 2
done

echo "Step 3: Remove app_v1 (Nginx now sends everyone to app_v2)"
docker compose rm -sf app_v1

echo "Done! All traffic is now on v2.0"
