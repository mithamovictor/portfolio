#!/usr/bin/env bash
# Temporary localhost-only tunnel to the compose MongoDB for MongoDB Compass.
#
# Mongo stays internal to the compose network — this spins up a throwaway
# TCP forwarder bound to 127.0.0.1:<port> ONLY while the script runs.
# Uses the already-pulled node:24-alpine image (no downloads needed).
#
# Usage:
#   ./scripts/compass-tunnel.sh [host-port]   # default 27017
#
# Then in Compass → New Connection:
#   mongodb://vic:root@localhost:<host-port>/portfolio?authSource=admin
#
# Ctrl+C stops the tunnel and removes the container.

set -euo pipefail
cd "$(dirname "$0")/.."

HOST_PORT="${1:-27017}"
MONGO_CONTAINER="${MONGO_CONTAINER:-pf_mongo}"
TUNNEL_NAME="pf_mongo_tunnel"

if ! docker inspect "$MONGO_CONTAINER" >/dev/null 2>&1; then
  echo "error: container '$MONGO_CONTAINER' not found — is docker compose up?" >&2
  exit 1
fi

NETWORK="$(docker inspect "$MONGO_CONTAINER" --format '{{range $k,$v := .NetworkSettings.Networks}}{{$k}}{{end}}')"

# Tiny TCP proxy: listens on 27017 inside the compose network, pipes to mongo:27017.
PROXY_JS='const net=require("net");net.createServer(c=>{const u=net.connect(27017,"mongo");c.pipe(u).pipe(c);c.on("error",()=>u.destroy());u.on("error",()=>c.destroy());}).listen(27017);'

echo "Tunnel up: mongodb://vic:root@localhost:${HOST_PORT}/portfolio?authSource=admin"
echo "Press Ctrl+C to close."

docker rm -f "$TUNNEL_NAME" >/dev/null 2>&1 || true
trap 'docker rm -f "$TUNNEL_NAME" >/dev/null 2>&1 || true' EXIT

docker run --rm --name "$TUNNEL_NAME" \
  -p "127.0.0.1:${HOST_PORT}:27017" \
  --network "$NETWORK" \
  node:24-alpine node -e "$PROXY_JS"
