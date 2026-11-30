#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/opt/finvalio-api/backups"
SOCIAL_DIR="/opt/finvalio-api/social-media"
mkdir -p "$BACKUP_DIR"

STAMP="$(date +%F)"
TARGETS=("data")
for f in feeds-state.json seen-headlines.json publish-log.json today-copy.json today-market-close.json; do
  if [ -f "${SOCIAL_DIR}/${f}" ]; then
    TARGETS+=("social-media/${f}")
  fi
done

tar -czf "${BACKUP_DIR}/finvalio-data-${STAMP}.tar.gz" -C /opt/finvalio-api "${TARGETS[@]}"
find "$BACKUP_DIR" -name "finvalio-data-*.tar.gz" -mtime +30 -delete

# Keep social cron.log bounded to the last 500 lines
if [ -f "${SOCIAL_DIR}/cron.log" ]; then
  tail -n 500 "${SOCIAL_DIR}/cron.log" > "${SOCIAL_DIR}/cron.log.tmp" && mv "${SOCIAL_DIR}/cron.log.tmp" "${SOCIAL_DIR}/cron.log"
fi
