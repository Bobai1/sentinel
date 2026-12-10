#!/bin/sh
# Build a linux-x64 / glibc 2.31 standalone bundle with a portable Node binary.
# Usage: deploy/package-standalone.sh [output.tar.gz]
set -eu

ROOT=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)
OUT=${1:-"$ROOT/perseus-sentinel-standalone.tar.gz"}
STAGE=$(mktemp -d)
cleanup() { rm -rf "$STAGE" 2>/dev/null || sudo rm -rf "$STAGE"; }
trap cleanup EXIT

NODE_VERSION=${NODE_VERSION:-v22.21.1}

if docker info >/dev/null 2>&1; then
  DOCKER=docker
else
  DOCKER="sudo docker"
fi

echo "Building standalone image inside Debian bullseye (glibc 2.31)..."
$DOCKER run --rm \
  -v "$ROOT":/src:ro \
  -v "$STAGE":/out \
  -e NODE_VERSION="$NODE_VERSION" \
  node:22-bullseye \
  bash -lc '
    set -eu
    apt-get update
    apt-get install -y --no-install-recommends python3 make g++ binutils ca-certificates curl xz-utils
    rm -rf /tmp/build
    mkdir -p /tmp/build
    tar -C /src --exclude node_modules --exclude .next --exclude data --exclude .git -cf - . | tar -C /tmp/build -xf -
    cd /tmp/build
    npm ci
    # The published linux-x64 prebuild needs glibc 2.34, and the package
    # skips node-gyp when that prebuild is present. Compile on bullseye.
    rm -rf node_modules/better-sqlite3/prebuilds
    (cd node_modules/better-sqlite3 && npx --yes node-gyp rebuild)
    addon=node_modules/better-sqlite3/build/Release/better_sqlite3.node
    node -e "const D=require(\"better-sqlite3\"); console.log(new D(\":memory:\").prepare(\"select 1 as ok\").get())"
    bad=$(readelf -V "$addon" | grep -o "GLIBC_[0-9.]*" | awk -F_ "{ split(\$2,a,\".\"); if (a[1] > 2 || (a[1] == 2 && a[2] > 31)) print }")
    if [ -n "$bad" ]; then
      echo "better-sqlite3 needs a glibc newer than 2.31: $bad" >&2
      exit 1
    fi
    npm run build
    mkdir -p /out/perseus-sentinel/app/.next /out/perseus-sentinel/bin
    cp -a .next/standalone/. /out/perseus-sentinel/app/
    cp -a .next/static /out/perseus-sentinel/app/.next/static
    rm -rf /out/perseus-sentinel/app/public
    cp -a public /out/perseus-sentinel/app/public
    sqlite_dir=/out/perseus-sentinel/app/node_modules/better-sqlite3
    mkdir -p "$sqlite_dir/build/Release" "$sqlite_dir/prebuilds"
    cp "$addon" "$sqlite_dir/build/Release/better_sqlite3.node"
    cp "$addon" "$sqlite_dir/prebuilds/linux-x64.node"
    rm -f "$sqlite_dir"/prebuilds/win32-*.node "$sqlite_dir"/prebuilds/darwin-*.node "$sqlite_dir"/prebuilds/linuxmusl-*.node
    curl -fsSL "https://nodejs.org/dist/${NODE_VERSION}/node-${NODE_VERSION}-linux-x64.tar.xz" -o /tmp/node.tar.xz
    tar -xJf /tmp/node.tar.xz -C /tmp
    cp "/tmp/node-${NODE_VERSION}-linux-x64/bin/node" /out/perseus-sentinel/bin/node
    chmod 755 /out/perseus-sentinel/bin/node
    cd /out/perseus-sentinel/app
    /out/perseus-sentinel/bin/node -e "const D=require(\"better-sqlite3\"); console.log(\"bundle-sqlite\", new D(\":memory:\").prepare(\"select 1 as ok\").get())"
    chown -R 1000:1000 /out/perseus-sentinel
  '

cat > "$STAGE/perseus-sentinel/start.sh" << 'EOF'
#!/bin/sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname "$0")" && pwd)
cd "$ROOT/app"
export NODE_ENV="${NODE_ENV:-production}"
export HOSTNAME="${HOSTNAME:-127.0.0.1}"
export PORT="${PORT:-3000}"
export SENTINEL_DATA_DIR="${SENTINEL_DATA_DIR:-$ROOT/data}"
mkdir -p "$SENTINEL_DATA_DIR"
exec "$ROOT/bin/node" --max-old-space-size="${NODE_HEAP_MB:-384}" server.js
EOF
chmod 755 "$STAGE/perseus-sentinel/start.sh"
cp "$ROOT/deploy/DEPLOY.md" "$STAGE/perseus-sentinel/DEPLOY.md"

mkdir -p "$(dirname "$OUT")"
tar -czf "$OUT" -C "$STAGE" perseus-sentinel
echo "Wrote $OUT"
ls -lh "$OUT"
