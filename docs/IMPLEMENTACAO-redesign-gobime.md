# Implementação local — redesign público Gobime

Este relatório acompanha o PRD de redesign e registra a implementação incluída na atualização completa autorizada pelo cliente.

## O que foi preservado

- Hero com avaliação social, cinco backgrounds aprovados e controles manuais.
- Seis serviços e a explicação visual do funil dentro da seção de Serviços.
- Portfólio com carrossel horizontal infinito e acesso ao acervo no Behance.
- Quatro benefícios, dez depoimentos, mapeamento de estratégia, seis perguntas frequentes, contato e rodapé.
- Dados comerciais, preços, links, briefings e ações existentes.

## O que foi acrescentado ou refeito

- Sistema de tema dark/light com preferência persistente e controle no cabeçalho/menu.
- Catálogo de Sistemas com doze itens, busca, filtros, CTA de sistema sob medida e selo de conceito demonstrativo.
- Cinco imagens aprovadas do hero em WebP e quinze imagens editoriais exclusivas para serviços e softwares.
- Tipografia com agrupamento responsivo para evitar headlines com uma palavra isolada.
- Pausa, foco, visibilidade da aba e movimento reduzido nos movimentos automáticos.
- Página de Sistemas, página de Portfólio, hub de briefings e páginas públicas relacionadas com a mesma direção visual.

## Rotas públicas alteradas

/, /sistemas, /portfolio, /websiteseprecos, /pacotesatomicos, /paraparceiros, /pacotesparceiros, /apresentacao, /idealizador, /briefing, /briefing-sites, /briefing-sistem e /briefing-idvisual.

## Verificação realizada

- npm run typecheck: aprovado.
- npm run test:briefing-ui: aprovado anteriormente com 2 testes.
- npm run build: aprovado nas cinco etapas do Vinext após os últimos ajustes.
- Auditoria de títulos e overflow em 360, 390, 430, 768, 1024, 1280 e 1440 px, nos dois temas, sem falhas nas capturas finais das páginas revisadas.
- Capturas renderizadas foram salvas em output/qa-redesign/ para inspeção visual.

O lint geral do repositório ainda apresenta avisos e erros preexistentes em componentes fora deste recorte. Os componentes principais do redesign foram revisados individualmente; o build e o typecheck são os gates de entrega.

## Publicação

A publicação completa foi solicitada pelo cliente. O endereço, os dados persistentes e as regras de acesso do projeto existente são preservados no processo de atualização do Sites.
