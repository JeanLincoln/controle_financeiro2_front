---
name: redux-rtk-query
description: Altera serviços, hooks de requisição, serialização, tags, paginação e cache RTK Query do frontend.
---

# redux-rtk-query

- Abra o serviço, `src/store/config/base-query.ts`, o serializador de parâmetros e os hooks em `src/store/requests` relevantes. Verifique quais reducers, middlewares e tags atendem o endpoint em questão.
- Mantenha parâmetros que alteram o resultado na chave efetiva do cache. Em paginação ou busca infinita, confira troca de filtros, identidade dos itens, ordem e condição de próxima página.
- Faça o menor ajuste de invalidação que atualize as telas afetadas. Se houver mais de um serviço RTK Query, confira quais caches precisam de ação em cada serviço. Para exclusão ou edição de grupo, confira lista, detalhe e agregações relacionadas.
- Siga o fluxo existente do hook para tratar sucesso e erro. Em atualizações otimistas, preserve recuperação em falha e consistência com requisições sobrepostas. Em troca de sessão, confira quais serviços e dados precisam ser limpos.
