# Auditoria técnica de parcelamento de transações — CF2-030

11 de dezembro de 2026

## 1. Resumo executivo

**Parecer: REPROVADO para merge e publicação.** O parcelamento registra cada parcela como um lançamento, com prévia de valores, detalhe paginado e edição ou exclusão por escopo. A auditoria examinou a árvore local do frontend e os contratos e módulos afetados da API. Três achados impedem a aprovação. Versões desencontradas podem bloquear criações avulsas e o gráfico ou registrar uma compra parcelada como avulsa. A prévia de operações coletivas pode divergir dos lançamentos efetivamente alterados. A saída mantém em memória dados financeiros do parcelamento e essa informação pode ficar disponível a uma sessão posterior no mesmo aplicativo.

O cálculo de centavos, a ancoragem da data original e a montagem do frontend passaram nas verificações executadas. A prévia mostrou R$ 33,34, R$ 33,33 e R$ 33,33 para R$ 100 em três parcelas no navegador. Os resultados foram produzidos com dados sintéticos. As condições para aprovação estão nas seções 13 e 16.

| Achados por severidade | P0 | P1 | P2 | P3 | INFO |
|---|---|---|---|---|---|
| Confirmados e observações fundamentadas | 0 | 3 | 7 | 2 | 0 |
| Hipóteses em investigação | 0 | 0 | 0 | 0 | 0 |

## 2. Metodologia e referências

| Repositório | Branch e revisão da feature | Base, merge base e critério de escolha | Commits e estado local incluídos | Restrições ou exclusões |
|---|---|---|---|---|
| Frontend | `feature/CF2-030-adicionando-parcelamento` em `5eb287ebc7bf5a3a86925392a2aed3e33d8a4198` | `origin/dev` local em `d477bc3`. Merge base igual a HEAD, que é também a ponta do branch de dependências do qual o branch da feature partiu. | Zero commits da feature acima da base e zero staged. 19 arquivos unstaged pertinentes e 10 untracked pertinentes. Módulos preexistentes lidos conforme seus consumidores. | 1 alteração de fim de arquivo em `package.json`, 32 arquivos em `.agents/` e 3 `AGENTS.md` untracked foram excluídos do inventário da feature. As instruções aplicáveis foram usadas. |
| API | `feature/CF2-030-adicionando-parcelamento` em `acc8ab9`, com árvore e índice limpos | `origin/main` local em `62518851ef1af773fe67c998719422e6223af345`, também pai direto e merge base de HEAD. A referência para versões mistas é o pai do commit observado. | 1 commit inspecionado nos caminhos consumidos por transações, sessão, dashboard e rollout. Usado como dependência e fonte de contrato. | O commit da API também contém material e refatorações fora do fluxo consumido pelo frontend. Esses caminhos estão fora do pedido sobre a árvore local do frontend. Nenhuma versão realmente implantada foi presumida. |

Usei `status`, `diff --cached`, `diff`, `ls-files --others --exclude-standard`, `log`, `show` e `merge-base`. Escopo ancorado em `docs/parcelamento.md` dos dois repositórios e nos DTOs da API. O hash SHA-256 da saída de `git diff --no-ext-diff HEAD` antes do relatório foi `eda0b94985afbe8cba77ac8d86d7fa301c983992c9e86fd8d7a599065396149b`. O hash da saída de `git status --porcelain=v1 -z -uall` antes do relatório foi `5886c991c301280fbda42e0cbc08bf4af389e5328b9a1b48b9dfb542cb8cf66e`. A seção 9 registra a conferência de preservação.

No frontend, consultei `AGENTS.md`, `src/store/AGENTS.md`, `scripts/AGENTS.md`, `.github/copilot-instructions.md`, `eslint.config.mjs`, `.prettierrc.json`, `tsconfig.app.json` e as skills da tabela pertinente, em `.agents/skills/<nome>/SKILL.md`. Usei `feature-audit` e seus guias para escopo e julgamento, `frontend-code-conventions`, `architecture-solid`, `clean-code-typescript`, `react-best-practices` e `refactoring-and-review` para desenho, `forms-zod`, `redux-rtk-query` e `api-integration` para contratos, `accessibility` e `security` para UI e sessão, `testing`, `performance` e `deployment-infrastructure` para verificações. Para a API, os revisores consultaram `AGENTS.md`, `typeorm/AGENTS.md`, `ops/deploy/AGENTS.md` e as skills locais de workflow, NestJS, integridade financeira, TypeORM/PostgreSQL, segurança, testes e implantação nos respectivos recortes.

O lockfile e a instalação do frontend indicaram React 19.1.1, Redux Toolkit 2.8.2, React Hook Form 7.62.0, Zod 4.6.7, Vite 7.3.8 e React Router 7.18.7. Rodei as verificações com Node 26.13.1 e pnpm 10.34.9. Conferi o comportamento de dados em cache, estado por posição e valores de formulário na documentação oficial e, para os pontos críticos, na versão instalada. Para a rota direta, verifiquei o fallback do servidor local e a superfície de configuração do CloudFront. [RTK Query](https://redux.js.org/toolkit/rtk-query/usage/queries), [estado no React](https://react.dev/learn/preserving-and-resetting-state), [React Hook Form v7](https://react-hook-form.com/docs/useform), [respostas de erro do CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/creating-custom-error-pages.html).

**Contrarrevisão.** O revisor de edição/exclusão procurou fallback nos dois sentidos de versões mistas e confirmou a validação e o descarte de metadados na versão antiga. O revisor de API contestou a divergência da confirmação com snapshots por GET, locks, filtro de proprietário e ausência da parcela-âncora. Reproduziu a divergência com âncora mantida. O revisor de criação percorreu o ciclo de saída, purge, login, roteamento e tratamento de 401/403 e confirmou a retenção do cache em teste de store. Reexaminei as três cadeias e suas condições de alcance. A hipótese de quebra do calendário ao desmarcar uma data foi descartada por falta de alcance demonstrável na integração com o formulário. Um eventual reset de formulário durante confirmação altera o mesmo estado de intenção tratado em AUDIT-006.

## 3. Inventário da implementação

Os 29 caminhos abaixo pertencem ao frontend. **M** indica arquivo rastreado modificado na árvore e **A** arquivo untracked relevante. A classificação por arquivo indica revisão estática integral do recorte e presença de problema localizado ou contribuição a um achado. As limitações de execução estão nas seções 9, 14 e 15. Sem renomes ou remoções no escopo.

| Arquivo (repositório e caminho) | Tipo de alteração e motivo | Responsabilidade | Dependências, consumidores e fluxos | Impacto | Status da revisão |
|---|---|---|---|---|---|
| Front `README.md` | M, referência à feature | Entrada para documentação | Guia de parcelamento | Descoberta | Analisado |
| Front `docs/parcelamento.md` | A, regra e operação | Fluxos, comandos e rollout | Formulário, grupo, dashboard, manutenção | Aceite e instrução de deploy | Analisado com problemas |
| Front `src/components/DatesPicker/DateOfBirthPicker/DateOfBirthPicker.component.tsx` | M, janela de navegação e botão | Componente compartilhado de calendário | Form de transação, cadastro, perfil, filtros | Data, foco e semântica | Analisado com problemas |
| Front `src/components/Form/Transaction/Transaction.form.tsx` | M, modo parcelado e coletivo | Composição do formulário e diálogos | RHF, calendários, relações e requests | Criação/edição, valor e data | Analisado com problemas |
| Front `src/components/Form/Transaction/TransactionForm.schema.ts` | M, contratos de formulário | Validação, defaults e data civil do grupo | Hook de form, relações e utilitários | Entrada, dinheiro, referências | Analisado com problemas |
| Front `src/components/Form/Transaction/hooks/useTransactionForm.hook.ts` | M, fronteira de escrita | Serialização, envio e confirmação | Schema, requests, RTK Query e modais | Datas e intenção de edição | Analisado com problemas |
| Front `src/components/Form/Transaction/components/DuplicateTransactionConfirmation/DuplicateTransactionConfirmation.component.tsx` | A, conflito de duplicidade | Confirma ou cancela reenvio | Formulário, AlertDialog e hook de criação | Recuperação após 409 | Analisado com problemas de convenção |
| Front `src/components/Form/Transaction/components/InstallmentEditConfirmation/InstallmentEditConfirmation.component.tsx` | A, prévia de edição | Exibe quantidade, valor e alteração de data | Seleção do grupo e estado do formulário | Coerência da confirmação | Analisado com problemas |
| Front `src/components/Form/Transaction/components/InstallmentFields/InstallmentFields.component.tsx` | A, entrada e prévia | Quantidade, dias e valores calculados | Contexto RHF e utilitário | Prévia de criação | Analisado |
| Front `src/components/Form/Transaction/components/InstallmentScope/InstallmentScope.component.tsx` | A, seletor de escopo | Opções SINGLE, THIS_AND_FOLLOWING e ALL | Formulário e exclusão | Compartilhamento e semântica | Analisado com problemas de convenção |
| Front `src/entities/transaction.entity.ts` | M, metadados de grupo e enum | Tipos de transação e parcelamento | Cards, detalhe, formulário, serviços | Compatibilidade de tipos legados | Analisado |
| Front `src/routes/routes.tsx` | M, caminho para grupo | Registro da rota de detalhe | BrowserRouter, card e formulário | Navegação direta/recarga | Analisado |
| Front `src/screens/Home/components/BalanceChart/BalanceChart.component.tsx` | M, datas civis e rótulos UTC | Exibe série, intervalo, controles | Picker, URL, hook, Recharts | Preservação de filtros | Analisado com problemas |
| Front `src/screens/Home/components/BalanceChart/utils/handleInitialDate.utils.ts` | M, mudança do cálculo inicial | Limites de mês e teste injetável | Hook do gráfico e testes | Janela padrão e virada do mês | Analisado |
| Front `src/screens/Transaction/components/TransactionDeleteDialog/TransactionDeleteDialog.component.tsx` | M, exclusão coletiva | Busca detalhe, confirma e dispara exclusão | Lista, query de grupo, estado de escopo | Alteração financeira destrutiva | Analisado com problemas |
| Front `src/screens/Transaction/components/TransactionsListSection/TransactionCard.component.tsx` | M, vínculo e renderização do grupo | Identifica parcela e oferece ações | Lista, links, AlertDialog, formato de datas/dinheiro | Descrição legada, total e navegação | Analisado |
| Front `src/screens/TransactionForm/TransactionForm.screen.tsx` | M, resiliência da rota de edição | Mapeia ID, erro, retry e estado do form | Router, detalhe RTK, formulário | Troca de registro e erro de busca | Analisado |
| Front `src/screens/InstallmentGroup/InstallmentGroup.screen.tsx` | A, consulta do grupo | Totais, tabela, navegação e paginação | Router, cache, formato, links de edição | Página obsoleta e dados em sessão | Analisado com problemas |
| Front `src/store/requests/dashboard/useGetTransactionGraphData.request.ts` | M, parsing da URL | Traduz intervalo em parâmetros e valores do form | URL, Zod e DashboardService | Ignora o formato de links legados | Analisado com problemas |
| Front `src/store/requests/transaction/useDeleteTransaction.request.ts` | M, escopo e resultado booleano | Dispara mutação e invalida saldo | Diálogo, serviço e DashboardService | Exclusão por escopo e feedback | Analisado |
| Front `src/store/requests/transaction/useFindTransactionById.request.ts` | M, resultado por argumento | Estado atual, carregamento, retry | Tela de criação/edição e query por ID | Evita dado da consulta anterior | Analisado |
| Front `src/store/requests/transaction/useTransactionCreate.request.ts` | M, UUID, repetição e 409 | Coordena POST, modal, feedback e cache | Form, serviço, RTK, dashboard | Versões mistas e identidade da criação | Analisado com problemas |
| Front `src/store/requests/transaction/useTransactionUpdate.request.ts` | M, parâmetros de escrita e resultado | Envia PUT, feedback, invalida saldo | Hook de formulário, RTK e dashboard | Saída e manutenção do diálogo em erro | Analisado |
| Front `src/store/requests/transaction/useFindInstallmentGroup.request.ts` | A, consulta paginada | Liga grupo/página/limite a RTK | Tela de detalhe e serviço | Paginação e chave de cache | Analisado com problemas |
| Front `src/store/requests/transaction/useInstallmentSelection.request.ts` | A, seleção para prévia | Agrega até três páginas e filtra escopo | Edição, exclusão, utilitário e RTK | Confirmação e concorrência | Analisado com problemas |
| Front `src/store/services/transaction/transaction.service.ts` | M, contrato RTK | Endpoints, tags, serialização delegada | Requests, store, base-query e API | Período de cache, idempotência e previews | Analisado com problemas |
| Front `src/store/services/transaction/transactionService.types.ts` | M, formatos de entrada/saída | Tipo de payload, retorno e página de grupo | Requests, entidade e formulários | Contratos de lançamento e lote | Analisado |
| Front `src/utils/installments.utils.ts` | A, regras reutilizadas | Centavos, dias civis, seleção e formatação | Form, cards, detalhe, dashboard e suíte | Consistência de prévia e API | Analisado |
| Front `tests/installments.test.mjs` | A, testes locais | Ensaia funções puras e faixa padrão | Utilitários de calendário e parcela | Regressão de regras críticas, CI ausente | Analisado com problemas |

**Módulos adicionais do frontend.** No fluxo da lista, examinei `src/screens/Transaction/Transaction.screen.tsx`, `hooks/useTransactionScreen.hook.ts`, `components/TransactionsListSection/TransactionsListSection.component.tsx`, `components/FiltersSection/FiltersSection.component.tsx`, `components/FiltersSection/Transaction.schema.ts` e `src/store/requests/transaction/useFindAllTransactions.request.ts`. Nas entradas e relações, examinei `src/screens/Register/components/RegisterForm/RegisterForm.component.tsx`, `src/screens/Profile/components/ProfileForm/ProfileForm.component.tsx`, `src/components/Form/Form.component.tsx`, `src/components/Input/CurrencyInput.component.tsx`, `src/components/AlertDialog/AlertDialog.component.tsx`, `src/components/DatesPicker/RangeDatePicker/RangeDatePicker.component.tsx` e os quatro hooks locais sob `src/components/Form/Transaction/components/RelationSelection/hooks/` (`useRelationSelection`, `useOriginRelationSelection`, `useCategoryRelationSelection`, `useSubCategoryRelationSelection`). Para datas existentes comparei `src/utils/handleUTCTime.ts`. No dashboard, rastreei `src/screens/Home/Home.screen.tsx`, `components/BalanceChart/BalanceChart.schema.ts`, `src/hooks/useAppSearchParams.hook.ts`, `src/store/services/dashboard/dashboard.service.ts` e `dashboardService.types.ts`. Sessão, cache e navegação envolveram `src/main.tsx`, `src/routes/index.tsx`, `src/components/Layouts/DefaultLayout/DefaultLayout.component.tsx`, `src/screens/Login/components/LoginForm/LoginForm.component.tsx`, `src/hooks/useLogout.hook.ts`, `src/store/index.ts`, `src/store/config/reducers.ts`, `middleware.ts`, `resetApiCaches.ts`, `base-query.ts`, `paramSerializer.ts` e `src/store/slices/auth/auth.slice.ts`. Para CI e build, li `.github/workflows/ci.yml`, `scripts/deploy-aws.sh`, `vite.config.ts`, `package.json` e `pnpm-lock.yaml`.

**Dependências da API.** Conferi diretamente os grupos de arquivos a seguir, inclusive seus lados em `6251885` quando o contrato mudou. Transações: `src/infra/controllers/transaction/transaction.controller.ts` e DTOs `create.dto.ts`, `update.dto.ts`, `delete.dto.ts`, `find-all.dto.ts` e `transaction.dto.ts`, os cinco casos de uso `create`, `update`, `delete`, `find-all` e `find-by-id` em `src/use-cases/transaction/`, `src/infra/repositories/transaction/transaction.repository.ts`, `src/domain/entities/{transaction,transaction-installment-group}.entity.ts` e `src/utils/transaction/{installment-schedule,installment-update}.ts`. Paginação e dashboard: `src/use-cases/common/pagination/pagination.use-case.ts`, `src/infra/controllers/dashboard/dashboard.controller.ts`, `src/infra/controllers/dashboard/dto/transaction-graph.dto.ts` e `src/use-cases/dashboard/transaction-graph/transaction-graph.use-case.ts`. CI, armazenamento e validação: `src/infra/config/{main,http-validation}.ts`, `docs/parcelamento.md`, `.github/workflows/ci.yml`, `ops/deploy/{deploy.sh,README.md}`, `typeorm/data-source.ts`, as duas migrations `1789683249745-create-transaction-installments.ts` e `1796947200000-use-timestamptz-for-transaction-audit.ts` e `src/infra/controllers/health/health.controller.ts`. A seção 9 identifica as suítes desses módulos.

## 4. Arquitetura e fluxos

| Fluxo | Caminho da entrada ao resultado | Resultado e pontos de falha |
|---|---|---|
| F1 · Criar avulsa | Rota, schema e defaults em RHF, normalização, POST, recibo, invalidação e lista | API compatível aceita UUID e mantém 201 sem corpo. Horário invisível no default interfere na dupla detecção entre novas tentativas. |
| F2 · Criar grupo | Alternar modo, informar quantidade/total/data, prévia, POST atômico, links e dashboard | Centavos inteiros e limite de 120. Clientes e APIs desencontrados podem registrar algo diferente do feedback. |
| F3 · Repetir ou confirmar possível duplicidade | Mesmo payload e UUID guardado no form, 409 específico, opção de enviar `confirmDuplicate`, recibo sob lock | Repetição no mesmo formulário tem identidade estável. Após sair ou recarregar, a tentativa em memória termina conforme documentação. Falha genérica mantém o formulário. |
| F4 · Navegar e paginar | Card/rota, GET por grupo/página, `currentData`, totais/tabela, links para edição | Cada resposta é coerente na API. Se o grupo encolher, a tela mantém a página anterior mesmo quando expirada. |
| F5 · Editar | Detalhe por ID, schema, escopo e prévia, PUT com flags, escrita em transação, invalidar lista/detalhe/dashboard | Visualização usa dados do ID atual. Valores e datas são conservados por padrão no servidor, mas a interface depende das flags calculadas pelo form e da versão da prévia. |
| F6 · Excluir | Ação do card, detalhe, escopo e prévia, DELETE, transação e limpeza de grupo vazio, invalidar caches | Loading/erro desativam confirmação. A API seleciona as parcelas existentes na escrita, com risco de divergência da confirmação. |
| F7 · Consultar o dashboard | `graphDate`, valores reativos do calendário, GET com UTC inclusivo, rótulo da série, saldo e rankings | Conversão integrada do novo contrato. O formato anterior da URL é descartado sem mensagem. Mutações invalidam as consultas do dashboard pelo tag `Balance`. |
| F8 · Encerrar ou trocar sessão | Cookie, logout, resets, purge, navegação SPA e nova sessão | Filtro de dono protege novas respostas do servidor. A store preserva em memória o cache financeiro de `TransactionService`. |
| F9 · Publicar e reverter | CI independente, migration, API, novo HTML/bundle e CloudFront | Os dois sentidos de versões mistas acarretam riscos concretos. Compatibilidade de schema e de HTTP precisa ser tratada no rollout. |

## 5. Matriz de requisitos

| Requisito e fonte | Implementação | Testes | Status | Evidência |
|---|---|---|---|---|
| R01 · Alternar modo, pré-visualizar e criar um grupo com um POST. Documentado no front :7–9 e API :7–11,:17. | Schema, `InstallmentFields`, POST e caso de uso | T03, T05, T06 e prévia no navegador em T10 | PARCIALMENTE ATENDIDO | Cálculo e contrato alinhados em versões pareadas. Falso sucesso em versão mista, AUDIT-001. |
| R02 · Dividir em centavos e preservar a âncora mensal. Documentado na API :7–11. | Dois cálculos determinísticos, centavos e limites | T03, T05, T06 | ATENDIDO | R$ 100/3, fevereiro bissexto, retorno a 31, 288 comparações e suíte em três fusos. |
| R03 · Repetir a criação com mesma chave e pedir confirmação para cadastros idênticos recentes. Documentado no front :16 e API :19–23. | `attempt`, `inFlight`, POST e recibos | T05, T06, T09 | PARCIALMENTE ATENDIDO | Reenvio do mesmo pedido tem identidade. Novas aberturas produzem diferentes instantes para o mesmo dia visível, AUDIT-004. |
| R04 · Exibir link, totais original/atual e parcelas paginadas. Documentado no front :10 e API :25–27. | Card, query e detalhe com `currentData` | T05, T10 | PARCIALMENTE ATENDIDO | Transparência dos totais no browser. Página inválida permanece após redução concorrente, AUDIT-008. |
| R05 · Operar pelos três escopos e conferir quantidade e total. Documentado no front :11–14 e API :29–33. | Prévia, flags e escrita sob lock | T03, T05, T11, T12 | PARCIALMENTE ATENDIDO | Alvo por número original. Sessão concorrente pode alterar o que se confirma e alguns valores/datas exibidos não podem ser aplicados, AUDIT-002/006. |
| R06 · Preservar valores, datas e numeração nas alterações previstas. Documentado no front :12–14 e API :13,:31. | Flags no PUT, lógica de mês, histórico de grupo e DELETE sem renumerar | T03, T05, T12 | PARCIALMENTE ATENDIDO | Garantias presentes na API. As flags podem omitir uma intenção explícita da interface, AUDIT-006. |
| R07 · Manter isolamento de dados e propriedade. Documentado na API :25,:33 e na skill local de segurança. | Guard, filtros por usuário e store | T05, T13 | PARCIALMENTE ATENDIDO | Filtros de propriedade no servidor e retenção confirmada no cliente, AUDIT-003. |
| R08 · Atualizar dashboard com datas corretas. Documentado no front :25,:31 e API :35. Preservar URLs existentes é inferência de compatibilidade a partir do fluxo na base. | Tags, parsing, fronteiras do dia e rótulos UTC | T03, T10 | PARCIALMENTE ATENDIDO | Datas novas corretas. Link legado confirmado em período diferente, AUDIT-005. |
| R09 · Migrar e publicar em ordem compatível, com preservação histórica. Documentado no front :33 e API :37–44. | Pipelines, migrations e contrato HTTP | T08, T14, T15 | NÃO ATENDIDO | A orientação de ordem mantém clientes antigos incompatíveis, AUDIT-001. Fuso histórico em aberto, AUDIT-010. |
| R10 · Rótulos operáveis por teclado/tecnologia assistiva e feedback de erro. Critério técnico da skill `accessibility` e das convenções locais. | Radix, FormLabel/Control, textos e modal | T07, T10 | PARCIALMENTE ATENDIDO | Checkbox operado por teclado. O picker mantém o botão sem o rótulo e a descrição de erro associados, AUDIT-007. |

## 6. Avaliação por pilar

| Pilar | Status | P0 | P1 | P2 | P3 | Avaliação técnica |
|---|---|---|---|---|---|---|
| 01 — Requisitos e completude funcional | INSATISFATÓRIO | 0 | 0 | 1 | 0 | Modo parcelado, grupo e escopos presentes. URL histórica altera silenciosamente o período, AUDIT-005. Rollout e confirmação prejudicam os critérios da seção 5. |
| 02 — Arquitetura de software | NECESSITA MELHORIAS | 0 | 0 | 0 | 1 | Rotas em `src/routes`, tela em `screens`, fluxo de escrita em requests/serviços, aderentes a `architecture-solid`. Exclusão depende da implementação interna do formulário, AUDIT-011. A aplicação financeira depende de garantias entre cliente e API, AUDIT-002. |
| 03 — Clean Code e legibilidade | NECESSITA MELHORIAS | 0 | 0 | 0 | 1 | PascalCase, sufixos, imports diretos e exports nomeados predominam. Os ternários e contratos de props destacados divergem da instrução local, AUDIT-012. Lint e Prettier verificados na seção 9. |
| 04 — SOLID | NECESSITA MELHORIAS | 0 | 0 | 0 | 0 | SRP razoável na separação de validação, leitura, mutação e cálculo. A seleção interna do formulário atravessa o limite de responsabilidade, AUDIT-011. Para OCP, trocar a versão do cálculo exige evolução coordenada do contrato. Para ISP, o diálogo de exclusão precisa do seletor, sem precisar do restante do formulário. Para LSP, o cliente presume sucesso de grupo de uma implementação antiga que só cria avulsa. Para DIP, a aplicação de uma prévia depende de uma semântica de confirmação explícita na API. |
| 05 — Simplicidade e pragmatismo | NECESSITA MELHORIAS | 0 | 0 | 0 | 0 | Reuso de RHF, Radix, RTK e uma requisição atômica de criação são proporcionais. A união de três GETs reconstrói informação que poderia vir em uma prévia de operação coesa. AUDIT-002. |
| 06 — Design Patterns | NECESSITA MELHORIAS | 0 | 0 | 0 | 0 | Recibo, idempotência e seleção sob lock têm função demonstrável. A prévia e o comando continuam sem precondição comum. AUDIT-002. |
| 07 — Regras de negócio | INSATISFATÓRIO | 0 | 0 | 2 | 0 | Centavos e âncora conferidos. Data/hora implícita afeta duplicidade. Intenção de sobrescrever campo coincide com valor inicial e se perde nas flags. AUDIT-004/006. |
| 08 — Segurança e privacidade | INSATISFATÓRIO | 0 | 1 | 0 | 0 | AuthGuard e filtros de dono observados. Novos textos renderizados por React e sem HTML injetado no recorte. Cache financeiro retido na SPA e escrito sob persistência padrão. AUDIT-003. |
| 09 — Banco de dados e persistência | NECESSITA MELHORIAS | 0 | 0 | 1 | 0 | Em PostgreSQL descartável, criação duplicada concorrente gravou um único grupo e recibo. As migrations também reproduziram um desvio temporal quando o fuso ficou implícito, AUDIT-010. |
| 10 — Performance | SATISFATÓRIO | 0 | 0 | 0 | 0 | Limite de 120, lista paginada e até três GETs para a prévia. Build Vite mostrou aumento no chunk principal de 413,78 para 428,13 kB, ambos não comprimidos. Latência real e custo em rede móvel ficaram sem medição. |
| 11 — Escalabilidade | SATISFATÓRIO | 0 | 0 | 0 | 0 | Volume unitário limitado, GET de grupo paginado e índice por usuário/data. Concorrência funcional é falha de consistência, AUDIT-002. Taxa global, plano de query e contenção sob carga não medidos. |
| 12 — Confiabilidade e resiliência | INSATISFATÓRIO | 0 | 1 | 0 | 0 | Guard no POST, retry de leitura e atomicidade por operação. Confirmação usa estado independente da escrita, AUDIT-002. |
| 13 — Tratamento de erros | NECESSITA MELHORIAS | 0 | 0 | 0 | 0 | Conflito de duplicidade tem tratamento próprio. Alteração de grupo exige novo erro de versão, e a normalização da URL perde intenção sem feedback. AUDIT-002/005. |
| 14 — Testes e qualidade | NECESSITA MELHORIAS | 0 | 0 | 1 | 0 | Funções puras com casos úteis, suíte backend com DTOs, casos de uso e mocks. CI do frontend ignora testes adicionados e faltam verificações de fluxos financeiros cruzados. AUDIT-009. |
| 15 — Tipagem e contratos | NECESSITA MELHORIAS | 0 | 0 | 0 | 0 | Tipos explícitos de request/modelo e validação Zod/DTO. Retorno parcelado só tem tipo estático no frontend, que descarta a resposta real, AUDIT-001. |
| 16 — APIs e integrações | INSATISFATÓRIO | 0 | 1 | 0 | 0 | Contrato novo alinhado em escrita e consulta na dupla nova. Duplas mistas quebram, inclusive rollback. AUDIT-001. |
| 17 — Front-end e experiência do usuário | NECESSITA MELHORIAS | 0 | 0 | 2 | 0 | Preview centavos, semântica de tabela e loading observados. Rótulo do calendário e página após encolhimento falham. AUDIT-007/008. |
| 18 — Observabilidade | NECESSITA MELHORIAS | 0 | 0 | 0 | 0 | Há feedback visual e logs de execução da API/CI, mas o healthcheck só verifica conectividade com o banco. Sem sinal de compatibilidade cruzada ou medição de ocorrências em publicação. AUDIT-001. |
| 19 — Infraestrutura, CI/CD e dependências | NECESSITA MELHORIAS | 0 | 0 | 0 | 0 | Build e scripts lidos. Deploys independentes e gate incompleto. Rota direta observada no servidor local e entrega efetiva no CDN depende da configuração da distribuição. AUDIT-001/009. |
| 20 — Manutenibilidade e documentação | NECESSITA MELHORIAS | 0 | 0 | 0 | 0 | README e guia local tornam os fluxos encontráveis. Comparação com FormLabel, Profile e organização preexistente mostrou que os novos nós adotam o padrão geral. Acoplamentos de escopo e calendário dificultam localizar ownership, e a ordem aconselhada de publicação precisa ser revista. AUDIT-001/011/012. |

## 7. Achados detalhados

**Achados confirmados**

### AUDIT-001 — Versões mistas quebram criação e gráfico e podem gravar um parcelamento como avulso

| Campo | Registro |
|---|---|
| Pilar | P16 principal. P01, P07, P12, P15, P18, P19 e P20 relacionados. |
| Severidade | P1 |
| Confiança | ALTA, ensaio com DTOs reais e caso de uso legado com repositório simulado. |
| Origem | Introduzido pela feature. A dupla base não exige UUID no POST, aceita datas ISO completas no gráfico e cria avulsas normalmente. |
| Localização | Front base `5eb287e`, `useTransactionCreate.request.ts:21–29`, `useGetTransactionGraphData.request.ts:7–27`. Front local `useTransactionCreate.request.ts:45–68`. API `acc8ab9`, `src/infra/controllers/transaction/dto/create.dto.ts:42–47`, controller :74–82 e `src/infra/controllers/dashboard/dto/transaction-graph.dto.ts:4–23`. API base `6251885`, `src/infra/config/main.ts:17–24`, controller de transação :64–78 e repositório :33–50. |
| Problema | Os dois produtos implantam independentemente e os formatos de escrita e consulta não têm compatibilidade transitória. |
| Evidência | T08. POST legado sem UUID e gráfico com timestamps falharam na nova validação com 400. A implementação antiga aceitou o pedido de R$ 100/3, chamou uma única gravação de R$ 100 e devolveu `undefined`. O hook atual deduz o sucesso a partir do pedido. Front `.github/workflows/ci.yml:48–52,86–88`, API CI :115–117,:170–172 e `health.controller.ts:10–17` mostram gates independentes e saúde apenas do banco. |
| Comportamento esperado | Atualizações e rollback preservam a experiência básica das abas antigas. Fluxo parcelado é habilitado somente com suporte a grupo no servidor e confirma a quantidade realmente criada. |
| Comportamento atual | API nova com front antigo perde criação avulsa e gráfico. Front novo com API antiga pode gravar avulsa de R$ 100 e comunicar três parcelas. A API antiga também desconhece o novo escopo em PUT/DELETE. |
| Causa raiz | Mudança incompatível nos mesmos endpoints, sem transição coordenada ou seleção de capacidade. Resposta de criação não verifica a forma de sucesso. |
| Cenário de ocorrência | Deploy API primeiro com aba antiga ainda ativa, ou frontend novo apontando para API anterior durante rollout/rollback, com relações válidas e valor aceito pelas duas APIs. |
| Impacto | Falha de operações comuns e lançamento contabilizado no período e valor errados para quem pediu parcelamento. O usuário pode decidir com base em uma confirmação incorreta. |
| Justificativa | R01/R09 e documentos front :33 e API :37–44. O sucesso parcelado deve trazer `groupId` e `installmentsCount` no contrato novo. |
| Solução recomendada | Introduzir compatibilidade transitória para avulsas e gráfico e versionar ou negociar a capacidade da operação parcelada antes de habilitá-la. Conferir a resposta 201 parcelada e tratar desvio como resultado indefinido, com reconciliação de estado. Atualizar manual de publicação e rollback. |
| Alternativas | Endpoint exclusivo versionado limita a ambiguidade. Uma janela de manutenção com bloqueio de versões antigas também pode minimizar execução mista, com custo operacional. Validar apenas a resposta melhora o feedback, mas a API antiga já pode ter gravado o pedido. |
| Exemplo de correção | Com cliente novo e servidor antigo, o toggle permanece desabilitado antes de qualquer POST parcelado. |
| Testes recomendados | Executar as quatro duplas em CI e cobrir aba antiga durante troca de API, rollback, POST de R$ 100/3 e filtros do gráfico. Conferir contagem e valores gravados. |
| Esforço estimado | Médio a grande. |
| Dependências | CI e deploy dos dois repositórios, migrations, AUDIT-009 e AUDIT-010. |

### AUDIT-002 — Prévia de edição e exclusão coletiva diverge da escrita concorrente

| Campo | Registro |
|---|---|
| Pilar | P12 principal. P01, P07, P09, P13, P16 e P17 relacionados. |
| Severidade | P1 |
| Confiança | ALTA, dois ensaios sintéticos e contrarrevisão com repositório real sobre gerenciador em memória. |
| Origem | Introduzido pela feature. A base oferecia operações por um único ID, sem seleção paginada de grupo. |
| Localização | Front `useInstallmentSelection.request.ts:12–49`, `TransactionDeleteDialog.component.tsx:64–117`, `InstallmentEditConfirmation.component.tsx:74–104`, `useTransactionForm.hook.ts:99–108` e `transaction.service.ts:114–129`. API `transaction.repository.ts:518–558,575–615,619–649` e `pagination.use-case.ts:43–49`. |
| Problema | As parcelas e valores apresentados na confirmação podem pertencer a uma visão diferente da que o comando altera. |
| Evidência | T11. Em grupo sintético de 51 parcelas, uma exclusão entre a primeira página e a segunda deixou 50 registros e esvaziou a página seguinte. A prévia manteve a página anterior. Um ensaio confirmou R$ 505 e excluiu R$ 530, incluindo uma parcela ausente da prévia. O outro confirmou R$ 50 e selecionou R$ 148 após mudança equivalente. A parcela-âncora permaneceu no ensaio com repositório. |
| Comportamento esperado | Quantidade, total e membros confirmados correspondem à versão escrita. Se o grupo mudou, a API pede reconfirmação sem aplicar alterações. |
| Comportamento atual | GETs cada um com seu snapshot. O PUT/DELETE reconsulta sob lock e aceita só ID/escopo/flags, portanto pode efetivar uma seleção diferente da confirmada. |
| Causa raiz | Falta versão ou precondição comum entre prévia e escrita. O lock serializa escritas, e o snapshot de leitura protege apenas cada GET. O cache também pode reusar páginas de momentos diferentes. |
| Cenário de ocorrência | Duas operações da mesma conta em paralelo. Outra sessão altera o grupo após uma página ou após a confirmação ser preparada. A âncora e o grupo continuam existentes. |
| Impacto | Excluir incorretamente uma parcela que a confirmação não representou ou editar um conjunto/total diferente. A exclusão é definitiva e recalcula saldo e rankings. |
| Justificativa | R05/R06. O aceite exige conferir quantidade e total antes da ação destrutiva. |
| Solução recomendada | Obter a prévia em uma única revisão consistente e exigir a mesma revisão sob o lock da escrita. Responder 409/412 sem mutar, atualizar a prévia e pedir confirmação novamente. |
| Alternativas | Páginas com o mesmo identificador de versão podem ser aceitas se todas forem verificadas. Forçar nova consulta imediatamente antes da confirmação reduz a probabilidade e deixa a janela entre consulta e escrita. |
| Exemplo de correção | Uma exclusão paralela invalida a revisão exibida. O comando seguinte devolve conflito e conserva os lançamentos. |
| Testes recomendados | Executar corridas em grupo de 51 parcelas com âncora preservada, em DELETE ALL e PUT coletivo. Assertar membros e soma, além da quantidade. |
| Esforço estimado | Médio a grande. |
| Dependências | Contratos de escopo, repositório de transações, AUDIT-006 e AUDIT-009. |

### AUDIT-003 — Cache financeiro do parcelamento sobrevive ao logout

| Campo | Registro |
|---|---|
| Pilar | P08 principal. P12 e P17 relacionados. |
| Severidade | P1 |
| Confiança | ALTA, retenção demonstrada na store real com storage simulado e confirmada em ensaio independente. Nenhum acesso entre contas foi executado. |
| Origem | Agravado pela feature. A base já omitia TransactionService na limpeza. A feature inclui o novo resumo, total e parcelas individuais nesse mesmo cache. |
| Localização | Front `src/hooks/useLogout.hook.ts:23–31`, `src/store/config/resetApiCaches.ts:2–11`, `src/store/index.ts:19–25`, `src/main.tsx:19–33`, `transaction.service.ts:21–26,92–101`, `useFindInstallmentGroup.request.ts:3–7`, `InstallmentGroup.screen.tsx:23–28,52–119`. Controle de resposta de rede em `src/store/config/base-query.ts:32–45`. |
| Problema | Dados financeiros de sessão podem permanecer disponíveis no mesmo runtime depois de a pessoa encerrar a sessão. |
| Evidência | T13 usou reducers, RTK Query e purge reais com dados sintéticos. O detalhe entrou no storage antes do logout, o storage foi limpo, o cache do dashboard foi removido e a query de grupo seguiu em memória. O login preserva a store existente e a nova chave da query não inclui identidade da sessão. |
| Comportamento esperado | A troca de sessão invalida os dados financeiros da sessão anterior antes que qualquer tela os renderize. Dados de servidor privados ficam fora da persistência padrão. |
| Comportamento atual | O logout limpa o storage e três APIs, mas omite TransactionService. A consulta recente permanece por até cinco minutos sem assinante após desmontagem e sua regra de montagem só força revalidação pela idade de trinta minutos, podendo usar o dado retido. A checagem de posse da API atua sobre requisições que chegam ao servidor. |
| Causa raiz | Limpeza parcial de slices e Provider persistente durante navegação SPA. As tags do serviço é que controlam cache, sem vínculo com a sessão. |
| Cenário de ocorrência | Saída em uma aba SPA com consultas financeiras recentes. Uma sessão posterior reaproveita a store, com risco de apresentação transitória de dados locais cuja identidade pertence à sessão anterior. |
| Impacto | Possível exposição de nomes, valores, datas e totais financeiros no mesmo navegador em uso compartilhado. O defeito observado está no cliente. |
| Justificativa | R07 e limites de sessão previstos na skill `security`. |
| Solução recomendada | Centralizar o reset incluindo TransactionService e demais caches com dados privados, excluir caches de API da persistência e controlar renderização pela identidade autenticada. Conferir logout, troca de conta e expiração. |
| Alternativas | Recriar a store inteira quando muda a sessão também limpa caches, com impacto sobre preferências compartilhadas. Segmentação por sessão pode atuar como defesa complementar. |
| Exemplo de correção | Após ação de saída, a store da nova sessão tem zero entradas de consulta da sessão anterior antes do roteamento. |
| Testes recomendados | Teste defensivo de isolamento com duas identidades sintéticas e assertions de store/persistência antes de liberar a rota. Rodar também sobre lista/detalhe legados e logout com falha. |
| Esforço estimado | Médio. |
| Dependências | Store, autenticação, RTK Query e política de armazenamento. |

### AUDIT-004 — O horário invisível impede confirmação de duplicidade da criação avulsa

| Campo | Registro |
|---|---|
| Pilar | P07 principal. P01 e P13 relacionados. |
| Severidade | P2 |
| Confiança | ALTA para dois pedidos iguais nos campos visíveis com timestamps distintos, demonstrado com código real em memória. |
| Origem | Introduzido no cruzamento com a confirmação de duplicidade. O default temporal já existia e passou a integrar o hash de negócio. |
| Localização | Front `TransactionForm.schema.ts:63–64,77–87` e `useTransactionForm.hook.ts:50–62`. API `src/use-cases/transaction/create/create.use-case.ts:162–184` e `src/infra/repositories/transaction/transaction.repository.ts:212–232`. |
| Problema | Novos formulários mostram a mesma data civil e enviam horas e milissegundos distintos que a pessoa não escolheu. |
| Evidência | T09 comparou duas aberturas no mesmo dia separadas por dez segundos. Resultado: duas datas ISO e hashes diferentes na avulsa. No modo parcelado a data civil e o hash permaneceram iguais. |
| Comportamento esperado | Definir o significado de cadastro idêntico para a data sem horário e aplicar a mesma identidade de negócio a seus campos visíveis. |
| Comportamento atual | A API trata as avulsas como pedidos distintos e pode gravar a segunda diretamente sem pedir confirmação. A repetição do mesmo request/UUID permanece coberta. |
| Causa raiz | Hash de duplicidade usa ISO exato e default avulso é um instante gerado na abertura do formulário. |
| Cenário de ocorrência | Salvar, abrir nova transação no mesmo dia, repetir nome, tipo, valor, origem, categorias e descrição e manter a data mostrada. |
| Impacto | Débito ou crédito duplicado em nova tentativa, com efeito em histórico e agregações. |
| Justificativa | R03. O produto oferece confirmação para lançamentos idênticos recentes, mas a UI só solicita a data. |
| Solução recomendada | Definir a identidade de duplicidade por dia para o fluxo que opera com data civil. Preserve a representação exata no recibo de idempotência se outros consumidores exigirem instantes no lançamento. |
| Alternativas | Padronizar o horário apenas no cliente corrige esse formulário, mas exige confirmar impacto nos filtros e integrações legadas. Chave de duplicidade separada permite manter o contrato do instante. |
| Exemplo de correção | Dois defaults no mesmo dia devem chegar ao mesmo resultado de duplicidade, com IDs de idempotência novos. |
| Testes recomendados | Comparar duas novas aberturas dentro da janela de 60 segundos e pedidos em dias civis distintos nos fusos suportados. |
| Esforço estimado | Médio. |
| Dependências | Contrato de datas, regras de identidade e AUDIT-001. |

### AUDIT-005 — Links antigos do gráfico passam a consultar outro período

| Campo | Registro |
|---|---|
| Pilar | P01 principal. P13, P16 e P17 relacionados. |
| Severidade | P2 |
| Confiança | ALTA, reproduzido na interface e no log da API simulada. |
| Origem | Introduzido pela feature. O hook base repassava os timestamps armazenados na URL. |
| Localização | Front `BalanceChart.component.tsx:43–53` e `useGetTransactionGraphData.request.ts:9–29`. Base `5eb287e` nos mesmos arquivos, no envio com `.toISOString()` e no uso direto de `graphDate`. |
| Problema | Um link válido da versão anterior não preserva o intervalo selecionado. |
| Evidência | T10. A URL de 7 a 13 de fevereiro de 2026 foi aceita pelo navegador e o app exibiu 1 de setembro a 31 de dezembro de 2026. O GET ao mock carregou `startDate=2026-09-01&endDate=2026-12-31`. |
| Comportamento esperado | Links previamente gerados mantêm o período, ou a transição informa de forma explícita que o formato não foi interpretado. |
| Comportamento atual | A UI substitui silenciosamente o período por defaults globais e o endereço continua exibindo o parâmetro legado. |
| Causa raiz | O parser admite apenas a tupla de dias ISO simples. Qualquer valor em timestamp cai no fallback sem migração nem mensagem. |
| Cenário de ocorrência | Abrir um bookmark ou uma URL compartilhada gerada pela versão anterior. |
| Impacto | A pessoa pode interpretar um gráfico válido de outro período como se fosse a consulta histórica desejada. |
| Justificativa | R08. O histórico do frontend gerava o formato antigo por meio da ação normal do usuário. |
| Solução recomendada | Normalizar links legados na fronteira da URL e regravá-los na forma canônica. Definir a conversão conforme a semântica anterior do seletor e validar a ordem dos dias. |
| Alternativas | Se ocorrer ambiguidade de fuso, preservar e informar a necessidade de confirmar a seleção antes de substituir o período. |
| Exemplo de correção | Um par de timestamps que representa 7–13/02 ainda seleciona esses dias por uma regra de conversão testada. |
| Testes recomendados | Teste de navegação para dia civil, timestamp antigo, intervalo invertido e parâmetro inválido. Conferir UI, query e histórico da URL. |
| Esforço estimado | Pequeno a médio. |
| Dependências | Dashboard, calendário, `useAppSearchParams` e AUDIT-001. |

### AUDIT-006 — Edição em lote perde a intenção de aplicar valor ou data iguais aos da parcela de origem

| Campo | Registro |
|---|---|
| Pilar | P07 principal. P01, P12 e P17 relacionados. |
| Severidade | P2 |
| Confiança | ALTA para valores iguais ao default. O reset com alteração concorrente foi observado no ensaio de estado. |
| Origem | Introduzido com a edição coletiva e seus campos opcionais pela flag. |
| Localização | Front `TransactionForm.schema.ts:63–91`, `Transaction.form.tsx:190–195,281–340`, `useTransactionForm.hook.ts:77–113`. API `src/utils/transaction/installment-update.ts:42–58`. |
| Problema | A marcação de edição coletiva depende de dirtyFields comparado à parcela aberta e, após confirmar, pode depender de um formulário já atualizado. |
| Evidência | T12. Em ALL iniciado na #2, manter R$ 33,33 e a data padrão deixa apenas `scope` como dirty. As outras parcelas não recebem o valor ou data que a pessoa pretende aplicar. Outro ensaio de reset preservou o snapshot da confirmação e zerou a flag usada para a mutação. |
| Comportamento esperado | Alterar a data-base do lote e aplicar valor são intenções independentes, inclusive quando o valor desejado já coincide com o campo exibido. |
| Comportamento atual | Campos de outras parcelas são preservados. A confirmação informa preservação nesse primeiro cenário, mesmo assim a ação desejada fica indisponível pelo caminho apresentado. |
| Causa raiz | O valor de referência é a parcela aberta, e o status de intenção é inferido do delta contra o default vivo, fora do snapshot de confirmação. |
| Cenário de ocorrência | Em R$ 100/3, abrir a #2 de R$ 33,33, escolher ALL e tentar definir todas em R$ 33,33. Também ocorre ao querer reprogramar a primeira parcela para a data que já está exibida na #2. |
| Impacto | Bloqueia intenção legítima e induz a alternar campos ou editar individualmente. Uma atualização concorrente pode mudar a natureza do envio de valor ou data. |
| Justificativa | R05/R06. A API já possui flags explícitas para preservar ou atualizar as dimensões. |
| Solução recomendada | Oferecer controle explícito de aplicar valor e de reprogramar data, inicializar referência coerente com o escopo e congelar flags junto ao snapshot. |
| Alternativas | Derivar da primeira selecionada resolve parte do caso ALL, porém deltas em relação à própria primeira parcela ainda não representam a intenção de aplicar a todas. |
| Exemplo de correção | Selecionar ALL e marcar aplicar R$ 33,33 envia `changeAmount=true` com 33,33 ainda que a #2 já tenha esse valor. |
| Testes recomendados | Ensaio com parcela #2 e diferenças de centavos, retorno ao valor inicial, lacunas na numeração, atualização assíncrona antes de confirmar e alteração só de descrição. |
| Esforço estimado | Médio. |
| Dependências | Prévia e contrato PUT, AUDIT-002 e AUDIT-009. |

### AUDIT-007 — O botão do calendário perde a associação com rótulo e erro

| Campo | Registro |
|---|---|
| Pilar | P17 principal. P01 e P13 relacionados. |
| Severidade | P2 |
| Confiança | ALTA, HTML das peças reais renderizado estaticamente e nome exposto na árvore do navegador inspecionado. |
| Origem | Agravado pela feature. O componente já mantinha `id=date` na base. A nova seleção de primeira parcela amplia o uso. |
| Localização | Front `DateOfBirthPicker.component.tsx:19–39`, `src/components/Form/Form.component.tsx:93–125` e `Transaction.form.tsx:306–342`. |
| Problema | O controle do calendário não recebe as propriedades de associação ao campo criadas pelo sistema de formulários. |
| Evidência | T07/T10. `FormLabel` aponta para um ID gerado. O botão usa `id=date` e perde `aria-describedby`. A árvore do navegador mostra um botão nomeado só pela data, sob um texto separado de “Data da primeira parcela”. |
| Comportamento esperado | Foco no botão anuncia o propósito do campo e o erro. Cada instância tem ID próprio. |
| Comportamento atual | O botão mostra e anuncia a data, com rótulo e mensagem separados da associação programática. |
| Causa raiz | Picker consome suas próprias props, mantém ID fixo e não repassa os atributos de FormControl ao trigger. |
| Cenário de ocorrência | Navegação por teclado ou tecnologia assistiva em formulário com data obrigatória, além de múltiplos calendários nos filtros. |
| Impacto | Maior dificuldade para localizar o campo correto ou identificar motivo para rejeição do formulário. |
| Justificativa | R10, `accessibility` e composição usada por FormLabel/FormControl no repositório. |
| Solução recomendada | Permitir atributos semânticos e ref no trigger do picker e transmitir o ID e descrições do formulário, preservando o `type=button` e os consumidores do componente. |
| Alternativas | Associar o botão ao label diretamente no form é um ajuste localizado e deixa os consumidores antigos pendentes. |
| Exemplo de correção | Um botão de data anuncia “Data da primeira parcela” e aponta para o erro correto quando inválido. |
| Testes recomendados | Verificar HTML e árvore acessível para cadastro, perfil, filtros e parcelamento. Fazer percurso por Tab e Escape com mensagem de erro. |
| Esforço estimado | Pequeno a médio. |
| Dependências | Componente de calendário, FormControl, filtros, cadastro e perfil. |

### AUDIT-008 — Detalhe pode mostrar página inexistente quando o grupo encolhe

| Campo | Registro |
|---|---|
| Pilar | P17 principal. P01 e P13 relacionados. |
| Severidade | P2 |
| Confiança | ALTA, comportamento observado no build em navegador com respostas representativas da API. |
| Origem | Introduzido pela feature, rota de grupo é nova. |
| Localização | Front `InstallmentGroup.screen.tsx:21–28,96–143`. API `src/use-cases/transaction/find-all/find-all.use-case.ts:80–105` e `src/use-cases/common/pagination/pagination.use-case.ts:43–74`. |
| Problema | A página solicitada fica no estado local após o total mudar. |
| Evidência | T10. A primeira resposta tinha 13 parcelas com limite 12. A segunda retornou 12 restantes, total atual de R$ 78 e página vazia com total de uma página. A UI apresentou “Página 2 de 1” e tabela vazia, com o botão Anterior ainda disponível. |
| Comportamento esperado | Uma página fora dos limites volta para a última página disponível, ou explica que o grupo mudou e oferece retorno imediato. |
| Comportamento atual | O estado combina total novo com índice antigo e exige recuperação manual. |
| Causa raiz | Paginação backend mantém o número solicitado, mesmo acima do total. A tela não reconcilia `page` com `totalPages`. |
| Cenário de ocorrência | Outra sessão exclui a última linha enquanto a primeira pessoa navega da página 1 para a página 2. |
| Impacto | Quem consulta pode concluir que não há parcelas. A ação de retorno manual limita o efeito. |
| Justificativa | R04, coerência de estados e comportamento de paginação. |
| Solução recomendada | Tratar explicitamente resposta fora do limite e realizar nova consulta da última página válida. Tratar grupo indisponível separadamente. |
| Alternativas | Backend pode normalizar para página válida, com resposta que explicite o número efetivo e cliente que a respeite. |
| Exemplo de correção | Com 12 itens e requisição da página 2, a UI recupera a página 1 com as 12 linhas. |
| Testes recomendados | Testar 13→12 e exclusão do grupo inteiro, incluindo refetch com dados prévios e recuperação de erro. |
| Esforço estimado | Pequeno. |
| Dependências | Tela de grupo e metadados da API. |

### AUDIT-009 — A suíte de parcelamento fica fora da CI que libera publicação

| Campo | Registro |
|---|---|
| Pilar | P14 principal. P19 relacionado. |
| Severidade | P2 |
| Confiança | ALTA, inspeção do workflow e execução direta confirmam a lacuna. |
| Origem | Introduzido para as regras da nova feature. A CI anterior executava lint e build e a suíte foi adicionada sem chamada no pipeline. |
| Localização | Front `tests/installments.test.mjs:12–74`, `.github/workflows/ci.yml:39–51` e `docs/parcelamento.md:27–31`. |
| Problema | A verificação automatizada da nova regra depende de execução manual. |
| Evidência | T03 executou sete casos por fuso. O job obrigatório da CI tem lint e build. Tipos e bundler não verificam a divisão ou a âncora mensal. |
| Comportamento esperado | Os testes de centavos, calendário e seleção participam do mesmo gate que libera a build de produção, com pelo menos um teste de contrato para os cenários financeiros críticos. |
| Comportamento atual | Um erro de comportamento pode continuar compilando e passar no workflow. |
| Causa raiz | Sem inclusão da suíte na CI e sem teste integrado que exija os resultados verificados em AUDIT-001/002/003. |
| Cenário de ocorrência | Alteração futura do rateio que ainda retorna números válidos ou remoção da proteção da combinação de versões. |
| Impacto | Regressões de valor ou prazo chegam à publicação com CI verde. |
| Justificativa | R01–R09, em especial o roteiro formal do guia de parcelamento. |
| Solução recomendada | Adicionar a suíte ao job de CI, fixar o cenário de fuso relevante e evoluir o gate com testes de contrato/sessão/concorrência identificados na seção 10. |
| Alternativas | Um script `test` único pode compor as verificações quando houver mais suítes. Um passo direto no workflow cobre a lacuna imediatamente. |
| Exemplo de correção | Uma regressão de R$ 100/3, com soma de R$ 99,99, interrompe o job. |
| Testes recomendados | Introduzir uma falha em cópia descartável e conferir que o comando relevante e o gate a detectam. |
| Esforço estimado | Pequeno para cobertura atual, médio para fluxos integrados. |
| Dependências | CI frontend e contratos dos dois repositórios. |

### AUDIT-010 — Migrations usam defaults de fuso distintos para o mesmo histórico legado

| Campo | Registro |
|---|---|
| Pilar | P09 principal. P07, P19 e P20 relacionados. |
| Severidade | P2 |
| Confiança | ALTA para a condição reproduzida em PostgreSQL 14.18. Fuso e variáveis efetivos do ambiente real ainda não verificados. |
| Origem | Introduzido pela feature, por duas novas conversões no commit da API usado pelo frontend. |
| Localização | API `typeorm/migrations/1789683249745-create-transaction-installments.ts:192–205` e `typeorm/migrations/1796947200000-use-timestamptz-for-transaction-audit.ts:21–30`. `docs/parcelamento.md:39–44`. |
| Problema | Sem configuração explícita, datas de transação e de auditoria podem interpretar horários legados usando fusos diferentes. |
| Evidência | T14. Com `TRANSACTION_LEGACY_TIMEZONE=America/Sao_Paulo`, instantes sintéticos esperados foram preservados. Sem a variável, e executor com `TZ=America/Sao_Paulo`, `transaction_date` preservou o instante esperado, mas `created_at` e `updated_at` foram interpretados como UTC, três horas anteriores ao instante pretendido. |
| Comportamento esperado | Toda conversão usa o mesmo fuso histórico estabelecido para a base, mantendo instantes e ordenação esperados. |
| Comportamento atual | A primeira migration usa o fuso do executor como fallback. A segunda usa UTC. |
| Causa raiz | Dois defaults independentes para timestamps legados nos mesmos dados. |
| Cenário de ocorrência | Executar o upgrade com legado gravado em relógio local, sem a variável específica, em ambiente cujo executor use fuso não UTC. |
| Impacto | Horários de auditoria apresentam deslocamento. O efeito em dados existentes reais depende de seus fusos e de como a migration será invocada. |
| Justificativa | R09. Histórico de datas e reversibilidade previstos no contrato de implantação. |
| Solução recomendada | Compartilhar a resolução explícita do fuso e exigir que o processo de deploy valide a escolha contra amostra de dados antes da conversão. |
| Alternativas | Definir explicitamente a variável em ambientes comprovados corrige a execução imediata. A inconsistência no código volta em execução sem a variável. |
| Exemplo de correção | Com relógio legado 12:30 em São Paulo, as colunas deverão representar o instante 15:30Z conforme o fuso definido para o histórico. |
| Testes recomendados | Restaurar amostra sanitizada, comparar valores antes/depois na virada de dia, validar cada coluna e retenção no rollback previsto. |
| Esforço estimado | Médio. |
| Dependências | Configuração de deploy da API, backup, AUDIT-001 e critérios R09. |

### AUDIT-011 — Seletor de escopo compartilhado fica dentro do formulário

| Campo | Registro |
|---|---|
| Pilar | P02 principal. P04 e P20 relacionados. |
| Severidade | P3 |
| Confiança | ALTA, import e dois consumidores diretos confirmados. |
| Origem | Introduzido pela feature. O seletor não existia na base. |
| Localização | Front `src/screens/Transaction/components/TransactionDeleteDialog/TransactionDeleteDialog.component.tsx:13,57–63`, `src/components/Form/Transaction/components/InstallmentScope/InstallmentScope.component.tsx:10–35` e `Transaction.form.tsx:175–189`. |
| Problema | A exclusão importa um componente de uso comum por dentro da área privada de edição/criação. |
| Evidência | Ambos os chamadores passam apenas valor, callback e disabled. O seletor depende do enum e da UI de Select, sem usar contexto do formulário. |
| Comportamento esperado | UI comum à feature pertence a um módulo cujo caminho indica responsabilidade compartilhada. |
| Comportamento atual | O seletor está sob `Form/Transaction/components`, embora a exclusão tenha fluxo separado. |
| Causa raiz | O componente foi alocado perto de seu primeiro consumidor, e depois o outro fluxo passou a importar seu caminho interno. |
| Cenário de ocorrência | Renomear ou reorganizar o formulário exige considerar acoplamento com a exclusão. |
| Impacto | Navegação do repositório e responsabilidade menos claras. Nenhum efeito funcional observado. |
| Justificativa | Convenção local de ownership e reutilização de `architecture-solid` e `frontend-code-conventions`. |
| Solução recomendada | Mover o seletor para um módulo compartilhado de transações e atualizar os dois imports, preservando enum e comportamento. |
| Alternativas | Deixar a estrutura atual e explicitar que a subpasta é pública tem custo imediato menor e mantém o caminho ambíguo. |
| Exemplo de correção | A exclusão e a edição usam o mesmo seletor em um caminho que não pertence a nenhum dos dois fluxos. |
| Testes recomendados | Build e UI dos dois escopos após a movimentação. |
| Esforço estimado | Pequeno. |
| Dependências | Dois chamadores de escopo. |

### AUDIT-012 — Novos pontos divergem das convenções de props e legibilidade

| Campo | Registro |
|---|---|
| Pilar | P03 principal. P20 relacionado. |
| Severidade | P3 |
| Confiança | ALTA, discrepâncias locais conferidas contra instruções e exemplos. |
| Origem | Introduzido nos componentes novos e na lógica de rótulos adicionada ao formulário. |
| Localização | Front `.github/copilot-instructions.md:8,27–28,44–47`, `Transaction.form.tsx:288–292,313–332`, `InstallmentEditConfirmation.component.tsx:21–39`, `InstallmentScope.component.tsx:10–18` e `DuplicateTransactionConfirmation.component.tsx:11–16`. |
| Problema | Ternários aninhados descrevem os estados dos rótulos, o horizonte de 20 anos é implícito e props novas usam tipos inline ou alias no lugar da interface nomeada da convenção. |
| Evidência | Comparação com `src/components/Form/Form.component.tsx:88–91` e `src/components/Input/CurrencyInput.component.tsx:7–14`. Lint e Prettier passam, o que confirma que uma parte do critério é revisão de estilo e organização manual. |
| Comportamento esperado | Nomes e tipos facilitam localizar os contratos e a decisão de rótulo, e limites têm significado identificado. |
| Comportamento atual | A compreensão depende de avaliar condições aninhadas e de interpretar um número sem nome. As interfaces esperadas pela convenção não estão nos pontos citados. |
| Causa raiz | Novos detalhes foram colocados diretamente no JSX e nas assinaturas. |
| Cenário de ocorrência | Ler ou manter os modos avulso, parcelado e coletivo e suas props na mesma área. |
| Impacto | Pequeno custo de compreensão e revisão das alterações. Sem impacto funcional atribuído à escolha de estilo. |
| Justificativa | Orientações de revisão, props e constantes documentadas localmente. |
| Solução recomendada | Nomear as interfaces de props, explicitar o parâmetro de calendário e tornar os rótulos dos três modos mais legíveis no mesmo módulo. |
| Alternativas | Se o time escolher aliases como padrão, registrar essa decisão na convenção. A lógica dos rótulos ainda pode ficar mais direta. |
| Exemplo de correção | Usar uma interface `InstallmentScopeSelectProps` e um nome que descreva a janela de navegação do calendário. |
| Testes recomendados | Validar typecheck e os rótulos dos modos de criação e edição após o ajuste. |
| Esforço estimado | Pequeno. |
| Dependências | Formulário e componentes locais. |

**Hipóteses que exigem investigação**

Não há hipótese contada como achado. O possível efeito da conversão sobre a base efetivamente implantada segue em aberto, enquanto a condição de defaults divergentes foi confirmada em dados sintéticos. Consulte AUDIT-010 e a seção 15.

## 8. Análise de regressões

- **Avulsa e filtros existentes.** Em `5eb287e`, o formulário enviava JSON sem UUID e o dashboard aceitava timestamps na URL. `acc8ab9` torna UUID e dias civis obrigatórios para os respectivos endpoints. O navegador confirmou que links antigos passam a consultar outro intervalo mesmo quando as duas versões novas já estão pareadas. Ensaio de contrato confirma os 400 durante combinações mistas. AUDIT-001/005.
- **Apresentação de avulsas.** O card da base usava `handleUTCTime.increased` antes de formatar e exibia o dia UTC do instante. O card novo usa a data local para avulsas e mantém o dia UTC para parcelas. Para `2026-01-01T01:00:00Z` em São Paulo, um ensaio em Node das expressões de formatação resultou em 01/01/2026 na base e 31/12/2025 na versão atual. A edição de avulsas já interpreta o instante em hora local e o gráfico novo agrega em UTC. A diferença é de apresentação. O dia esperado para avulsas antigas ficou em aberto. R08/R09.
- **Cadastro, perfil e filtros.** O calendário compartilhado manteve os limites padrão para os três consumidores existentes que não passam a nova janela. Abrir o calendário não dispara o submit a partir do trigger, agora `type=button`. Os vínculos do rótulo e do erro continuam pendentes, AUDIT-007. Roteiro de regressão deve cobrir filtros com mais de um calendário na mesma página.
- **Lista, formulário de edição e relações.** A transformação da lista preserva associações e metadados adicionados. O card parcelado troca a posição onde aparecia a descrição pelo link do grupo. A descrição permanece no formulário/dado da transação. O formulário usa a associação de origem e categorias existentes, volta à lista após sucesso e usa `currentData` e chave da rota para evitar exibir o registro anterior. O uso de mesma validação de valores em avulsa/parcelada permanece em comparação com a API nova.
- **Dashboard, seleção e exclusão.** A invalidação de `Transaction` atualiza lista, detalhe e grupo que estejam inscritos. A invalidação de `Balance` cobre gráfico, saldo e rankings. O lock mantém a escrita interna consistente, com a divergência entre prévia e escrita de AUDIT-002. A busca do card vem da mesma store persistida e a deficiência de isolamento já afetava transações avulsas, AUDIT-003.
- **Dados históricos e rollback.** Em base sintética a migration preservou os instantes com fuso explícito. Reverter as duas migrations removeu relação, grupos e recibos, mantendo as linhas de transação na base descartável. Além da perda semântica do lote, rollback apenas da API/front pode quebrar o contrato descrito em AUDIT-001. A compatibilidade da API anterior com todo o schema novo e com o histórico real requer ensaio próprio.

## 9. Resultado das verificações

Os comandos que geram arquivos do frontend rodaram em cópias privadas, uma reproduzindo a árvore local e outra extraída de HEAD, com dependências presentes copiadas e arquivos `.env*` excluídos. Valor público do ambiente substituído por URL reservada ou pelo mock local. O backend foi executado com cache Jest desabilitado e variáveis sintéticas para o PostgreSQL isolado. Os totais de outras seleções Jest se sobrepõem aos 166 e não foram somados.

| Comando | Resultado | Evidência | Observação |
|---|---|---|---|
| T01 · `pnpm lint` | PASSOU | ESLint terminou com código 0 na árvore local copiada. | Sem correção automática. |
| T02 · `VITE_API_URL=https://api.invalid pnpm build`, árvore e base, e `VITE_API_URL=/mock-api pnpm build` para o ensaio | PASSOU | TypeScript e Vite compilaram as três vezes. Principal bundle de 413,78 → 428,13 kB, comprimido 118,51 → 123,22 kB no comparativo com a mesma URL sintética. | Builds da mesma instalação. Variação de tamanho, sem medição de tempo no navegador final. |
| T03 · `TZ=America/Sao_Paulo node --test tests/installments.test.mjs`, com repetição em UTC, Pacific/Kiritimati e Asia/Tokyo | PASSOU | Sete testes passaram em cada fuso em execuções locais independentes. | Utilitários de datas, centavos, seleção e faixa padrão. |
| T04 · `pnpm exec prettier --config .prettierrc.json --check` com os recortes dos revisores e `git ... diff --check HEAD` | PASSOU | Arquivos de formulário, criação, edição, exclusão, seleção, requests, serviço e utilitário conferidos pelos revisores. Diff rastreado sem problema de whitespace. | Check sem escrita. A configuração de estilo não cobre convenções de arquitetura e props. |
| T05 · `pnpm exec jest --runInBand --no-cache --cacheDirectory <temporário> --runTestsByPath <13 arquivos>`, na API `acc8ab9` | PASSOU | 13 suítes, 166 testes. DTOs `create`, `update`, `delete`, `find-all` sob `src/infra/controllers/transaction/dto`. Casos de uso `create`, `update`, `delete`, `find-all`, `find-by-id` sob `src/use-cases/transaction`. Utilitários `installment-schedule`, `installment-update`, `src/infra/repositories/transaction/transaction.repository.spec.ts` e `test/typeorm/migrations.spec.ts`. | Repositório e QueryRunner simulados nessa execução. A validação do PostgreSQL real consta em T14. |
| T06 · `TZ=America/Sao_Paulo node --input-type=module`, script via stdin | PASSOU | 288 entradas representativas concordaram entre o utilitário real do frontend e o cronograma real da API. | Casos sintéticos de centavos, datas, bissexto, limites e inválidos. |
| T07 · `node --input-type=module`, renderização estática via stdin | FALHOU | `FormLabel` e `FormControl` renderizados com o picker real exibiram associação a ID diferente do botão e ausência de descrição de erro. | Verificação da acessibilidade esperada falhou. Sem leitor de tela completo ou gesto assistivo real. AUDIT-007. |
| T08 · `node -r ts-node/register -r tsconfig-paths/register`, ensaio de DTO/caso de uso via stdin | FALHOU | Requisito de versões mistas falhou. A API nova rejeitou POST legado e gráfico legado, e caso de uso antigo encaminhou apenas uma avulsa para a camada de persistência simulada, conforme AUDIT-001. | DTOs reais e código de caso de uso da base, com ensaio complementar de ValidationPipe e mapeamento TypeORM. Sem servidor HTTP externo. |
| T09 · `TZ=America/Sao_Paulo node --input-type=module`, extração/transpilação em memória via stdin | FALHOU | Dois defaults da avulsa produziram hashes distintos. A verificação do pareamento no modo parcelado passou. AUDIT-004. | Comparação com relógio, dados e associações sintéticos. |
| T10 · Navegador integrado com build local e servidor HTTP Python em `127.0.0.1` | FALHOU | A prévia acionada por teclado e o rateio passaram. A URL ISO legada usou 01/09–31/12 em vez de 07–13/02 e o detalhe apresentou “Página 2 de 1” com tabela vazia. AUDIT-005/008. | O mock reproduz a forma de resposta e registra os GETs. A primeira tentativa de bind no sandbox retornou EPERM. A execução local foi autorizada pela revisão automática, terminou e o servidor foi encerrado. |
| T11 · `node --input-type=module` e `node -r ts-node/register -r tsconfig-paths/register`, ensaios via stdin | FALHOU | Comparação de total/membros confirmados e escritos falhou. No ensaio com repositório real e gerenciador em memória, R$ 505 na prévia e R$ 530 selecionados na exclusão. | A primeira tentativa de importar ESM via CJS foi recuperada via import dinâmico. Valida a lógica de consulta e escrita modelada. AUDIT-002. |
| T12 · `node --input-type=module` com RHF instalado via stdin | FALHOU | `createFormControl` marcou só `scope` ao aplicar os valores iniciais da parcela #2. Ensaio de reset confirmou que snapshot e flags podem divergir. | Confirma semântica do formulário e das flags sem navegador. AUDIT-006. |
| T13 · `node --input-type=module`, store real transpilada em memória, storage simulado e rede bloqueada | FALHOU | Cache do grupo gravado no storage antes do logout. Após a saída, storage e cache do dashboard vazios, cache do grupo presente. Reprodução independente do revisor também reteve o dado, e reset explícito do serviço o eliminou. | Ensaio inicial com carregador SSR de Vite falhou por socket e forma do storage no Node. Repetição com módulos reais em memória verificou a propriedade de isolamento sem navegar em contas. AUDIT-003. |
| T14 · PostgreSQL 14.18, `initdb` e `pg_ctl` sob diretório descartável com socket Unix privado, TCP desabilitado. TypeORM `DataSource.runMigrations()`, `undoLastMigration()` e ensaio concorrente do repositório. | FALHOU | Assunção de mesmo fuso implícito falhou. Etapas aprovadas: 10 migrations da base e 2 da candidata, caso legado com fuso explícito preservado, concorrência com um UUID produziu 1 grupo/1 recibo/3 parcelas, rollback descartável observado. AUDIT-010. | Sandbox inicial negou `shmget`. Após revisão automática, teste com `env -i`, configuração sintética, servidor isolado e dados descartáveis. Cluster encerrado e removido. |
| T15 · Roteiro completo em navegador + API real descartável, e matriz integrada de rollout | NÃO EXECUTADO | Navegador usou mock e a API teve suites/testes de contrato e banco isolados. Os testes não uniram o mesmo frontend em execução à API e banco nem cobriram ciclo completo de mutações e sessão. | Necessário para aceite integrado após correção. O mock não verifica cookies, CORS, CDN, foco após mutação ou gravação real. |
| T16 · Deploy/homologação de CDN, análise de tempos/planos de produção e histórico real | NÃO EXECUTADO | Sem acesso operacional a esses ambientes no escopo desta auditoria. Rota direta confirmada no servidor local de teste. | A política efetiva de fallback no CDN e o fuso de gravação do legado permanecem abertos. |
| T17 · Comparação final de HEAD, índice, diff e arquivos untracked com a foto inicial | PASSOU | Git preservado com o relatório adicionado. O diff rastreado manteve seu hash. Os 29 caminhos da feature têm o mesmo conteúdo da cópia privada auditada. | Backend permanece limpo. |
| T18 · `python3 -B .agents/skills/feature-audit/scripts/check_report.py FEATURE_AUDIT_REPORT.md` | PASSOU | 16 seções numeradas e matriz estrutural de 20 pilares. Reconciliação adicional de contagem e campos. | Estrutura do documento e conferência editorial, independente das asserções de software. |

## 10. Qualidade dos testes

| Fluxo | Cenário | Teste existente | Qualidade | Lacuna |
|---|---|---|---|---|
| F1/F2 · Avulsa e parcelada | Entrada, UUID, montante e rateio | Validadores e casos de uso Jest. Front cobre cálculo puro. | Os testes falham se parcelas perdem centavos, se limites ou UUID deixam de ser validados. | Um formulário enviando pedido correto e exibindo falso sucesso sobre outro contrato ainda passa na suíte. |
| F3 · Duplicidade e retomada | Reutilizar chave após falha e confirmar 409 | API cobre chave, recibo e conflito. T09 cobre a construção do payload na auditoria. | Banco descartável confirmou duas criações iguais concorrentes com uma única escrita. | Falta teste do diálogo, repetição do mesmo UUID após erro ambíguo e novas aberturas no mesmo dia. |
| F4 · Grupo | Navegação, totais, paginação e grupo vazio | Cobertura de paginação/repositório na API. T10 ensaiou o recorte no browser. | Os mocks de repositório verificam forma e filtro, e a interface exibe o total retornado. | Falta regressão de página invalidada, erro com dados em cache e navegação móvel. |
| F5 · Editar | Escopo, valor/data, preservar metadados e recarregar | Testes de cálculo e flags na API. Seleção por número no utilitário do front. | Distingue montagem de cronograma, retenção de datas e tratamento de lacunas. | Falta teste da intenção de mudança no form, duas operações paralelas, confirmação com descrição de flags e atualização de caixa. |
| F6 · Excluir | Seleção por escopo, âncora e grupo vazio | API cobre resultados em stubs. O utilitário do front cobre os três escopos. | Distingue ALL/SINGLE/THIS_AND_FOLLOWING e verifica a preservação da numeração. | Falta verificar se contagem, IDs e valor confirmados correspondem à escrita. |
| F7 · Gráfico, saldo e rankings | Virada de UTC, filtros e invalidação | Teste unitário do range inicial. Fluxo de URL legado verificado nesta auditoria. | Cobre cálculo de janela padrão, não a adaptação de URLs e cache. | Falta teste de link legado, exclusão/edição atualizando os agregados e resposta de erro/recarregamento. |
| F8 · Sessão | Purge e dados em seção privada | T13 é teste defensivo isolado desta auditoria. | Mostra diferenças entre limpar storage e limpar a store registrada. | Falta regressão permanente que compare chaves antes/depois de logout, login e expiração. |
| F9 · Publicação | Versões mistas e migração | DTOs, Jest com QueryRunner simulado, T08/T14. | Assertions locais verificam o contrato novo e o algoritmo de conversão. | CI precisa de testes pareados, smoke real de schema e validação da janela de coexistência. |

## 11. Pontos positivos

- `src/utils/installments.utils.ts:17–51` reparte em centavos inteiros, preserva a soma e ancora no dia original. O cálculo do frontend, o cronograma da API e a prévia no navegador concordaram nos cenários executados.
- `useTransactionCreate.request.ts:40–86` limita envios concorrentes do mesmo formulário e congela o corpo e UUID para a confirmação. No PostgreSQL descartável, a API gravou o grupo e o recibo uma única vez sob repetição concorrente.
- `useFindTransactionById.request.ts:7–20` e `InstallmentGroup.screen.tsx:17–28` usam a resposta dos argumentos atuais. A troca de rota reinicia estado específico do alvo e evita mostrar outra parcela enquanto o dado ainda carrega.
- `TransactionDeleteDialog.component.tsx:90–120` desabilita ações durante a mutação e mantém tentativa em falha. A API filtra o dono, aplica alterações de grupo sob transação e remove o grupo vazio preservando a numeração restante.
- A tela de detalhe usa tabela com legenda, links de edição com nome acessível e feedback de carregamento com `role=status`. `DateOfBirthPicker.component.tsx:29–37` define o tipo do botão e evita submit incidental.
- Reuso de RHF/Zod, mutações, `handleRequest`, feedback local, aliases, sufixos e diretórios é consistente com o guia e com exemplos próximos como `src/screens/Profile`, `Form.component.tsx` e as requisições de usuário em `src/store/requests/user`.

## 12. Dívida técnica

- **Introduzida.** Compatibilidade ausente entre versões, prévia desacoplada da escrita, dupla fonte para intenção de editar e ausência de teste de parcelamento no gate. AUDIT-001/002/006/009. Nomeação e alocação dos componentes de escopo têm custo menor e podem ser corrigidas isoladamente. AUDIT-011/012.
- **Preexistente e agravada.** O cache financeiro era preservado pelo reset incompleto. O detalhe da feature amplia seu conteúdo. O calendário já quebrava o vínculo entre rótulo e trigger, e a data obrigatória da primeira parcela introduz um caminho adicional. AUDIT-003/007.
- **Preexistente no fluxo do gráfico.** O tratamento de erros chama toast durante a renderização e a query entrega `data` do último resultado durante transições. A alteração migratória do filtro reforça a necessidade de testar revalidação e mensagem, sem atribuir esses mecanismos à feature. A dependência de request do dashboard para helper privado de tela já existe em HEAD. A nova dependência do gráfico em `installments.utils` reutiliza o formatador e liga um caso geral de data civil a um arquivo específico da feature.

## 13. Plano de correção priorizado

As ordens 1–3 são impeditivas antes do merge ou publicação. Para a primeira entrega, tratar também os P2 ou registrar aceitação explícita de risco com justificativa. Nenhuma aceitação de risco foi apresentada.

| Ordem | Achado | Ação recomendada | Severidade | Esforço | Dependências |
|---|---|---|---|---|---|
| 1 | AUDIT-001 | Disponibilizar contrato transitório e habilitar parcelamento apenas com capacidade do servidor, validar resposta e testar dupla antiga/nova nos dois sentidos. | P1 | Médio a grande | API, front, migrations, CI, rollback |
| 2 | AUDIT-002 | Unificar a visão da prévia e validar precondição da operação sob lock antes de mutar. | P1 | Médio a grande | API de seleção, transações, confirmação |
| 3 | AUDIT-003 | Invalidar caches privados na saída/troca, retirar persistência e testar antes da nova sessão. | P1 | Médio | Sessão, RTK, persistência da store |
| 4 | AUDIT-010 | Unificar fuso explícito e validar amostra histórica sanitizada na cópia pré-publicação. | P2 | Médio | Migração, backup, plano de rollout |
| 5 | AUDIT-004/006 | Fixar semântica da data civil para duplicidade, congelar e modelar intenção de edição coletiva. | P2 | Médio | Form, DTO, confirmação versionada |
| 6 | AUDIT-005/007/008 | Migrar URLs antigas, corrigir semântica do calendário e tratar redução da última página. | P2 | Pequeno a médio | Dashboard, FormControl, serviço de grupo |
| 7 | AUDIT-009 | Colocar a suíte no gate e proteger os bloqueadores com testes de integração, contrato e sessão. | P2 | Pequeno a médio | CI dos dois projetos, dados sintéticos |
| 8 | AUDIT-011/012 | Mover seletor compartilhado e alinhar tipos, rótulos e limites às convenções locais. | P3 | Pequeno | Formulário e exclusão |

## 14. Cobertura da auditoria

| Dimensão | Total identificado | Analisados ou executados | Parciais, pendentes, bloqueados ou inaplicáveis | Evidência |
|---|---|---|---|---|
| Arquivos alterados | 29 relevantes no front | 29 revisados estaticamente, 19 unstaged e 10 untracked | 0 staged, 0 sem leitura no recorte. Outros 36 caminhos excluídos conforme §2. | Inventário nominal da seção 3 e conferência T17 |
| Arquivos adicionais | 82 referências de implementação/teste inventariadas | 39 frontend, 30 backend, 13 suítes selecionadas | Instruções, ferramentas, fontes oficiais e caminhos alheios de ambos os repositórios fora dessa contagem. | Seções 2, 3 e T05 |
| Requisitos | 10 | 10 classificados | 1 atendido, 8 parcialmente atendidos, 1 não atendido | R01–R10 |
| Fluxos | 9 | 9 rastreados da entrada ao resultado | Verificações integradas fim a fim pendentes em F1–F9 conforme T15/T16. | F1–F9, seção 4 |
| Verificações | 18 grupos | 16 executados, 8 passaram e 8 revelaram divergências de comportamento | T15 e T16 não executados. Tentativas recuperadas em T10/T11/T13/T14 registradas. | T01–T18 |
| Pilares | 20 | 20 com status fundamentado | Desempenho em carga, configuração efetiva do CDN, ambiente da base real e aceite integrado permanecem limitados. | Matriz da seção 6 |

| Unidade | Arquivos | Pilares aplicáveis | Status | Evidências | Pendências |
|---|---|---|---|---|---|
| U1 Criação e idempotência | Form, schema, hook, modal, campos, picker, utilitário e POST | P01–P08, P09, P12–P17, P20 | ANALISADO COM PROBLEMAS | AUDIT-001/004/007/012, T03/T05–T10/T14 | Fluxo de confirmação e retry com browser e API integrada |
| U2 Edição | Tela, form, confirmação, busca por ID, seletor, seleção e PUT | P01–P08, P10–P17, P20 | ANALISADO COM PROBLEMAS | AUDIT-002/006/011/012, T05/T11/T12 | Escrita concorrente com precondição e reconfirmação no browser |
| U3 Exclusão | Lista, card, diálogo, seletor, seleção, DELETE | P01–P09, P10–P17, P20 | ANALISADO COM PROBLEMAS | AUDIT-002/003/011, T05/T11/T13 | Roteiro end-to-end e foco após cancelar |
| U4 Grupo, navegação e sessão | Rota, grupo, card, tipos, GET e store | P01–P03, P05, P08, P10–P17, P19–P20 | ANALISADO COM PROBLEMAS | AUDIT-003/008, T10/T13 | Homologação de navegadores/dispositivos e isolamento ponta a ponta |
| U5 Dashboard | Calendário, intervalo inicial, request e consumers de Balance | P01–P03, P07, P10, P13–P17, P20 | ANALISADO COM PROBLEMAS | AUDIT-001/005, T03/T08/T10 | Interpretação de avulsas históricas e agregação integrada após mutação |
| U6 API e publicação | DTOs, casos de uso, repositório, migrations, docs e CI/deploy | P07–P09, P11–P16, P18–P20 | ANALISADO COM PROBLEMAS | AUDIT-001/002/009/010, T05/T08/T11/T14 | Fuso histórico efetivo, compatibilidade de rollback e CDN da homologação |

## 15. Limitações e questões em aberto

- **Base e escala.** As refs remotas consultadas são as disponíveis localmente. A base do frontend é sustentada pelo histórico e merge base, sem consulta ao ambiente implantado. Auditoria sobre branch e árvore local. Sem medição de latência sob carga, estatísticas reais de volume ou sistema operacional do deploy em execução.
- **Ambiente e histórico.** Confirmar o fuso de armazenamento da base e a presença de `TRANSACTION_LEGACY_TIMEZONE` no executor antes de publicar. Confirmar se avulsas históricas devem ser apresentadas pelo dia UTC exibido na base ou dia local. A diferença de apresentação pode ser distinta do instante da gravação. AUDIT-010 e R08/R09.
- **Evidência integrada.** Houve navegador com fixture e API com PostgreSQL descartável, mas falta uma execução encadeada com UI, autenticação, API e banco em um mesmo ambiente de aceitação, cobrindo saída, reentrada, rede interrompida, duas operações simultâneas e rollback de aplicação. A semântica de foco, leitores de tela e telas estreitas precisa dessa verificação complementar. T15.
- **Publicação.** Rota direta com 200 no mock não prova política CloudFront/S3. Validação de homologação deve verificar URL direta e recarga, compatibilidade durante propagação do HTML, sobrevivência de abas anteriores e preservação da base e recibos. T16.
- **Natureza dos testes defensivos.** A retenção foi medida na store com dados sintéticos. Nem a sessão de outro usuário nem controles operacionais foram exercitados para reproduzir exposição. O bloqueador é a falha comprovada de isolamento de estado local e o caminho de consumo do cache após a troca.

## 16. Parecer técnico final

**REPROVADO**

A revisão solicitada dos arquivos e módulos afetados foi concluída. Os três impeditivos de alta confiança independem das verificações de homologação pendentes. Corrigir o contrato de convivência das versões, vincular a confirmação coletiva à mesma revisão usada na escrita e eliminar a retenção de cache privado na troca de sessão são condições para nova aprovação. Confirmar a conversão de timestamps em cópia representativa e executar os testes de contrato e de navegador da seção 13 antes da publicação. A implementação, os testes, a configuração do projeto e o estado do índice foram preservados.
