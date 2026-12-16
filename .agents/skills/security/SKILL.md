---
name: security
description: Revisa sessão, cookies, rotas protegidas, XSS, armazenamento local, variáveis Vite e exposição de dados no frontend.
---

# security

- Trace a sessão pelo `base-query`, store, fluxo de logout e rotas protegidas. Preserve a política de cookies e a integração com CORS da API. Confira separadamente o significado contratual de 401 e 403 quando mexer em redirecionamento ou expiração.
- Verifique o que Redux Persist grava e o que permanece nos caches na saída ou troca de usuário. Preserve dados de interface que sejam independentes da sessão conforme o comportamento definido e limpe os dados da sessão encerrada.
- Renderize informações externas como texto. Se houver uma necessidade real de HTML confiável, use o mecanismo de sanitização adotado e restrinja o conteúdo ao necessário.
- Trate `VITE_*` como valores públicos do bundle. Evite incluir credenciais, cookies, dados financeiros ou dados pessoais em logs, variáveis públicas, fixtures e assets distribuídos.
