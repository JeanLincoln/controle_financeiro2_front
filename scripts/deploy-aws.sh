#!/usr/bin/env bash

set -euo pipefail

if [ -f ".env.deploy" ]; then
  set -a
  source .env.deploy
  set +a
fi

: "${AWS_FRONTEND_BUCKET:?AWS_FRONTEND_BUCKET não definida}"
: "${AWS_CLOUDFRONT_DISTRIBUTION_ID:?AWS_CLOUDFRONT_DISTRIBUTION_ID não definida}"

case "${1-}" in
  "")
    echo "Executando lint..."
    pnpm lint
    echo "Gerando build..."
    pnpm build
    ;;
  --from-build)
    ;;
  *)
    printf 'Uso: %s [--from-build]\n' "$0" >&2
    exit 2
    ;;
esac

if [[ ! -f dist/index.html || ! -s dist/index.html ]]; then
  echo "O build precisa conter um arquivo dist/index.html válido." >&2
  exit 1
fi

echo "Sincronizando com S3..."
aws s3 sync dist "s3://${AWS_FRONTEND_BUCKET}" --delete

echo "Invalidando cache do CloudFront..."
INVALIDATION_ID=$(
  aws cloudfront create-invalidation \
    --distribution-id "${AWS_CLOUDFRONT_DISTRIBUTION_ID}" \
    --paths "/*" \
    --query 'Invalidation.Id' \
    --output text
)

echo "Invalidation criada: ${INVALIDATION_ID}"

aws cloudfront wait invalidation-completed \
  --distribution-id "${AWS_CLOUDFRONT_DISTRIBUTION_ID}" \
  --id "${INVALIDATION_ID}"

echo "Deploy concluído."
