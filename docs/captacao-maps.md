# Captação no Google Maps

A área `/crm/captacao` encontra empresas por tipo de negócio e região, guarda o histórico no D1 e permite selecionar contatos para importar em Leads. Cada novo cadastro recebe uma oportunidade na etapa Novo. Os cadastros existentes, inclusive arquivados, excluídos e com restrição de contato, são preservados.

## Operação

1. Entre no CRM e abra **Captação no Maps**.
2. Informe um tipo de negócio e uma cidade/região, preferencialmente com UF. Escolha até 20, 60 ou 100 empresas.
3. Inicie a busca. A coleta avança em páginas enquanto essa área estiver aberta; buscas interrompidas podem ser retomadas pelo histórico durante até uma hora.
4. Revise os resultados, filtre empresas com telefone ou sem site, selecione as desejadas e importe para Leads. Não há envio automático de mensagens. O link de WhatsApp abre o número disponível; não verifica se há uma conta WhatsApp.
5. Exporte os resultados em CSV para Excel. CSVs compatíveis com o scraper de referência também podem ser carregados, revisados e importados.

O limite escolhido é um máximo, não uma promessa de quantidade ou de cobertura integral da região. O Google pode interpretar a região como área de relevância e exibir localidades próximas. Confira o endereço antes de abordar.

## Execução na hospedagem existente

O motor utiliza `fetch` do Cloudflare Worker, consultando o documento público do Maps e o endpoint de dados de pesquisa vinculado por ele. Não usa Docker, Chromium, VPS, API paga, chave Google nem coletor externo. O caminho HTTP preserva nome, categoria, endereço, telefone, site e avaliações quando disponibilizados. Não faz rastreamento de websites nem extração de e-mails; e-mails presentes em um CSV continuam disponíveis.

A tabela `gobime_maps_jobs` é acrescentada pela migração `0002_silly_ego.sql`. Não há alterações destrutivas nas tabelas existentes. Cada workspace tem somente uma busca ativa. Há limite de 30 buscas por hora, 100 resultados por busca e 200 registros por importação. Uma concessão temporária no D1 impede duas abas de processar a mesma página ao mesmo tempo.

O formato público do Google não é uma API contratada e pode mudar. Bloqueio, verificação, resposta desconhecida e indisponibilidade interrompem a busca com um aviso; resultados parciais permanecem consultáveis. Não há resolução automática de CAPTCHA nem retorno de contatos fictícios como se fossem resultados reais.

## Acesso e dados

As páginas e APIs da captação usam a mesma autenticação administrativa do CRM. As consultas são sempre vinculadas ao workspace autenticado. `GET /api/maps/:id` consulta, e `POST /api/maps/:id` processa uma página com verificação de origem. O navegador não escolhe hosts de coleta e não recebe cookies, tokens de terceiros ou credenciais de infraestrutura.

O comando `maps.import` valida o lote e deduplica pelo identificador do lugar, telefone normalizado, e-mail ou nome e endereço/região. Website compartilhado não é chave de deduplicação. A origem e o link do Maps ficam nas notas do cadastro. O CSV exportado neutraliza fórmulas e contém BOM UTF-8.

## Verificação

```powershell
npm test
npm run test:maps-ui
npm run typecheck
npm run build
npm run test:maps-integration
```

Os testes de integração usam o Worker compilado com D1/R2 efêmeros e respostas Google sintéticas. Não alteram o banco local do proprietário nem a base publicada. A prova de rede real deve ser feita separadamente, pois disponibilidade e bloqueios dependem do ambiente de execução.

Compatibilidade e atribuição do código de referência: [adaptação](../infra/maps-scraper/README.md) e [licenças MIT](../infra/maps-scraper/THIRD-PARTY-NOTICES.txt).
