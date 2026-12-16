---
name: frontend-code-conventions
description: Revisa a aderência do código e da organização do frontend às convenções deste repositório. Use para avaliar estrutura de pastas, nomenclatura, imports, reutilização e responsabilidades entre rotas, telas, componentes, formulários, hooks e acesso à API.
---

# Padrões de código e organização do frontend

1. Delimite os arquivos e fluxos da revisão. Se houver uma mudança em análise, use a base e o diff para identificar o que ela introduz. Em uma revisão independente, defina o alcance pelo pedido e preserve o estado do checkout.
2. Leia os `AGENTS.md` aplicáveis e consulte as [convenções de revisão do repositório](../../../.github/copilot-instructions.md). Confira [ESLint](../../../eslint.config.mjs), [Prettier](../../../.prettierrc.json) e [TypeScript](../../../tsconfig.app.json) nos pontos que essas ferramentas cobrem. Compare com uma implementação análoga próxima, incluindo seus consumidores e a versão da base quando disponível. Registre a origem de cada critério e eventuais divergências entre as instruções, a configuração efetiva e as práticas observadas.
3. Siga o ponto de entrada até o efeito visível. Aplique os critérios pertinentes abaixo. Use `architecture-solid` para limites de responsabilidade e `clean-code-typescript` para legibilidade e tipos, de acordo com a seleção de skills do `AGENTS.md`.

| Área | O que verificar |
| --- | --- |
| Arquivos e pastas | Localização por responsabilidade, PascalCase nas pastas de telas e componentes e sufixos coerentes com o papel, como `.screen.tsx`, `.component.tsx`, `.hook.ts`, `.schema.ts` e `.request.ts`. Confira as variações da área e a necessidade de cada separação. |
| TypeScript, JSX e imports | Nomes de domínio, tipos explícitos nas fronteiras, props, exports nomeados, imports diretos e uso do alias `@/` conforme a configuração. Revise condicionais aninhadas, constantes sem significado nomeado e lógica de domínio difícil de localizar. |
| Rotas, telas e componentes | Rotas registram pontos de entrada, telas compõem a interface e coordenam o fluxo, e componentes específicos ficam próximos da tela. Confirme os consumidores antes de mover código para uma área compartilhada. |
| Formulários e hooks | Confira o vínculo entre o formulário, o schema e o hook quando o fluxo os usa. Verifique a propriedade do estado, o local da normalização e a reutilização de regras e componentes com o mesmo contrato. |
| Store e API | Siga o código em `src/store/services` e `src/store/requests`. Verifique onde vivem endpoints, tipos de transporte e o tratamento de operações. Investigue imports circulares, acesso à API espalhado pela UI e fontes de estado duplicadas. |
| UI compartilhada | Confira componentes existentes, classes do tema, `cn()` e padrões locais de feedback ao usuário conforme a interface afetada. |

Para cada achado, cite arquivo e linha, a regra documentada ou o exemplo comparável, o impacto para o fluxo ou para a manutenção e o menor ajuste adequado. Diferencie regra explícita, falha detectada por ferramenta e convenção inferida. Trate variações legadas e configurações de ferramentas no escopo em que foram observadas. Se faltar evidência para caracterizar um desvio, registre a dúvida.

Na revisão independente, entregue os achados e as áreas cobertas na resposta. Na `feature-audit`, use as mesmas evidências em P02 para estrutura e dependências, P03 para legibilidade e convenções de código e P20 para impacto na manutenção. Relacione pilares secundários no mesmo achado quando compartilharem a causa.
