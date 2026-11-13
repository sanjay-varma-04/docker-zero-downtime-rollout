#!/usr/bin/env bash
# Send requests non-stop and count failures. Run this while deploy.sh runs.
# Usage: ./test.sh 60   (number of seconds, default 60)

DURATION=${1:-60}
URL="http://localhost:${APP_PORT:-8080}/"
END=$((SECONDS + DURATION))
total=0
failed=0

while [ $SECONDS -lt $END ]; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 2 "$URL")
  total=$((total + 1))
  if [ "$code" = "200" ]; then
    echo "#$total -> 200 OK"
  else
    failed=$((failed + 1))
    echo "#$total -> $code FAILED"
  fi
  sleep 0.2
done

echo "--------------------------------"
echo "Total requests : $total"
echo "Failed requests: $failed"
if [ "$failed" -eq 0 ]; then
  echo "Result: PASS (zero downtime)"
else
  echo "Result: FAIL"
fi
