---
name: performance
description: Investiga renderizações, listas e gráficos, volume de requisições e tamanho de bundle no frontend React/Vite.
---

# performance

- Escolha um fluxo reproduzível e observe renderizações, chamadas de rede ou assets antes de otimizar. Use um cenário com volume representativo de transações ou itens quando o custo escala com a lista.
- Procure cálculos caros por item, chaves instáveis e requisições repetidas por filtro, montagem ou invalidação. Reuse cache quando os dados e argumentos forem os mesmos. Para mudanças de cache, consulte `redux-rtk-query`.
- Adicione memoização quando ela reduzir trabalho identificado e as dependências puderem permanecer corretas. Use divisão de código quando um asset relevante puder carregar no momento de uso e o fluxo suportar o estado de carregamento.
- Compare o mesmo cenário após a mudança. Confira resultado, foco e carregamento, principalmente em listas maiores, gráficos e telas com filtros combinados.
