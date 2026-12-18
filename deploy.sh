#!/usr/bin/env bash
# Only needed for admin panel UI changes (src/admin/*), new plugins or package updates.
# Usage (from anywhere):  bash /path/to/cms/deploy.sh
set -e
cd "$(dirname "$0")"
export PATH=/opt/plesk/node/20/bin:$PATH

echo "Node: $(node -v)"
npm ci --no-audit --no-fund
NODE_ENV=production PUBLIC_URL=https://emaarapi.anadeedigital.com npm run build
pm2 reload ecosystem.config.js --update-env
pm2 save
echo "Done: https://emaarapi.anadeedigital.com/admin"
