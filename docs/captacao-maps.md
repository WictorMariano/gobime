# Captação no Google Maps

A área `/crm/captacao` encontra empresas por tipo de negócio e região, guarda o histórico no D1 e permite selecionar contatos para importar em Leads. Cada novo cadastro recebe uma oportunidade na etapa Novo. Os cadastros existentes, inclusive arquivados, excluídos e com restrição de contato, são preservados.

## Operação

1. Entre no CRM e expanda **Captação no Maps** na lateral. **Painel de captação** (`/crm/captacao`) reúne buscas, indicadores, tabela e histórico. **Mapa** (`/crm/captacao-mapa`) abre uma tela própria com os estabelecimentos à esquerda e a área geográfica ocupando o restante do espaço.
2. Informe até cinco tipos de negócio separados por vírgulas e uma cidade/região, preferencialmente com UF. Escolha até 20, 60, 120 ou 200 empresas. Buscas antigas com limite de 100 continuam disponíveis.
3. Em **Opções da busca e área no mapa**, escolha português, inglês ou espanhol, raio de 100 a 50.000 metros e, opcionalmente, tempo de 30 a 600 segundos. Defina o centro no mapa ou informe latitude e longitude juntas; sem centro explícito, a coleta usa o centro da região retornado pelo Google.
4. Inicie a busca. A coleta avança em páginas enquanto essa área estiver aberta; buscas interrompidas podem ser retomadas pelo histórico durante até uma hora, respeitando o limite de tempo escolhido desde a criação, inclusive na extração de e-mails. Resultados parciais são preservados.
5. Os links **Mapa** e **Painel** preservam a busca escolhida. No Mapa, selecione uma busca salva, revise os estabelecimentos, filtre contatos com telefone ou sem site e importe para Leads. O enquadramento inclui a área da busca e as coordenadas reais dos estabelecimentos. Buscas antigas passam por recuperação de localizações: a consulta pública original é repetida e apenas coordenadas correspondentes aos mesmos identificadores são acrescentadas; os contatos originais permanecem intactos. Contatos não localizados e CSVs sem coordenadas continuam disponíveis na lista. Não há envio automático de mensagens. O link de WhatsApp abre o número disponível; não verifica se há uma conta WhatsApp.
6. Exporte os resultados em CSV para Excel. CSVs compatíveis com o scraper de referência também podem ser carregados, revisados e importados.

O limite escolhido é um máximo, não uma promessa de quantidade ou de cobertura integral da região. A coleta mantém somente empresas com coordenadas válidas dentro do raio e informa quantas ficaram fora ou sem localização. Alterar o raio ou centro vale para uma nova busca. Confira o endereço antes de abordar.

## Execução na hospedagem existente

O motor utiliza `fetch` do Cloudflare Worker, consultando o documento público do Maps e o endpoint de dados de pesquisa vinculado por ele. Não usa Docker, Chromium, VPS, API paga, chave Google nem coletor externo. O caminho HTTP preserva nome, categoria, endereço, telefone, site, avaliações e coordenadas quando disponibilizados.

Com **Extrair e-mails públicos dos sites** habilitado, uma etapa posterior consulta até dois sites por atualização, valida DNS e destinos públicos e extrai os e-mails disponíveis no HTML. O cursor e os contatos já enriquecidos são persistidos para retomar sem repetir os sites processados. Sites bloqueados ou indisponíveis são ignorados e contabilizados; não há garantia de encontrar e-mails. E-mails presentes em CSV continuam disponíveis.

A tabela `gobime_maps_jobs` é acrescentada pela migração `0002_silly_ego.sql`. Não há alterações destrutivas nas tabelas existentes. Cada workspace tem somente uma busca ativa. Há limite de 30 buscas por hora, 200 resultados por busca e 200 registros por importação. A API aceita `depth` inteiro de 1 a 10 (até `depth × 20` resultados), `radius` inteiro de 100 a 50.000, `extractEmails` booleano, `language` opcional (`pt`, `en`, `es`), `maxTime` opcional de 30 a 600 segundos e coordenadas opcionais em par. O orçamento de páginas considera pelo menos uma página por termo e distribui resultados entre os termos. Uma concessão temporária no D1 impede duas abas de processar a mesma página ao mesmo tempo.

O formato público do Google não é uma API contratada e pode mudar. Bloqueio, verificação, resposta desconhecida e indisponibilidade interrompem a busca com um aviso; resultados parciais permanecem consultáveis. Não há resolução automática de CAPTCHA nem retorno de contatos fictícios como se fossem resultados reais.

## Acesso e dados

As páginas e APIs da captação usam a mesma autenticação administrativa do CRM. As consultas são sempre vinculadas ao workspace autenticado. `GET /api/maps/:id` consulta, e `POST /api/maps/:id` avança uma página ou um lote de e-mails com verificação de origem. O navegador não escolhe endpoints de coleta e não recebe cookies, tokens de terceiros ou credenciais de infraestrutura.

O comando `maps.import` valida o lote e deduplica pelo identificador do lugar, telefone normalizado, e-mail ou nome e endereço/região. Website compartilhado não é chave de deduplicação. A origem e o link do Maps ficam nas notas do cadastro. O CSV exportado neutraliza fórmulas e contém BOM UTF-8.

## Verificação

```powershell
npm run test:maps-ui
npm run test:maps-integration
```

Execute a integração somente após o responsável pelo build confirmar que o Worker compilado está pronto. A suíte usa esse build com D1/R2 efêmeros e intercepta todas as saídas de rede, incluindo Google, DNS e sites sintéticos, sem fallback para rede real. Não altera o banco local do proprietário nem a base publicada e não requer novo build durante a verificação.

A integração cobre autenticação, origem, idempotência, importação, limites e flags avançadas, centro do viewport, filtro por raio e retomada do cursor de e-mails após recarregar o Worker. O smoke de UI verifica Mapa/Painel com seleção preservada e o request com raio, centro, idioma, tempo e extração habilitados. O JSDOM não carrega recursos externos e o `fetch` da UI aceita somente as rotas locais simuladas.

Compatibilidade e atribuição do código de referência: [adaptação](../infra/maps-scraper/README.md) e [licenças MIT](../infra/maps-scraper/THIRD-PARTY-NOTICES.txt).
