# Parcelamento no front-end

A implementação usa React Hook Form/Zod, os componentes visuais existentes, RTK Query e hooks de request com `handleRequest`, `sonner` e invalidação do dashboard.

## Fluxo

1. Em Nova transação, ativar **Parcelar transação**.
2. Informar quantidade, valor total e primeira data; revisar a prévia.
3. Salvar. Uma única requisição cria todo o grupo.
4. Nos cards, acessar **Parcela N de M** para ver totais original/atual e parcelas paginadas.
5. Na edição e exclusão, escolher somente esta parcela, esta e seguintes ou todas as existentes.
6. Conferir quantidade e total na confirmação. Em edição coletiva, valores e datas são preservados enquanto esses campos não forem alterados.

Uma edição coletiva aplica nome, descrição, tipo, origem e categorias do formulário a todas as parcelas selecionadas. O total original do grupo permanece histórico. Não há estado de pagamento.

Criações avulsas e parceladas usam `POST /transaction` com JSON. O formulário envia um UUID e o reutiliza ao repetir o mesmo pedido. Quando a API avisa que um cadastro idêntico foi concluído nos últimos 60 segundos, **Criar mesmo assim** reenvia o mesmo UUID com `confirmDuplicate: true`. Fechar ou recarregar a página encerra a tentativa mantida em memória pelo formulário.

## Organização

- Formulário e componentes de parcelamento em `src/components/Form/Transaction`.
- Detalhes em `src/screens/InstallmentGroup`, rota `/transaction/installments/:groupId`.
- Contratos e endpoints em `src/store/services/transaction`.
- Efeitos e requests em `src/store/requests/transaction`.
- Prévia, datas e seleção por escopo em `src/utils/installments.utils.ts`.
- Mutações invalidam `Transaction` e `DashboardService`/`Balance`.

## Validação

`pnpm build`, `pnpm lint` e `pnpm test`. Para executar apenas os testes de
parcelamento, use `pnpm test tests/installments.test.ts`.

Roteiro integrado: criar R$ 100 em três parcelas em 31/01; conferir 33,34/33,33/33,33 e fevereiro/março; editar só o nome em todas e verificar preservação dos valores; alterar duas parcelas; excluir a intermediária sem renumeração; conferir dashboard e estados de erro. Repetir em largura mobile e verificar navegação para datas futuras.

Publicar somente depois da migration e da API compatível. A API define o cronograma final e valida propriedade e consistência.
