# Adaptação Google Maps

Este diretório contém somente documentação e atribuição. A integração usa o servidor Sites/Cloudflare Workers existente e a persistência de jobs em D1. A coleta nativa por HTTP fica em `server/maps-direct.ts`, integrada separadamente. Não há engine Docker, VPS ou provider remoto obrigatório.

## Biblioteca e contrato

`lib/maps.ts` não importa Node, Cloudflare ou código de servidor. Pode ser usada nos comandos de domínio e na interface.

- `mapsSearchSchema`: objeto estrito; `niche` 2–100 e `region` 2–160 caracteres; `depth` inteiro 1–50 (padrão 5); `radius` inteiro 100–50.000 (padrão 10.000); `extractEmails` booleano (padrão false). Latitude −90…90 e longitude −180…180 são opcionais e precisam ser informadas juntas. A busca HTTP atual usa nicho e região como texto; manter esses campos no contrato não implica suporte a raio, geocodificação ou extração de e-mails nesse transporte.
- `mapsPlaceSchema`: valida todos os campos obrigatórios de `MapsPlace`, sem chaves extras. Limites: ID 320, placeId 256, nome/categoria 200, endereço 1.000, URLs 2.048 caracteres; até 10 e-mails de 200 caracteres; nota 0–5 ou null; avaliações inteiras 0–1.000.000.000. Telefones são normalizados; links impróprios viram strings vazias.
- `normalizeMapsPhone`: retorna `+E.164` ou vazio. Aceita fixos e celulares BR com DDD, com ou sem 55, tronco/carrier e ramal; preserva DDD 55. Números internacionais devem informar `+` ou `00` para evitar ambiguidade com DDDs brasileiros. A validação é estrutural, sem consulta a operadora.
- `mapsWhatsAppUrl`: gera `https://wa.me/<dígitos>` para um telefone estruturalmente válido; o link não confirma conta WhatsApp.
- `findMapsDuplicate`: prioriza nota exata `Google Maps ID: {placeId||id}` ou source explícito `Google Maps: <id>`, depois telefone normalizado e e-mail. Também compara nome normalizado e endereço registrado em nota `Endereço: ...` ou cidade/região presente no endereço do lugar. Endereço explícito divergente preserva filiais distintas. Não compara apenas website nem apenas nome.
- `safeHttpUrl`: aceita somente URLs absolutas HTTP(S), sem credenciais, controles ou barras invertidas. URLs Maps têm também validação de domínio e caminho Google Maps. Links recebidos não são buscados por esta biblioteca.

## CSV

`parseMapsCsv` aceita os cabeçalhos upstream (`title,phone,emails,website,category,address,review_rating,review_count,place_id,link`), os aliases `web_site`/`name` e o próprio export. Lê vírgulas ou ponto e vírgula, BOM UTF-8, CRLF/LF, aspas escapadas, campos com quebras de linha e e-mails em arrays JSON ou listas Go. Campos de texto são limitados e quebras internas são normalizadas para espaços. Formato inválido ou excesso de volume causa erro: máximo 4 MiB de UTF-8, 1.000 registros, 128 colunas e 16.384 caracteres por célula de entrada.

O `id` é o `placeId` quando disponível. Sem placeId, preserva o ID explícito do CSV ou calcula um hash determinístico de nome/endereço, sem crypto dependente de Node. Links Maps inválidos recebem um fallback Google construído com nome/endereço e placeId quando presente.

`mapsCsv` exporta com BOM, separador ponto e vírgula, CRLF e aspas em todas as células. Prefixa texto que poderia ser interpretado como fórmula com apóstrofo. O parser reconhece essa proteção ao reimportar. O export usa os mesmos limites de bytes e linhas.

O comando `maps.import`, integrado no domínio, limita a importação a 200 lugares por operação. O limite do parser CSV é independente desse limite de negócio.

## Referências da adaptação HTTP

O wrapper [google-maps-scraper-kit](https://github.com/vzbaggio/google-maps-scraper-kit) fornece a referência de compatibilidade CSV. O [fast-mode do gosom v1.18.1](https://github.com/gosom/google-maps-scraper/blob/v1.18.1/gmaps/searchjob.go) consulta HTTP e remove a primeira linha anti-XSSI; [multiple.go](https://github.com/gosom/google-maps-scraper/blob/v1.18.1/gmaps/multiple.go) interpreta arrays JSON por índices.

Esse caminho não inicia Chromium ou Firefox: [filerunner.go](https://github.com/gosom/google-maps-scraper/blob/v1.18.1/runner/filerunner/filerunner.go) seleciona `WithStealth("firefox")`, um [cliente HTTP com fingerprint TLS](https://github.com/gosom/scrapemate/blob/v1.4.0/docs/stealth.md). O parser é portável; esse transporte Go não é executado pelos Workers. A implementação nativa usa `fetch` e a prova HTTP própria do projeto. O formato público pode mudar e não entrega e-mails nesse caminho.

As licenças MIT completas das duas referências estão em [THIRD-PARTY-NOTICES.txt](./THIRD-PARTY-NOTICES.txt).

## Verificação

Na raiz de `plataforma`:

```powershell
node --experimental-strip-types --test tests/maps.test.ts
node --experimental-strip-types --test tests/maps.test.ts tests/maps-direct.test.ts tests/maps-import.test.ts
```

Os testes da biblioteca usam dados sintéticos e não fazem chamadas de rede.

