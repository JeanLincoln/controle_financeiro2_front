---
name: architecture-solid
description: Define onde colocar UI, composição de tela, hooks, estado e acesso a API no frontend React/Vite existente.
---

# architecture-solid

- Trace o fluxo em `src/routes`, `src/screens`, `src/components` e `src/store` para encontrar a responsabilidade já existente. Preserve as convenções da funcionalidade em que está trabalhando.
- Deixe composição e coordenação específicas perto da tela. Mantenha componentes reutilizados com uma API que represente o que os chamadores precisam. Use hooks para comportamento que justifique separar estado ou efeitos da apresentação.
- Coloque estado de interface perto de quem o usa. Use o padrão existente de URL quando o filtro precisa sobreviver à navegação, e deixe os dados de servidor sob RTK Query. Reserve estado global para consumidores que realmente precisam compartilhar a mesma fonte.
- Mantenha transporte e tipos de endpoints na camada de serviços e requisições. Evite mover código entre pastas só para encaixar um modelo arquitetural novo.
