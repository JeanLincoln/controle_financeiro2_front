---
name: react-best-practices
description: Implementa e revisa telas, componentes, hooks e rotas React, cobrindo efeitos, estado, listas e transições assíncronas.
---

# react-best-practices

- Identifique a fonte de verdade antes de introduzir estado. Calcule dados derivados na renderização e use efeitos quando precisar sincronizar com algo externo ao React. Para ações iniciadas pelo usuário, mantenha o envio e o feedback ligados ao evento que inicia a operação.
- Observe regras de hooks, dependências e limpeza de assinaturas. Use chaves estáveis para listas que ordenam, recebem inserções ou mantêm estado por item.
- Valide abertura, fechamento e reabertura de diálogos, mudança de rota e troca do item selecionado enquanto há uma operação em andamento. Trate resultado atrasado conforme o usuário e a tela atuais.
- Preserve carregamento, erro, vazio, foco e feedback de ação conforme o fluxo. Extraia UI reutilizável quando o componente tiver responsabilidade e consumidores claros.
