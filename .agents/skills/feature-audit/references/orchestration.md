# Seleção e orquestração de especialistas

1. Em cada repositório, localize instruções de raiz e dos diretórios auditados. Confira o catálogo do host, a tabela de skills do projeto e os `SKILL.md` realmente disponíveis no escopo. Registre origem, caminho e área de aplicação. Uma menção em documentação não prova disponibilidade. Resolva nomes iguais pelo caminho e escopo.
2. Relacione os sinais no inventário aos critérios especializados. Antes de analisar uma unidade, leia integralmente os `SKILL.md` pertinentes àquela unidade e somente os recursos que eles exigirem para esse caso. Uma referência já lida pode ser reutilizada. Evite carregar simultaneamente especialidades alheias ao fluxo.
3. Registre qual especialista conduz cada critério e quais outras evidências o complementam. Exemplo financeiro: domínio estabelece a soma esperada, persistência verifica se as gravações são atômicas e testes demonstram o comportamento em falha. Uma mesma causa raiz pode atravessar os três.
4. Aplique a hierarquia de instruções da sessão e as regras de diretório no respectivo escopo. Em conflito, registre as fontes, a decisão e seu efeito. Use regras de edição, refatoração, teste ou deploy como critérios de inspeção dentro da auditoria de leitura. Nenhum especialista amplia permissões. Se um conflito permanecer materialmente irresolvido, prossiga nos pontos independentes e explicite a decisão pendente.
5. Quando uma especialidade faltar, registre a ausência e use os guias de pilares da etapa 5 e a validação de stack da etapa 6. Diferencie falta de especialista de falta de evidência. Marque a unidade como BLOQUEADO ou o pilar como NÃO VERIFICADO apenas quando a investigação em si estiver impedida.
6. Antes do parecer, confira as evidências entregues contra os arquivos e o estado auditado. Consolide locais, efeitos e pilares de uma mesma causa raiz sob um único ID. Registre skills, instruções e documentos realmente consultados na metodologia.

## Especialistas do frontend

Selecione as skills abaixo pela área auditada. Para uma mudança que também alcance a API, consulte o `AGENTS.md` do backend e use os especialistas daquele repositório para verificar sua parte do fluxo.

| Sinal de escopo | Skill local | Critério de sua responsabilidade |
| --- | --- | --- |
| Início de tarefa e instruções de diretório | `workflow-quality-gate` | Convenções e verificações do frontend |
| Limites entre tela, UI, estado e dados | `architecture-solid` | Direção de dependências e responsabilidade |
| TypeScript, JSX ou tipos | `clean-code-typescript` | Clareza e representação dos estados |
| Código ou estrutura do repositório frontend | `frontend-code-conventions` | Conformidade com regras, configurações e convenções locais em P02, P03 e P20 |
| Componentes, hooks, rotas ou estado local | `react-best-practices` | Estado, efeitos, navegação e renderização |
| Requisições, filtros, paginação ou mutações | `redux-rtk-query` | Chaves de cache, tags, invalidação e telas consumidoras |
| Formulários, dinheiro ou datas | `forms-zod` | Valores iniciais, validação, normalização e payload |
| Sessão, persistência no navegador ou configuração pública | `security` | Cookies, dados persistidos, XSS e variáveis Vite |
| Cenário de regressão ou execução de suíte | `testing` | Ambiente, nível de teste e efeito observável |
| Renderização, volume de requisições ou bundle | `performance` | Custo de execução e medições |
| Build Vite, CI ou publicação | `deployment-infrastructure` | Artefato, rotas da SPA e cache no S3 e CloudFront |
| Semântica, teclado, foco, mensagens ou gráficos | `accessibility` | Uso por teclado e tecnologias assistivas |
| Endpoint, formato de dados, erro HTTP ou mudança coordenada | `api-integration` | Contrato efetivo e compatibilidade entre versões do frontend e da API |
| Contrarrevisão e simplificação proposta | `refactoring-and-review` | Consumidores, regressão e proporcionalidade |

A `feature-audit` mantém o inventário entre repositórios, os 20 pilares, o estado das unidades, a contrarrevisão e o parecer único.
