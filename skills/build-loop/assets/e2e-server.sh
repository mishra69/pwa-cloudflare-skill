#!/usr/bin/env bash
# Starts a fresh local copy of the app for the end-to-end tests (playwright.config.ts): its
# own empty database, sign-in disabled (localhost only), paid services stubbed, port 4310.
# Adapt: the database name, the build command, and how the stub vars reach the Worker
# (here a Vite + Cloudflare plugin build reads APP_E2E=1 and sets them; with plain
# wrangler, use `wrangler dev --var AUTH_DISABLED:1 --var PUSH_STUB:1 ...`).
set -euo pipefail
cd "$(dirname "$0")/.."
STATE=.wrangler/e2e-state
rm -rf "$STATE"
npx wrangler d1 migrations apply <db-name> --local --persist-to "$STATE" > /dev/null
APP_E2E=1 npx vite build > /dev/null
exec env APP_E2E=1 npx vite preview --port 4310 --strictPort
