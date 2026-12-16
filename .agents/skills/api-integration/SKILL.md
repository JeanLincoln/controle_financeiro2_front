---
name: api-integration
description: Integra contratos da API com telas, serviços e hooks do frontend, cobrindo payloads, respostas, erros e compatibilidade entre deploys.
---

# api-integration

- Confira o endpoint efetivo no backend, em DTOs, OpenAPI ou testes. Compare método, caminho, query, body, forma da resposta e erros com `src/store/services` e `src/store/requests`. Registre incertezas quando a implementação não puder ser consultada.
- Preserve unidade monetária, formato de data, ordenação, paginação e diferença entre `null` e omissão. Converta entre modelos de tela e transporte em um ponto que conheça o contrato.
- Use o tratamento existente de falhas em hooks e componentes. Quando há confirmação, conflito ou repetição, preserve a intenção e a identidade da operação entre tentativas na forma prevista pela API.
- Se frontend e API saem separadamente, verifique as combinações temporárias durante a publicação quando o contrato muda. Valide com respostas representativas de sucesso, erro e registro legado.
