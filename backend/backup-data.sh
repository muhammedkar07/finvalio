#!/usr/bin/env bash
set -euo pipefail
mkdir -p /opt/finvalio-api/backups
STAMP="$(date +%F)"
tar -czf "/opt/finvalio-api/backups/finvalio-data-${STAMP}.tar.gz" -C /opt/finvalio-api data
find /opt/finvalio-api/backups -name "finvalio-data-*.tar.gz" -mtime +30 -delete
