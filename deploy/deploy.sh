#!/usr/bin/env bash
set -euo pipefail

AMBIENTE="${1:-}"
VERSION="${2:-}"

if [ -z "$AMBIENTE" ] || [ -z "$VERSION" ]; then
  echo "Uso: $0 <ambiente> <version_commit>"
  exit 1
fi

DEPLOY_USER="${DEPLOY_USER:-ubuntu}"
APP_HOSTS="${APP_HOSTS:-}"

if [ -z "$APP_HOSTS" ]; then
  echo "Error: variable APP_HOSTS no definida."
  exit 1
fi

echo "=== Desplegando Frontend en ambiente=$AMBIENTE version=$VERSION ==="
echo "$VERSION" > dist/version.txt

for HOST in $APP_HOSTS; do
  echo "-> Publicando estaticos en nodo $HOST..."
  rsync -az --delete --chmod=D755,F644 \
    -e "ssh -o StrictHostKeyChecking=yes" \
    dist/ "$DEPLOY_USER@$HOST:/var/www/pnksecurity-frontend/"

  curl --fail -sS "http://$HOST/" > /dev/null
  test "$(curl -fsS "http://$HOST/version.txt")" = "$VERSION"
  echo "-> Nodo $HOST verificado OK."
done

echo "=== Despliegue Frontend completado ==="