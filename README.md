# Gobime — Site e CRM

O site público e o CRM agora são executados neste projeto. Acesse `/` para o site, `/login` para entrar e `/crm/briefings` para analisar os formulários recebidos.

Plataforma privada de gestão comercial e operacional da Gobime. Reúne prospecção, leads, clientes, vendas, projetos, financeiro, agenda, estrutura digital e biblioteca de copywriting.

## Execução

Requer Node.js 24 LTS e npm. No Windows, abra `iniciar-gobime.cmd` na raiz do repositório para preparar o banco local e iniciar o servidor.

```sh
npm ci
npm run db:local
npm run dev
npm test
npm run test:ui
npm run typecheck
npm run lint
npm run build
npm run test:integration
```

## Dados e acesso

A aplicação usa D1 para registros e R2 para anexos. Na execução local, os dados ativos ficam em `.wrangler/state`. O primeiro acesso em `/login` permite criar o único administrador no servidor de desenvolvimento local. Em produção, essa configuração exige um segredo no servidor. As rotas administrativas exigem autenticação; as páginas públicas e o recebimento de briefings permitem visitantes anônimos. Para habilitar o acesso opcional pela conta do ChatGPT no Sites, defina o e-mail autorizado em `GOBIME_ADMIN_EMAIL` e habilite `GOBIME_TRUST_SITES_AUTH` no ambiente do servidor. Fora do Sites, mantenha essa opção desativada e use o login por senha.

O repositório inclui as migrações. Os dados de produção, anexos e credenciais ficam fora do Git. O servidor hospedado aplica as mesmas regras de domínio e usa revisão otimista e chaves de idempotência para evitar duplicações.

## Fluxos principais

- Um lead pode receber oportunidades e interações sem perder seu histórico ao virar cliente.
- Fechar uma oportunidade cria venda, parcelas, tarefas e projeto no Kanban em uma única operação.
- Vendas aceitam recorrência mensal; o MRR soma apenas contratos recorrentes ativos.
- Recebimentos aceitam baixa detalhada, parcial e uma baixa rápida do saldo total por Pix.
- Projetos passam por sete etapas e respeitam contrato, entrada, aprovações e tarefas obrigatórias.
- A Agenda salva reuniões ligadas a leads ou clientes e abre um evento preenchido no Google Agenda.
- A área Copywriting mantém scripts editáveis, personalização por negócio e prompts prontos.
- Perfis de Instagram abrem pelo cadastro do lead; a conexão futura com a API da Meta está indicada nas configurações e dependerá de credenciais OAuth da Gobime.

## Validação

As regras comerciais e financeiras têm testes automatizados. Os testes de interface cobrem abertura e fechamento repetido de janelas, troca entre ficha e edição, movimentação de projetos e temas claro/escuro. O build hospedado gera um Worker compatível com a infraestrutura do Sites, junto com a migração do banco.

## Revisão do painel

O workspace usa superfícies neutras nos temas claro e escuro. A visão geral permite selecionar o mês financeiro e o intervalo do gráfico; os indicadores operacionais mostram a situação atual. Prospecção usa uma fila comum ao painel e às notificações, sem duplicar contatos entre cadência e acompanhamento. Vendas mostram recebimentos líquidos, parcelas acionáveis e o andamento do contrato, produção e entrega. Projetos entregues mostram 100%, mesmo sem checklist.

A integração valida os três tipos de briefing, autenticação, consentimento, reenvio, conflitos de edição e envios simultâneos. Os testes usam dados fictícios em um banco temporário separado do workspace do proprietário.
