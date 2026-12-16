---
name: deployment-infrastructure
description: Altera CI, build Vite e publicação do frontend em S3 e CloudFront, com atenção a assets, cache e rotas da SPA.
---

# deployment-infrastructure

- Leia `vite.config.ts`, `.github/workflows/ci.yml` e `scripts/deploy-aws.sh`. Confirme o diretório de saída, a configuração pública do ambiente, o destino e as condições que liberam a publicação.
- Confira a política de cache do HTML e dos assets gerados. Ao mudar a publicação, avalie páginas abertas que ainda referenciam um bundle anterior, navegação direta em rotas da SPA e conclusão da invalidação.
- Revise bucket, escopo do destino, permissões e efeito de `aws s3 sync --delete` sempre que a mudança tocar a sincronização. Garanta que uma falha de publicação interrompa o fluxo e mantenha visível o código de saída.
- Valide com `pnpm build` e `bash -n scripts/deploy-aws.sh` conforme a área. Use uma execução AWS somente no ambiente autorizado, com destino conferido antes da ação.
