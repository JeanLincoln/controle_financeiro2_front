---
name: testing
description: Planeja e verifica regressões de interface, formulários, hooks, integração e utilitários do frontend com a estrutura atual do projeto.
---

# testing

- Use Vitest como runner dos testes do frontend. Rode `pnpm test` para executar a suíte ou `pnpm test tests/installments.test.ts` para executar apenas os testes de parcelamento. Confira `package.json`, `tests/` e o workflow de CI para seguir a configuração do projeto. Use `pnpm lint` e `pnpm build` para validar código e compilação.
- Use React Testing Library (`@testing-library/react`) para renderizar componentes e verificar o comportamento observável. Prefira consultas por papel e nome acessível ou por rótulo, e use `@testing-library/user-event` para simular interações. Configure `jsdom` nos arquivos que precisam de DOM, como em `tests/CurrencyInput.test.tsx`. Teste funções puras diretamente com Vitest no ambiente padrão.
- Para mudanças de interface, verifique o fluxo de navegador observável. Cubra os estados que a mudança toca, como vazio, carregando, falha, sucesso, fechamento e nova tentativa. Em formulários, confira o payload e a recuperação depois de erro, além do retorno em tela.
- Use dados sintéticos e respostas controladas. Para bugs de datas ou valores, escreva o caso com entrada precisa e resultado esperado. Para cache, valide que a tela certa é atualizada após a mutação.
- Registre os testes executados, o caminho manual realmente verificado e as limitações, incluindo API, sessão ou ambiente de navegador indisponível.
