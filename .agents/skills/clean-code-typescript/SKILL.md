---
name: clean-code-typescript
description: Escreve e revisa TypeScript e JSX legíveis no frontend, com tipos de fronteira, nomes de domínio e fluxo previsível de estados.
---

# clean-code-typescript

- Leia um fluxo vizinho e preserve as convenções de componentes, hooks, tipos e imports da área. Use nomes que indiquem o que o valor representa, especialmente nos dados de tela, formulário e API.
- Mantenha o cálculo derivado perto da fonte. Use o tipo ou schema existente quando representa o mesmo contrato. Modele estados que mudam o comportamento, como carregando, falha, vazio e pronto, de modo que o JSX deixe visível o que será mostrado.
- Diferencie o tipo usado por uma entrada de formulário do payload e do modelo renderizado quando seus formatos diferem. Converta uma vez na fronteira que possui contexto. Evite coerções que escondem valores que o código ainda precisa tratar.
- Extraia passos quando o nome revelar uma regra, reduzir repetição de uma mesma decisão ou facilitar um teste. Mantenha o diff focado e reverta mudanças de estilo acidentais com cuidado para preservar o trabalho já presente.
