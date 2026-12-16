---
name: forms-zod
description: Cria e revisa formulários com React Hook Form e Zod, incluindo normalização, valores padrão, erros e envio de payload.
---

# forms-zod

- Abra o `.schema.ts`, o componente `.form.tsx` e o hook de formulário da funcionalidade. Trace do controle ao payload e examine a regra do backend quando o contrato mudar.
- Use valores padrão e `reset` de forma previsível em criação, edição, troca de registro e reabertura. Quando existirem campos condicionais, decida explicitamente se seu valor deve ser preservado ou omitido no envio.
- Preserve a diferença entre vazio, zero, `null` e campo ausente. Valores monetários em pt-BR e datas civis precisam ser convertidos no limite certo para preservar valor e dia. Reuse utilitários e testes da funcionalidade.
- Mostre erros no campo correspondente quando houver esse vínculo. Mantenha erro global e estado pendente utilizáveis e trate duplo envio ou confirmação adicional conforme o contrato real.
