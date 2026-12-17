# Gobime — PRD da experiência pública 4.0

**Data:** 4 de outubro de 2026  
**Status:** proposta de direção e especificação para implementação; aprovação estética do cliente pendente.  
**Escopo:** reconstrução da página inicial, catálogo de sistemas, página própria de portfólio e aplicação da identidade às demais páginas públicas.  
**Entrega esperada:** uma experiência de marca com imagens protagonistas, duas aparências completas, navegação clara e caminhos comerciais funcionais.

Este documento substitui a direção visual anterior para a nova implementação. A existência de um item no PRD não significa que ele já foi construído, testado ou aprovado. O registro de evidências ao final distingue essas etapas.

## 1. O que precisa mudar

A Gobime cria sites, sistemas, automações e produtos digitais. Seu site precisa transmitir a mesma ambição visual e capacidade de execução que a empresa pretende vender. A tentativa anterior reduziu essa apresentação a pequenos painéis artificiais, repetição de caixas e aplicações excessivas do verde. Isso prejudicou a hierarquia, apagou a personalidade dos produtos e afastou a página da referência visual original entregue pelo cliente.

A nova direção concentra o impacto na imagem, na composição e na qualidade dos detalhes. O símbolo verde da Gobime passa a conviver com cromo, vidro, grafite, porcelana e reflexos de outras cores. O conteúdo explica o que a empresa entrega e leva o visitante a uma ação concreta.

O cliente autorizou nomes conceituais e imagens simbólicas para ampliar a apresentação do catálogo. Essa liberdade deve produzir uma experiência visual forte sem apresentar conceitos como capturas reais de produtos em operação.

## 2. Resultado para o visitante

Em uma primeira leitura, o visitante precisa conseguir responder:

- A Gobime cria o quê? Sites, softwares e automações para empresas.
- Há algo adequado à minha empresa? O catálogo organiza soluções por setor e necessidade.
- Como posso avaliar o trabalho? Imagens de projetos existentes e uma página de portfólio.
- Posso pedir algo específico? Há um caminho direto para desenvolvimento sob medida.
- Qual é o próximo passo? Conhecer um produto, explorar um projeto ou conversar sobre uma necessidade.

O objetivo comercial é gerar conversas contextualizadas. O site deve carregar o assunto escolhido para o formulário ou para a mensagem de contato. O visitante não deve precisar repetir qual produto acabou de selecionar.

## 3. Ideia criativa: uma nova dimensão

**Frase central da hero:**

> Seu negócio.  
> Em uma nova dimensão.

**Texto de apoio:**

> Sites que apresentam sua marca. Softwares que organizam sua operação. Automações que abrem espaço para crescer. A Gobime transforma o próximo passo do seu negócio em uma experiência digital feita para acontecer.

**Ação principal:** “Explorar nossas soluções”.  
**Ação secundária:** “Conversar sobre meu projeto”.

A dimensão é expressa por uma escultura original inspirada no símbolo Gobime: cromo, vidro espesso, volume, iluminação de estúdio e reflexos controlados. A forma é reconhecível como parte da marca. Ela não contém números comerciais, telas simuladas ou promessas de desempenho.

A cena tem presença suficiente para sustentar a primeira dobra. A qualidade da composição deve continuar evidente em uma captura estática; o movimento acrescenta profundidade.

## 4. Sistema visual

### Paleta principal

| Cor | Valor | Papel |
| --- | --- | --- |
| Verde Gobime | `#60F840` | Identidade, ação principal, foco e pequenos reflexos da escultura |
| Grafite | `#101114` | Fundo escuro, texto principal na versão clara, profundidade |
| Porcelana | `#F4F3EF` | Fundo claro e texto principal na versão escura |
| Prata | `#CAD0D8` | Metal, detalhes, superfícies secundárias e transições |
| Lilás | `#B4A7E8` | Reflexos frios, arte e diferenciação pontual |
| Champagne | `#D8C5A6` | Reflexos quentes e contraste material com o cromo |

Essas seis cores definem a identidade da Gobime. Cores próprias dos produtos, como o laranja do Click Épico, continuam visíveis em suas imagens e apresentações. A página não deve receber um filtro verde uniforme.

Distribuição de referência: aproximadamente 70–80% de superfícies neutras; 15–25% de imagens e materiais; verde concentrado em marca, ação e sinalização. São proporções de direção de arte, não percentuais a impor mecanicamente ao CSS.

### Dark e light

**Dark:** base grafite, texto porcelana, vidro com transparência moderada, reflexos prata/lilás/champagne. O verde deve aparecer luminoso sem contaminar todos os fundos.

**Light:** base porcelana, texto grafite, vidro mais leitoso, sombras naturais e prata mais discreta. A imagem hero recebe uma composição ou enquadramento que se integre ao fundo claro; uma grande caixa preta colada sobre o fundo claro reprova a versão.

O controle de tema deve ter nome acessível, estado identificável e preferência persistida. A escolha do visitante prevalece sobre a preferência do sistema. Na primeira visita, a preferência do sistema pode definir a aparência inicial; a implementação precisa evitar um flash do tema oposto.

O verde claro não serve como texto pequeno sobre porcelana. Nessas situações usar grafite; em botões verdes usar texto grafite. Gráficos, logotipos e screenshots mantêm suas cores de origem. Formulários, menus, estados de erro, diálogos e rodapé participam dos dois temas.

### Tipografia

Usar no máximo duas famílias. A primeira implementação deve explorar uma sans de desenho expressivo para títulos, com pesos 500–600, e uma sans de leitura clara no corpo. Família proposta para títulos: **Manrope**; corpo: **Inter** ou a família já carregada no projeto quando sua qualidade de leitura for equivalente. Fontes devem ser hospedadas ou carregadas de forma compatível com o projeto, sem bloqueio de renderização desnecessário.

- Hero desktop: 76–100 px, entrelinha 0,98–1,06, largura suficiente para três linhas deliberadas.
- Títulos de seção: 44–64 px; mobile: 32–42 px.
- Corpo principal: 17–20 px, entrelinha 1,5–1,7.
- Corpo de apoio: mínimo de 15 px para conteúdo relevante.
- Comprimento de leitura: preferencialmente 45–68 caracteres por linha.

O título hero funciona como uma composição inteira. Evitar uma palavra verde destacada automaticamente, caixa alta espaçada antes de cada título, rótulos ornamentais, textos monoespaçados decorativos e numeração sem sequência real.

### Superfícies e vidro

O vidro aparece onde há sobreposição: navegação flutuante, controles de imagem, uma legenda contextual ou uma camada sobre a arte. Seus limites precisam ser perceptíveis nos dois temas. Manter fundo suficientemente opaco para leitura sobre imagens complexas.

O conteúdo longo utiliza superfícies legíveis. Evitar usar o mesmo card arredondado, a mesma sombra e a mesma borda em todos os blocos. Linhas são reservadas para delimitação funcional de campos, tabelas e controles; nenhum traço decorativo aparece antes de títulos.

## 5. Composição da página inicial

### Mapa da experiência

```text
┌────────────────────────────────────────────────────────────────────┐
│ Gobime        Soluções   Sistemas   Portfólio      Tema   Conversar │
│                                                                    │
│ Seu negócio.                  Escultura Gobime em cromo e vidro     │
│ Em uma nova dimensão.         imagem dominante, com profundidade   │
│                                                                    │
│ Texto concreto sobre                                              │
│ sites, software e automações.                                      │
│ [Explorar soluções] [Conversar]                                    │
└────────────────────────────────────────────────────────────────────┘
       Uma frase de transição, com amplo espaço de leitura
┌────────────────────────────────────────────────────────────────────┐
│ Software para o mundo real.       Cena ampla + produto em destaque │
│ Catálogo visual por setores, com imagens distintas e nomes claros  │
│ [Explorar todos os sistemas]     [Preciso de algo sob medida]       │
└────────────────────────────────────────────────────────────────────┘
┌────────────────────────────────────────────────────────────────────┐
│ Projetos que você pode explorar.           [Ver portfólio completo]│
│ ← imagem real   imagem real   imagem real   imagem real → infinito │
└────────────────────────────────────────────────────────────────────┘
┌────────────────────────────────────────────────────────────────────┐
│ Sua empresa tem um jeito próprio de funcionar.                      │
│ Uma composição de imagem + narrativa curta sobre sistemas à medida │
│ [Desenhar meu sistema]                                             │
└────────────────────────────────────────────────────────────────────┘
│ Presença digital / vendas / operação: caminhos claros para serviços│
│ Perguntas úteis                                                    │
│ Vamos dar forma ao próximo passo?          [Conversar com a Gobime] │
│ Rodapé com navegação completa e contato                             │
```

### Hero: grande imagem, mensagem precisa

Na largura de 1440 px, trabalhar com área útil próxima de 1280–1360 px. A imagem ocupa aproximadamente 58–62% da composição; texto e ações ocupam o restante. A escultura pode atravessar o limite imaginário de sua coluna para produzir profundidade, mas não encobre título ou ação.

A primeira dobra deve mostrar a oferta, pelo menos uma ação e a parte reconhecível do símbolo. A imagem não pode parecer uma miniatura dentro de um card. Meta inicial de altura: 760–900 px incluindo cabeçalho, ajustada ao conteúdo real.

No mobile, título e apoio vêm primeiro, seguidos pela imagem ampla. Reduzir texto de apoio se necessário sem esconder a oferta. Os botões podem ocupar toda a largura. A escultura deve continuar reconhecível em 390 px, com corte próprio e sem depender da extremidade cortada do desktop.

### Transição: a proposta em uma frase

> Da primeira impressão à rotina da sua equipe, cada experiência pode trabalhar melhor pelo seu negócio.

Esse trecho liga a expressão de marca ao catálogo. Deve ser curto e receber espaço. Não adicionar estatísticas, selos ou uma linha de chips embaixo.

### Sistemas: um catálogo com personalidades

**Título:** “Software para o mundo real.”

**Apoio:** “Mais de 10 soluções para diferentes rotinas de negócio. Encontre o ponto de partida para o seu setor — ou crie com a Gobime o sistema que a sua operação pede.”

A quantidade é informação fornecida pelo cliente. Não adicionar número de usuários, faturamento gerado, disponibilidade, integrações ou recursos específicos sem confirmação.

Composição da home: um destaque visual grande e um conjunto menor de imagens de setores. Usar assimetria e variação de escala. Evitar doze caixas idênticas com o mesmo painel e apenas uma troca de cor. A home apresenta uma seleção; `/sistemas` permite explorar o conjunto completo.

As imagens simbólicas podem mostrar objetos, ambientes e materiais associados a cada setor. São ilustrações da solução, não screenshots. Quando houver uma captura real, ela deve ser apresentada com qualidade suficiente para reconhecer o produto.

**Ação de catálogo:** “Explorar todos os sistemas”.  
**Ação de necessidade específica:** “Preciso de um sistema sob medida”.

### Portfólio: trabalho existente como prova

**Título:** “Projetos que você pode explorar.”

**Apoio:** “Marcas, serviços e operações com desafios diferentes. Conheça algumas experiências que ganharam forma com a Gobime.”

Preservar o carrossel horizontal infinito solicitado pelo cliente. Utilizar imagens reais já existentes, com legendas curtas e suficientemente legíveis. O movimento deve ser lento e contínuo; pausar durante hover ou foco, oferecer pausa explícita e respeitar redução de movimento. Em tela pequena, permitir arraste/rolagem horizontal natural.

O clique em projeto deve abrir conteúdo coerente com o item. Não direcionar todos os projetos para `#contato` sob o rótulo “Ver projeto”. Usar um detalhe na página de portfólio, um diálogo legível ou o endereço real quando confirmado.

**Ação principal:** “Ver portfólio completo”, levando a `/portfolio`.  
**Ação complementar na página completa:** “Mais trabalhos no Behance”, preservando o endereço existente do autor.

### Desenvolvimento sob medida

**Título:** “Sua empresa tem um jeito próprio de funcionar.”

**Apoio:** “Quando as ferramentas prontas deixam parte do trabalho de fora, desenhamos um sistema a partir da sua operação. Conectamos processos, pessoas e informações em uma experiência feita para a sua equipe.”

Usar uma composição ampla de imagem com texto, diferente da seção de catálogo. Explicar o caminho em linguagem simples: entender a rotina, definir prioridades, construir e evoluir. Esses passos podem ser apresentados como texto curto; não precisam virar uma coleção de números e ícones.

**Ação:** “Desenhar meu sistema”, levando ao briefing de sistemas.

### Serviços e públicos

Trocar o seletor genérico de objetivos por três caminhos claros, com imagens ou áreas de leitura de tamanhos distintos:

- **Presença que comunica valor:** site institucional, identidade e páginas que apresentam a empresa. Ação: “Planejar meu site”.
- **Uma oferta pronta para ser entendida:** páginas de venda e estrutura de comunicação. Ação: “Conhecer as soluções para vendas”.
- **Uma operação mais conectada:** produtos, sistemas e automações. Ação: “Encontrar minha solução”.

A função é ajudar a escolha. Cada caminho deve levar à página apropriada já existente. Não duplicar o catálogo inteiro dentro dessa seção.

### Perguntas e fechamento

FAQ com respostas concretas: como começa um projeto; solução pronta versus personalizada; escopo e orçamento; suporte; reformulação de um site existente. Preservar informações comerciais confirmadas. O acordeão deve funcionar por teclado e indicar seu estado.

**Título de fechamento:** “Vamos dar forma ao próximo passo?”

**Apoio:** “Conte o que você quer criar ou o que precisa funcionar melhor. A conversa começa pelo seu negócio.”

**Ação:** “Conversar com a Gobime”. Contato secundário pode oferecer briefing. Evitar prometer orçamento imediato, prazo fixo ou resultado comercial que não faça parte da operação.

## 6. Catálogo de produtos

| Nome | Setor / propósito | Condição editorial | Direção de imagem |
| --- | --- | --- | --- |
| Click Épico | Salões, barbearias e serviços de beleza | Nome fornecido pelo cliente; há imagens reais no repositório | Laranja, creme, beleza e detalhes da interface real |
| Teseu | CRM de atendimento | Nome fornecido pelo cliente; identidade visual ainda precisa ser confirmada | Conversação e organização; arte simbólica identificada |
| Ordem Flow | Restaurantes e cardápio online | Nome fornecido pelo cliente | Gastronomia e serviço; arte simbólica identificada |
| BaseEpica | Conteúdo com inteligência artificial | Nome fornecido pelo cliente | Composição criativa de imagem, conteúdo e materiais |
| Vitra | Clínicas | Nome conceitual autorizado | Vidro translúcido, precisão, cuidado e luz suave |
| Vértice | Concessionárias | Nome conceitual autorizado | Metal, superfície automotiva e profundidade |
| Pata | Pet shops | Nome conceitual autorizado | Animal ou objeto reconhecível, textura e calor |
| Torque | Oficinas mecânicas | Nome conceitual autorizado | Engenharia, peças e acabamento metálico |
| Axial | Manutenção de equipamentos | Nome conceitual autorizado | Equipamento e componentes industriais organizados |
| Pulso | Varejo | Nome conceitual autorizado | Produtos, composição comercial e movimento |
| Classe | Educação | Nome conceitual autorizado | Materiais de estudo, espaço e clareza |
| Nexo | Empresas de serviços | Nome conceitual autorizado | Conexão entre trabalho, agenda e entregas |

Nomes conceituais precisam receber uma indicação discreta e próxima: “Nome conceitual para esta apresentação”. A arte simbólica deve ser identificada como “Imagem conceitual” quando puder ser confundida com um produto real. Essa informação pode constar da legenda do conjunto quando a associação for inequívoca. Não transformar a indicação em uma faixa promocional.

Os nomes novos não representam validação de marca, domínio ou disponibilidade comercial. O catálogo não deve vender planos, aceitar pagamento nem declarar recursos detalhados desses conceitos. Sua ação é “Conversar sobre esta solução”, com o setor preenchido no contato.

### Página `/sistemas`

Abrir com uma imagem ampla de coleção e o título “Encontre o software para o próximo momento do seu negócio.” Abaixo, apresentar os produtos com composição visual consistente e imagens individuais. Oferecer navegação por setor apenas se ela facilitar a seleção; os controles devem ter uma função real, não servir de chips decorativos.

A seleção de um produto precisa mostrar nome, setor, explicação curta e ação. Produtos com URL confirmada podem abrir o endereço externo em contexto identificável. Os demais conduzem a uma conversa sobre a solução. Encerrar com desenvolvimento sob medida.

### Página `/portfolio`

Abrir com “Diferentes negócios. Trabalho que você pode ver.” Mostrar projetos em uma grade editorial com variação de escala, imagens de boa resolução e nome/escopo legíveis. O visitante deve conseguir examinar a imagem em tamanho útil. Uma descrição de projeto deve afirmar apenas o que é confirmado pelo acervo.

Priorizar Noxglobal, Click Épico, CAL, TALC e demais projetos existentes. Não inventar resultados quantitativos. Preservar crédito e navegação para o portfólio externo.

## 7. Imagem e originalidade

A escultura Gobime criada para esta direção é arte original gerada para a marca. Ela é uma representação expressiva, sem alegar ser uma interface funcional. As artes dos setores podem usar o mesmo padrão de iluminação e acabamento, com objetos e cores distintos.

O acervo de projetos existentes é a fonte de prova visual. Apple e Mercedes-Benz orientam escolhas de hierarquia, materialidade e acabamento; suas fotos, interfaces, logotipos e slogans não entram no site da Gobime.

### Acervo confirmado

- `site/imagens gerais/heroLayoutgobime.png`: referência original de profundidade, vidro e perspectiva; contém texto e métricas sintéticas, portanto não deve servir como prova comercial.
- `public/portfolio/noxglobal.png` e `public/portfolio/cal-camara-arbitral.png`: cenas de laptop com os projetos, úteis em destaques.
- `public/portfolio/sites/*.webp`: capturas reais para carrossel e portfólio.
- `public/portfolio/sites/click-epico.webp`: referência concreta da identidade laranja/creme do produto.
- `site/img sistemas/7.png`: tela do ClickEpico; verificar dados antes de exposição pública.
- `site/img sistemas/8.png`: tela identificada como CardEpico; não relabelar como Ordem Flow sem confirmação.
- `site/img sistemas/9.png`: painel CAL com dados de pedidos; não usar publicamente sem tratamento dos dados.

Evitar a imagem genérica de ERP com marca “Finorcix” em `public/services/sistemas-web.png` como se fosse um produto próprio.

## 8. Movimento e comportamento

| Momento | Movimento proposto | Limite / alternativa |
| --- | --- | --- |
| Entrada da hero | Imagem entra com mudança curta de escala e opacidade; texto aparece como bloco | 700–1000 ms; sem digitar cada palavra |
| Profundidade da escultura | Deslocamento discreto e perspectiva em resposta ao ponteiro | 4–8 px e até 2 graus; desativar em toque e redução de movimento |
| Rolagem da hero | Pequena mudança de posição da imagem, se fluida | Até 24 px; sem bloquear rolagem ou fixar a tela à força |
| Produtos | Resposta à seleção revela imagem e contexto | 250–450 ms; mudança de estado sempre compreensível |
| Portfólio | Deslocamento contínuo e lento da faixa | Pausa, foco, toque e redução de movimento suportados |
| Tema | Troca breve de cores/superfícies | 150–250 ms; não animar blur em toda a página |
| Conteúdo secundário | Aparição só quando ajudar a leitura | Evitar aplicar o mesmo fade/slide a todas as seções |

Usar transform e opacity para as animações principais. Não animar dimensões que provoquem recálculo contínuo do layout. Desligar trabalho de animação fora da viewport. O vidro deve evitar grandes camadas de blur sobrepostas; medir fluidez em dispositivo modesto antes de aumentar efeitos.

Vídeo de apresentação é uma evolução possível quando houver material real. Até lá, não exibir um botão “Assistir ao vídeo” que abre uma sequência diferente do que foi prometido. Uma apresentação animada deve ser chamada de apresentação.

## 9. Páginas públicas no escopo

O repositório possui 12 rotas públicas existentes. A criação de `/portfolio` amplia o escopo para 13 páginas.

| Rota | Tratamento previsto |
| --- | --- |
| `/` | Reconstrução completa da composição, imagens, copy e narrativa |
| `/sistemas` | Novo catálogo com 12 apresentações, setores e caminho sob medida |
| `/portfolio` | Nova página dedicada aos projetos existentes |
| `/websiteseprecos` | Identidade, tema, hierarquia de ofertas e imagens; preservar valores confirmados |
| `/pacotesatomicos` | Identidade, tema e apresentação das ofertas; preservar conteúdo comercial válido |
| `/paraparceiros` | Apresentação editorial da parceria e ação principal clara |
| `/pacotesparceiros` | Legibilidade de pacotes, condições e contratação nos dois temas |
| `/apresentacao` | Aplicação da direção visual à apresentação pública |
| `/idealizador` | Consistência de tema e controles, mantendo a função da ferramenta |
| `/briefing` | Entrada dos briefings, hierarquia e tema |
| `/briefing-sites` | Formulário legível, foco, erros e sucesso nos dois temas |
| `/briefing-sistem` | Formulário legível e contexto de desenvolvimento sob medida |
| `/briefing-idvisual` | Formulário legível e coerência com a apresentação da marca |

O sistema interno não faz parte desta reconstrução pública. A identidade pode dialogar com ele por logotipo, vocabulário e qualidade de componentes. Autenticação, armazenamento, rotas administrativas e lógica de negócio precisam continuar funcionais.

## 10. Critérios técnicos e de experiência

- Nenhuma rolagem horizontal involuntária a 390, 768 e 1440 px; a faixa de portfólio tem rolagem intencional.
- Imagens com dimensões reservadas, alternativas textuais adequadas e carregamento progressivo. A arte principal recebe prioridade; imagens abaixo da dobra usam lazy loading.
- Imagens grandes exportadas em formato moderno e tamanho compatível com a exibição. Definir variantes desktop/mobile quando o corte mudar.
- Contraste mínimo de 4,5:1 para texto comum e 3:1 para texto grande; estados interativos claramente visíveis.
- Todos os controles operáveis por teclado; foco sempre visível. Diálogos com fechamento e retorno de foco coerentes.
- Preferência de movimento reduzido desativa movimento automático sem retirar conteúdo.
- Mudança de tema preservada entre as rotas e sem afetar indevidamente o painel interno.
- Formulários preservam validação, envio, mensagens de erro e sucesso existentes.
- Links e botões levam ao destino descrito. URLs ainda não confirmadas usam conversa contextual, sem inventar endereços.
- Meta inicial de LCP abaixo de 2,5 s e CLS abaixo de 0,1 em condições documentadas. Essas metas exigem medição; build aprovado não equivale a desempenho aprovado.

## 11. Sequência de implementação e revisão

1. Consolidar tokens, tipografia, shell público e alternância de tema.
2. Construir a hero com a arte original; examinar captura estática desktop e mobile antes de propagar a estética.
3. Construir sistemas com imagens e composições distintas; rotular conceitos.
4. Preservar e refinar o carrossel, criando a página de portfólio.
5. Reorganizar serviços, desenvolvimento sob medida, FAQ e contato.
6. Aplicar a identidade às demais rotas públicas, preservando suas funções.
7. Verificar comportamento, acessibilidade, imagens, links e responsividade.
8. Fazer crítica visual comparando resultado e critérios deste documento. Registrar problemas encontrados e corrigidos.
9. Entregar a lista exata de páginas alteradas e os limites reais de validação.

## 12. Rubrica de qualidade estética

Avaliar cada dimensão em 0–4: ausente, fraca, parcial, consistente, forte. A pontuação organiza a crítica; não substitui a preferência do cliente.

| Dimensão | Evidência de uma execução forte |
| --- | --- |
| Hero | Escultura protagonista, marca reconhecível, título legível e oferta compreensível na primeira dobra |
| Imagens | Boa resolução, direção de luz/material, cortes intencionais, proporção relevante na página |
| Tipografia | Linhas deliberadas, hierarquia clara, leitura confortável e ausência de rótulos ornamentais |
| Paleta | Verde coerente com a marca, neutros dominantes e presença perceptível de outras cores |
| Ritmo | Hero, catálogo e portfólio têm composições próprias; espaçamento conduz a leitura |
| Produtos | Personalidades distinguíveis, propósito compreensível e conceitos identificados |
| Movimento | Poucos momentos bem executados, resposta previsível e fluidez |
| Dark/light | Duas aparências completas, com imagens integradas, contraste e estados resolvidos |
| Mobile | Composição redesenhada para tela curta, sem cortes acidentais ou texto espremido |
| Conversão | Próximo passo claro, destinos corretos e contato contextualizado |

Meta para revisão interna: ao menos 3 em todas as dimensões e 4 em hero, imagens e ritmo. Se a avaliação não atingir esses níveis, registrar a revisão necessária. Não chamar o resultado de “aprovado” sem avaliação efetiva do cliente.

Reprovações diretas: painel genérico como protagonista; imagens de produtos indistinguíveis; texto sintético ilegível em screenshots; números comerciais inventados; traços decorativos nos títulos; chips usados como preenchimento; fundo inteiro verde; portfólio infinito removido; tema claro incompleto; botão que não cumpre a ação descrita.

## 13. Registro honesto de evidências

Preencher após os testes. “Não verificado” é um estado válido e deve permanecer explícito quando o ambiente impedir uma checagem.

| Verificação | Estado inicial | Evidência esperada |
| --- | --- | --- |
| Hero desktop dark | Não verificado | Captura, viewport, data, problemas observados |
| Hero desktop light | Não verificado | Captura, viewport, contraste e integração da arte |
| Home mobile nos dois temas | Não verificado | Capturas de hero, sistemas, portfólio e contato |
| Catálogo e conceitos | Não verificado | Relação dos itens exibidos, rótulos e ações |
| Portfólio | Não verificado | Pausa, teclado, toque, destinos e página completa |
| 13 rotas públicas | Não verificado | Relação de rotas abertas e estado de cada uma |
| Formulários | Não verificado | Validação e mensagens; distinguir teste de envio real |
| Typecheck e build | Não verificado | Comando, saída e versão do código testado |
| Desempenho | Não medido | Ferramenta, dispositivo, conexão e métricas |
| Avaliação do cliente | Pendente | Comentário ou aprovação explícita do cliente |

Não substituir inspeção visual por um status HTTP 200. Não afirmar que um site foi publicado com base apenas no build local. Se a inspeção visual for bloqueada, registrar a limitação e apresentar o que foi efetivamente verificado.

## 14. Referências e decisões

- [Apple — apresentação de iPhone](https://www.apple.com/iphone/): referência de protagonismo do produto, imagem ampla e proposições curtas. A aplicação à Gobime é uma interpretação de composição.
- [Apple — apresentação do Liquid Glass](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/): referência primária de material translúcido, adaptação de aparência e controles acima do conteúdo. A especificação da Gobime restringe o vidro a camadas em que ele favorece a hierarquia.
- [Mercedes-Benz — experiência de marca](https://www.mercedes-benz.com/en/), [Vision Iconic](https://www.mercedes-benz.com/en/design/concept-cars/vision-iconic/) e [MBUX Hyperscreen](https://www.mercedes-benz.com/en/innovation/future-mobility/eqs-with-unique-mbux-hyperscreen/): destinos de referência para materialidade e apresentação de tecnologia. A extração disponível nesta pesquisa retornou principalmente navegação; não equivale a uma inspeção visual completa dessas páginas.
- Acesso público a `clickepico.site`, `teseu.space` e `tzo.space` não foi concluído pela ferramenta de pesquisa nesta rodada. A identidade do Click Épico foi examinada no acervo local. A identidade do Teseu continua pendente de verificação.
- Skill `frontend-design` consultada para composição específica ao negócio, escala tipográfica, escolha deliberada de cores, restrição de ornamentos e crítica do resultado. A instalação de uma skill não constitui validação estética por si só.

**Próxima decisão editorial:** substituir os nomes e artes conceituais pelos nomes definitivos e por capturas reais quando o catálogo comercial completo estiver disponível. A implementação pode avançar com os conceitos autorizados e as indicações descritas neste PRD.
