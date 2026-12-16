---
name: refactoring-and-review
description: Revisa o diff do frontend e simplifica componentes, hooks e requisições sem perder comportamento de tela ou compatibilidade com a API.
---

# refactoring-and-review

- Siga o fluxo que o usuário percorre, da rota ou ação até a resposta renderizada. Compare o contrato, os estados intermediários e o comportamento ao fechar ou reabrir a tela.
- Priorize payload errado, estado obsoleto após mutação, envio repetido, redirecionamento indevido e perda de foco ou de uso por teclado. Confira filtros, paginação e versão da API quando o trecho depende deles.
- Reduza fontes duplicadas de estado e wrappers sem responsabilidade clara. Reuse código com a mesma regra e confira os chamadores antes de unificar componentes ou hooks que parecem semelhantes.
- Em revisão solicitada, cite arquivo, linha, cenário e impacto. Em implementação, confira o diff e relate os testes que verificaram os caminhos afetados.
