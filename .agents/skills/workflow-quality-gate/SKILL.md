---
name: workflow-quality-gate
description: Inicia tarefas no frontend Controle Financeiro 2 e orienta a seleção das skills, a inspeção do fluxo de tela e as verificações antes da entrega.
---

# workflow-quality-gate

1. Leia o `AGENTS.md` da raiz e as instruções do diretório afetado. Use a tabela da raiz para abrir os `SKILL.md` pertinentes antes de executar a tarefa. Se o pedido envolver interface e API, siga as duas fronteiras.
2. Leia o estado do Git e o diff da área afetada. Preserve as mudanças já presentes. Trace a rota, a tela, o formulário ou hook, a camada de requisição e o retorno visível que forem relevantes.
3. Identifique o resultado esperado do usuário e o menor recorte que o entrega. Preserve o comportamento de estados intermediários, navegação e contratos em uso.
4. Execute `pnpm lint`, `pnpm build` e as verificações específicas do comportamento que mudou, conforme a tarefa. Consulte o `package.json`, a pasta `tests/` e o workflow antes de escolher o comando de teste.
5. Antes de entregar uma alteração, abra `refactoring-and-review`, revise o diff e informe as verificações executadas e as limitações de validação. Para um pedido só de leitura, entregue a análise com o alcance das verificações que fez.
