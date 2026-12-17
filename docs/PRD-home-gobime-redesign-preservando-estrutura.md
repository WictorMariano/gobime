# PRD — Redesign da home pública da Gobime

**Status:** implementado e preparado para publicação completa, autorizada pelo cliente  
**Objetivo:** reformular a apresentação visual e a copy da home sem remover, fundir ou enfraquecer as seções que já compõem o site.  
**Base estrutural:** `site/components/SitePage.tsx` do commit `7e529a9` (`Align public pages with Gobime visual identity`), imediatamente anterior à implementação que reimaginou a home.  
**Escopo deste documento:** página inicial, direção visual, copy e critérios de aceite. O CRM interno não faz parte desta mudança.

**Diretriz de qualidade:** redesign visual ambicioso, editorial e reconhecível, sem perder a estrutura, os serviços ou a prova social do site original. “Incrível” significa uma experiência com imagem de marca forte, conteúdo claro, composição específica para cada seção e execução responsiva revisada em telas reais.

## 1. Problema e decisão de produto

A implementação recente substituiu a estrutura existente por uma composição nova. Com isso, Serviços perdeu sua forma original e áreas como depoimentos, benefícios, estratégia e FAQ deixaram de aparecer no mesmo fluxo. Essa alteração não corresponde ao pedido.

O pedido é um redesign visual: melhorar tipografia, imagens, composição, paleta, microinterações e copy mantendo os blocos que já existiam. Uma nova seção de sistemas pode ser acrescentada, mas não pode tomar o lugar de uma seção anterior. A seção com a imagem do funil pode receber outro tratamento visual, desde que continue dentro de Serviços e mantenha a explicação da oferta.

## 2. Resultado esperado

Na primeira visita, a pessoa deve entender que a Gobime oferece serviços digitais, conhecer os serviços, encontrar um sistema adequado ou pedir um sistema próprio, ver projetos reais, avaliar depoimentos e chegar a um próximo passo claro.

O redesign precisa:

- preservar a ordem e a função das seções originais;
- manter Serviços visível e completo, com os seis serviços cadastrados;
- manter o carrossel de portfólio e o acesso ao portfólio externo;
- manter depoimentos e benefícios como seções distintas;
- adicionar um bloco de SaaS sem uniformizar a identidade visual de cada produto;
- trabalhar com dark e light completos, ambos coerentes com o verde Gobime;
- manter os destinos, dados comerciais, formulários e ações que já funcionam.

## 3. Estrutura da home: seção por seção

### 3.1 Navegação global

**Função:** dar acesso rápido aos serviços, sistemas, portfólio, sobre e contato.

**Redesign:** cabeçalho enxuto, com marca original, navegação legível, ação principal clara e menu móvel acessível. O tema escolhido acompanha o visitante entre páginas públicas. A navegação não deve ocupar a área visual da hero.

**Aceite:** os links apontam para seções existentes ou rotas reais; o menu funciona por teclado e toque; nenhum link de navegação leva a uma seção removida.

### 3.2 Hero

**Função preservada:** apresentar a proposta da Gobime, explicar o tipo de resultado oferecido e levar para serviços ou portfólio. A avaliação social que já aparece junto à hero continua existindo.

**Direção aprovada:** a Gobime como estúdio de criação (ideia 5). Usar fotografia editorial de um ambiente de criação, com projetos nas telas, estudos impressos e materiais de marca. A hero terá um carrossel de background com as cinco imagens aprovadas, cada uma representando um projeto diferente. Imagens e composição de estúdio sustentam a narrativa; a copy e os botões são elementos HTML sobre o background e permanecem estáveis durante a troca dos slides.

**Cinco backgrounds aprovados, na ordem do carrossel:**

1. Site de restaurante Terra: `output/imagegen/hero-carousel-v1/01-site-restaurante-terra.png`.
2. Site de arquitetura Forma: `output/imagegen/hero-carousel-v1/02-site-arquitetura-forma.png`.
3. App Rota em desenvolvimento: `output/imagegen/hero-carousel-v1/03-app-rota-tablet.png`. Um tablet mostra várias telas do mesmo app; esta é a versão aprovada. A imagem descartada com três celulares não deve ser usada.
4. Software de atendimento Teseu: `output/imagegen/hero-carousel-v1/04-atendimento-teseu.png`.
5. Sistema de gestão Nexo com mockup de celular: `output/imagegen/hero-carousel-v1/05-gestao-nexo-mobile.png`.

**Comportamento atualizado:** alternância automática a cada sete segundos, com transição suave por opacidade. O painel de setas, pontos e legendas foi retirado por solicitação do cliente. A passagem continua naturalmente quando o mouse está sobre a hero. Há somente um controle discreto de pausa, sem painel. Pausar em aba oculta e fora da tela; respeitar movimento reduzido. A primeira imagem carrega prioritariamente e as outras carregam de forma progressiva, sem branco ou salto de layout.

**Composição e responsividade:** preservar a área livre à esquerda dos backgrounds para a copy em desktop. No mobile, organizar texto e imagem para manter legíveis a mensagem e as telas dos projetos, sem cortes essenciais ou sobreposição. Conferir todos os slides em dark e light, aplicando tratamento de contraste adequado ao texto sem descaracterizar as imagens aprovadas. Não desenhar menu, títulos ou botões dentro das imagens. Os projetos e interfaces gerados são ilustrativos, não capturas reais de clientes ou produtos; indicar essa natureza sem sugerir funcionalidades comprovadas.

**Copy de trabalho:**

> Boas ideias encontram aqui o próximo passo.

> Sites, sistemas e experiências digitais criados com estratégia, cuidado e personalidade.

**Ações:** “Conhecer serviços” leva a `#servicos`; “Ver projetos” leva a `#portfolio`. Preservar a faixa de avaliação e a barra de informação existente, revisando afirmações e números antes de publicação.

**Aceite:** os cinco backgrounds aprovados aparecem no carrossel automático, incluindo o app no tablet; painel de navegação ausente; título sem linhas de uma única palavra; imagens sem cobrir o texto; contraste e recortes revisados em desktop e mobile nos dois temas; pausa discreta e movimento reduzido funcionando. Preservar a avaliação social e as informações existentes da hero.

**Escopo desta atualização:** a implementação acompanha as correções solicitadas pelo cliente no site online.

### 3.3 Serviços — seção obrigatória, sem remoção

**Função preservada:** explicar o que a empresa vende e ajudar o visitante a escolher. O título, introdução e as seis ofertas vêm de `site.services`.

**Serviços que devem continuar visíveis:**

1. Landing Pages;
2. Sites Institucionais;
3. Sistemas Web;
4. Consultoria IA para negócios;
5. Aplicativos sob medida;
6. Vídeos comerciais.

**Redesign atualizado:** manter seis itens com imagens empilhadas em cards que se abrem por hover e foco, retomando o modelo original solicitado pelo cliente. Em telas de toque, as imagens aparecem abertas; movimento reduzido é respeitado. Aplicativos substitui Pacotes Atômicos na home e leva ao briefing de sistemas e aplicativos. As outras ofertas mantêm seus destinos.

**Subseção do funil:** manter a mensagem de funis sob medida, sua imagem/representação atual substituída por apresentação visual melhor. Opção principal: vídeo curto de vendas/apresentação, com capa, controle explícito de reprodução e legenda. Se não houver vídeo aprovado, usar uma composição estática de etapas reais do serviço. Não reproduzir o efeito de clareamento ao passar o mouse que o cliente rejeitou. Manter a explicação de nichos/estruturas que já existe, com apresentação editorial e sem fileiras de chips decorativos.

**Aceite:** título e texto de Serviços continuam; os seis serviços permanecem presentes; a subseção explica o que é entregue; a troca da imagem não remove a oferta nem desloca Serviços para outra rota.

### 3.4 Sistemas SaaS Gobime — adição, não substituição

**Função:** mostrar os produtos próprios e demonstrativos autorizados, com identidade visual distinta e acesso ao catálogo completo.

**Copy de trabalho:**

> Software para o jeito que cada negócio funciona.

> Produtos próprios e soluções em construção para contextos diferentes. Quando sua operação pedir algo específico, também criamos sistemas sob medida.

**Produtos informados pelo cliente:** Click Épico (beleza), Teseu (CRM de atendimento), Ordem Flow (restaurantes) e BaseEpica (criação de conteúdo com IA). O cliente autorizou nomes fictícios para completar o catálogo por segmentos, desde que identificados como conceitos demonstrativos.

**Direção:** cada produto conserva sua própria linguagem, cores e imagens. Não criar doze mockups de dashboard intercambiáveis. Usar imagens reais apenas quando correspondem ao produto. Marcar de forma discreta “conceito demonstrativo” e “imagem ilustrativa” nos conceitos inventados. A seção leva a `/sistemas`, onde ficam busca, filtros funcionais e contato contextualizado.

**Catálogo e imagens obrigatórias:** a Gobime tem mais de dez softwares e a página deve transmitir a variedade do catálogo. O primeiro corte do catálogo terá doze produtos: os quatro produtos informados pelo cliente e oito conceitos fictícios explicitamente identificados como demonstrativos. Criar uma imagem original e exclusiva para cada produto. As imagens devem comunicar o setor e a personalidade daquele software por meio de cenas, materiais, objetos, fotografia ou arte 3D; não repetir a mesma composição com só uma troca de cor. Não usar dashboards fictícios que possam ser interpretados como telas reais. Uma interface conceitual só pode aparecer rotulada como demonstrativa; para produtos reais, preferir capturas verdadeiras quando disponíveis.

| Produto | Situação | Direção visual exclusiva da imagem |
| --- | --- | --- |
| Click Épico | Produto informado; beleza e serviços de beleza | Editorial de salão premium, cosméticos, espelho e luz quente; respeitar identidade oficial quando confirmada. |
| Teseu | Produto informado; CRM de atendimento | Cena de atendimento e comunicação organizada, azul petróleo e aço claro; sem inventar tela funcional. |
| Ordem Flow | Produto informado; restaurantes e cardápio online | Natureza-morta gastronômica e ambiente de restaurante, terracota, creme e carvão. |
| BaseEpica | Produto informado; criação de conteúdo com IA | Estúdio editorial de criação, câmera, papel e composição de conteúdo; sem cérebro ou robô clichê. |
| Vitra | Conceito demonstrativo; clínicas | Cerâmica, vidro transparente e ambiente clínico com azul mineral; sem dados de pacientes. |
| Vértice | Conceito demonstrativo; concessionárias | Carro em cena de showroom com reflexos prateados, carvão e vermelho de sinalização. |
| Pata | Conceito demonstrativo; pet shops | Texturas naturais, itens de cuidado animal e luz solar, areia e verde folha. |
| Torque | Conceito demonstrativo; oficinas mecânicas | Ferramentas, metal usinado e iluminação de oficina, aço e laranja de segurança. |
| Axial | Conceito demonstrativo; manutenção de equipamentos | Componentes industriais e precisão mecânica, azul técnico e aço escovado. |
| Pulso | Conceito demonstrativo; varejo | Embalagens e objetos de loja em composição cromática viva, sem interface genérica. |
| Classe | Conceito demonstrativo; educação | Materiais de aprendizagem, livros e espaço de estudo, papel, azul e amarelo suave. |
| Nexo | Conceito demonstrativo; serviços em campo | Ferramentas de trabalho e cena externa com luz natural, grafite e verde Gobime. |

Os nomes fictícios não devem ser apresentados como produtos lançados, clientes ou funcionalidades existentes. Antes de publicar cada conceito, confirmar visualmente o selo “conceito demonstrativo”. Gerar os arquivos em formato otimizado para web, com recorte responsivo, texto alternativo em português e carregamento tardio fora da primeira dobra. Imagem do hero tem prioridade de carregamento.

**Sistema sob medida:** incluir dentro do bloco ou logo após o catálogo uma chamada que explique que a Gobime cria sistemas personalizados a partir da operação do cliente. Este texto complementa Sistemas Web e não elimina o serviço já listado.

**Posição:** inserir depois de Serviços e antes de “Para quem é a Gobime”. Assim a nova oferta amplia o fluxo sem apagar os marcos originais posteriores.

### 3.5 Para quem é a Gobime

**Função preservada:** ajudar diferentes perfis de empresa a se reconhecerem e entenderem qual caminho seguir.

**Redesign:** manter as informações, perfis e chamada da `AudienceSection`, com composição mais clara e imagens/ilustrações que representem situações concretas. Organizar a leitura por necessidades de negócio, sem orbitais decorativos, números enormes ou controles genéricos que escondam o conteúdo.

**Aceite:** os perfis existentes e o contato continuam; cada opção oferece texto útil e CTA correspondente; a seção continua depois de Serviços e da adição de Sistemas.

### 3.6 Portfólio

**Função preservada:** provar o trabalho visual e encaminhar ao acervo completo.

**Redesign:** manter o carrossel horizontal infinito que o cliente pediu para preservar. Usar imagens reais do repositório, sem resultados inventados. O bloco inclui botão explícito para `https://www.behance.net/wictormariano` e CTA de contato conforme a fonte original.

**Aceite:** carrossel, pausa/foco/redução de movimento e links continuam funcionando; a seção não é substituída por uma grade genérica; o portfólio externo permanece acessível.

### 3.7 Benefícios

**Função preservada:** explicar benefícios práticos da estrutura digital da Gobime.

**Redesign:** manter `BenefitsSection` e seus conteúdos. Atualizar superfícies, espaçamento, contraste e imagens dentro da nova identidade. Não remover o bloco para abrir espaço a produtos ou serviços novos.

**Aceite:** benefícios continuam depois do portfólio e antes de depoimentos; o conteúdo pode ser lido integralmente nos dois temas.

### 3.8 Depoimentos

**Função preservada:** apresentar prova social e encaminhar a conversa.

**Redesign:** manter a faixa/carrossel `TestimonialsMarquee`, título, apoio, depoimentos cadastrados, fechamento e CTA. Ajustar ritmo, legibilidade e identidade visual. Não reduzir depoimentos a uma nota na hero nem ocultá-los em um painel.

**Aceite:** todos os depoimentos presentes na fonte de conteúdo continuam renderizados; carrossel funciona com teclado, toque e movimento reduzido; CTA continua levando ao briefing.

### 3.9 Mapeamento de estratégia

**Função preservada:** conectar as necessidades do visitante com a direção estratégica.

**Redesign:** manter `StrategyMappingSection`, copy e interação existentes. Atualizar sua apresentação sem alterar a lógica ou reduzir o conteúdo a ilustração ornamental.

### 3.10 Perguntas frequentes

**Função preservada:** responder dúvidas antes da conversão.

**Redesign:** manter as perguntas e respostas cadastradas em `site.faq`, com acordeões acessíveis e contraste em dark e light.

**Aceite:** todos os itens continuam na home; abrir/fechar funciona com mouse, toque e teclado.

### 3.11 Contato / chamada final

**Função preservada:** encerrar a narrativa e facilitar o contato.

**Redesign:** manter título, explicação, CTA WhatsApp, próximos passos (diagnóstico, direcionamento e execução) e informações de prazo somente se ainda forem verdadeiras. Reequilibrar a faixa animada, se mantida, para que não concorra com a mensagem.

### 3.12 Rodapé

**Função preservada:** oferecer navegação secundária, redes e informações legais.

**Redesign:** manter links comerciais, briefings, contato, redes e conteúdo legal existentes. Verificar destinos e adaptar cor e contraste ao tema.

## 4. Fluxo da home

```text
Hero
  ↓
Serviços (seis ofertas + explicação visual do funil)
  ↓
Sistemas SaaS Gobime (nova seção complementar)
  ↓
Otimização para negócios locais (SEO local, GEO, Google Maps e campanhas)
  ↓
Para quem é a Gobime
  ↓
Portfólio (carrossel horizontal + link para o acervo completo)
  ↓
Benefícios
  ↓
Depoimentos
  ↓
Mapeamento de estratégia
  ↓
FAQ
  ↓
Chamada de contato
  ↓
Rodapé
```

Os marcos do site original aparecem na mesma ordem relativa. A única mudança de posição é a inserção da nova seção de Sistemas após Serviços.

## 5. Identidade visual

### Paleta — proibição absoluta de roxo

**Roxo, violeta e lilás são proibidos em toda a identidade visual.** Não usar essas cores em tokens, superfícies, texto, botões, gradientes, reflexos, iluminação, imagens geradas, ícones, gráficos, ilustrações ou telas dos conceitos fictícios. A restrição vale nos temas dark e light, em todas as rotas, breakpoints, estados e materiais de marketing. Se uma imagem gerada tiver reflexo roxo incidental, gerar ou editar outra versão antes de aceitar o material.

| Token | Cor | Uso |
| --- | --- | --- |
| Verde Gobime | `#60F840` | marca, ação principal, estados de foco e pequenos destaques |
| Grafite | `#101114` | fundo dark e texto na versão light |
| Porcelana | `#F4F3EF` | texto principal dark e fundo light |
| Prata | `#CAD0D8` | superfícies, imagens metálicas e detalhes |
| Ardósia | `#7C8798` | texto secundário e metadados |
| Champagne | `#D8C5A6` | reflexo e contraste quente pontual |

Neutros, imagens e materiais ocupam a maior parte da página. O verde da logo tem presença forte e deliberada, sem pintar cada seção de verde. Produtos mantêm suas cores próprias quando confirmadas, como o laranja/creme do Click Épico, sempre respeitando a proibição absoluta de roxo.

### Dark e light

Ambos os temas devem cobrir header, fundo, textos, serviços, catálogo, carrosséis, FAQ, contato, rodapé, controles e estados interativos. Preferência guardada entre rotas. O modo claro usa porcelana e grafite; arte e fotografia devem integrar-se ao fundo sem grandes retângulos escuros colados. O modo escuro usa grafite, porcelana e reflexos coloridos limitados.

### Imagem, tipografia e vidro

- Imagens grandes e específicas sustentam hero, produtos e cases; não usar captura falsa de software como prova de produto.
- Títulos expressivos com leitura fácil e quebras intencionais; texto de corpo confortável em desktop e celular. Aplicar as medidas e a regra de quebra obrigatória descritas abaixo.
- Vidro em camadas funcionais (navegação ou controles sobre uma imagem), não aplicado a cada bloco.
- Sem traços decorativos antes de títulos, sem números soltos para preencher espaço e sem excesso de chips.
- Animações breves e úteis, limitadas a transform/opacity, desligadas para `prefers-reduced-motion`.

### Tipografia e quebra de títulos — regra sem exceção

**É inadmissível que qualquer headline tenha uma única palavra em uma linha.** Nenhum H1, H2, H3, título de seção, chamada ou título de card pode terminar ou consistir numa linha com só uma palavra, em qualquer tamanho de tela ou tema. Isso é bloqueador de entrega, não uma preferência estética.

| Elemento | Desktop | Mobile |
| --- | --- | --- |
| H1 / título principal | 64–88 px | 36–48 px |
| H2 / título de seção | 44–64 px | 30–42 px |
| H3 / título de bloco ou card | 26–34 px | 22–28 px |
| Corpo | 16–18 px | 16–18 px |
| Texto auxiliar | 14–16 px | 14–16 px |
| Legenda | mínimo 13 px | mínimo 13 px |

Essas faixas são referências de composição; ajustar cada headline ao comprimento real da copy, peso tipográfico e largura disponível. Usar altura de linha aproximada de 0,98–1,08 em H1, 1,05–1,2 nos demais títulos e 1,5–1,7 no corpo. Limitar parágrafos a uma largura confortável de leitura, em geral 45–75 caracteres por linha. Usar quebras equilibradas (`text-wrap: balance` quando suportado), largura do bloco e tamanho tipográfico para controlar o ritmo. Não inserir `<br>` que deixe palavra solitária e não usar `nowrap` que cause corte ou rolagem.

Antes de aprovar, revisar visualmente todos os títulos nas larguras 360, 390, 430, 768, 1024, 1280 e 1440 px, em dark e light. Se surgir linha de uma palavra, reescrever a copy, ajustar o tamanho, o peso ou a largura do bloco e conferir novamente. O aceite exige zero headlines com linha de palavra única.

### Critério de qualidade visual

O resultado precisa demonstrar ambição visual através de uma imagem central memorável na hero, direção de arte específica por produto, composições variadas entre serviços, catálogo e portfólio, hierarquia tipográfica legível e animação com propósito. Não preencher espaço com estatísticas inventadas, linhas decorativas, chips em série, cartões repetidos, dashboard genérico ou gradientes sem relação com o produto. Usar Apple e Mercedes-Benz como referências de precisão, acabamento e apresentação; não copiar interfaces, imagens ou identidade dessas marcas.

Na revisão interna, pontuar de 0 a 4: hero, Serviços, arte do catálogo SaaS, portfólio, coerência dark/light, mobile e qualidade tipográfica. Hero, Serviços, imagens SaaS e mobile precisam de nota 4; nenhum item pode ficar abaixo de 3. Se falhar, revisar antes da entrega.

## 7. Regras de copy e veracidade

- Não inventar faturamento, conversão, quantidade de clientes, avaliação, integrações, funcionalidades, garantias ou prazos.
- Preservar informações comerciais aprovadas e marcar as que precisam de confirmação antes da publicação.
- Distinguir produto real, imagem de portfólio e conceito fictício.
- Todo CTA descreve seu destino e abre exatamente o formulário, página, produto ou contato esperado.
- A identidade de cada SaaS deve ser pesquisada/confirmada antes de ser redesenhada; onde não houver confirmação, apresentar uma ideia conceitual sem afirmar que seja interface real.
- Não usar roxo, violeta ou lilás em copy visual, arte, ilustração, fotografia, interface ou material gerado.

## 8. Páginas relacionadas

A home encaminha a páginas públicas existentes e às novas páginas pedidas:

- `/sistemas`: catálogo com mais de dez softwares, imagens exclusivas para cada um, filtro funcional, soluções próprias e conceitos indicados;
- `/portfolio`: trabalhos em imagens grandes e CTA de conversa;
- `/websiteseprecos` e `/pacotesatomicos`: manter oferta e preços existentes;
- `/paraparceiros`, `/pacotesparceiros`, `/apresentacao` e `/idealizador`: manter as páginas públicas existentes e seus destinos;
- `/briefing`, `/briefing-sites`, `/briefing-sistem` e fluxos de identidade visual: manter fluxos e validação;
- páginas de parceiros e apresentação comercial: preservar conteúdo e acesso já existentes.

Uma mudança de identidade nessas rotas não pode alterar preço, permissões, dados ou regra de negócio sem instrução separada.

## 9. Revisão responsiva obrigatória

A implementação não pode ser entregue sem uma revisão mobile visual das páginas públicas. Verificar a home e cada rota pública deste escopo em 360×800, 390×844 e 430×932 px; revisar tablet em 768 px e desktop em 1440×900 px. Nos três contextos, validar dark e light. Usar capturas de tela renderizadas e inspecioná-las; build bem-sucedido ou uma checagem HTTP não substituem inspeção visual.

Conferir, no mínimo: títulos e linhas de uma palavra; rolagem horizontal involuntária; cortes e sobreposições; recorte e legibilidade das imagens; menu e seletor de tema; CTA e área de toque mínima de 44×44 px; swipe e foco do carrossel; FAQ; formulários; estados de foco e teclado; persistência do tema ao navegar; preferência por movimento reduzido. Corrigir problemas e repetir as capturas até que passem. Registrar no relatório final as rotas e viewports efetivamente revisados.

Rotas públicas a revisar conforme existirem no projeto: `/`, `/sistemas`, `/portfolio`, `/websiteseprecos`, `/pacotesatomicos`, `/paraparceiros`, `/pacotesparceiros`, `/apresentacao`, `/idealizador`, `/briefing`, `/briefing-sites` e `/briefing-sistem`.

## 10. Critérios de aceite

### Conteúdo e estrutura

- [ ] Serviços existe na home com título, introdução, seis ofertas e seus destinos.
- [ ] A explicação de funis/estruturas continua dentro de Serviços e substitui apenas a apresentação visual rejeitada.
- [ ] A nova seção de Sistemas é adicional e não substitui Serviços, Para quem, Portfólio, Benefícios, Depoimentos, Estratégia, FAQ, Contato ou Rodapé.
- [ ] O catálogo apresenta mais de dez softwares; cada produto tem imagem exclusiva e adequada ao segmento.
- [ ] Conceitos fictícios são sinalizados; nenhuma arte de conceito se passa por interface ou produto funcional real.
- [ ] Para quem, Portfólio, Benefícios, Depoimentos, Estratégia e FAQ preservam dados e função.
- [ ] O carrossel infinito e o link externo do portfólio continuam disponíveis.
- [ ] CTA final e rodapé preservam destinos funcionais.

### Visual e interação

- [ ] A hero segue a ideia 5 (estúdio de criação) com os cinco backgrounds aprovados; o app é apresentado em um tablet com várias telas, sem usar a imagem descartada dos três celulares.
- [ ] Texto e CTAs da hero permanecem estáveis durante a troca; carrossel permite pausa e navegação manual e respeita movimento reduzido.
- [ ] Cada slide tem recorte e contraste verificados em desktop e mobile, em dark e light.
- [ ] Tema dark e light completos, coerentes com a logo e sem verde excessivo.
- [ ] Roxo, violeta e lilás não aparecem em nenhum elemento da interface ou imagem, em nenhum dos temas.
- [ ] Composição visual diferente entre Serviços, SaaS, Portfólio, Benefícios e Depoimentos.
- [ ] Projetos e produtos usam imagens correspondentes e rotuladas corretamente.
- [ ] Layout responsivo sem sobreposição ou rolagem horizontal involuntária; as páginas públicas passaram pela revisão visual em mobile e desktop definida neste PRD.
- [ ] Nenhuma headline tem uma linha com uma única palavra nos viewports revisados; essa condição bloqueia a entrega.
- [ ] Menu, carrosséis, acordeões, formulários e controles operam por teclado e toque.
- [ ] Preferência por movimento reduzido respeitada.

### Validação antes da entrega

- [ ] Comparar todas as seções com a ordem deste PRD, desktop e mobile.
- [ ] Verificar cada rota e destino dos botões.
- [ ] Confirmar acessibilidade básica de contraste, foco e texto alternativo.
- [ ] Rodar typecheck/build e registrar o resultado.
- [ ] Revisar o trabalho contra os critérios e corrigir regressões antes de publicar.

## 11. Referência da base original

A base recuperável foi exportada do commit `7e529a9` do projeto, imediatamente anterior ao redesenho que alterou a estrutura. O `SitePage.tsx` desse commit mantém a hero, serviços, público, portfólio, benefícios, depoimentos, estratégia, FAQ, contato e rodapé. A nova seção de sistemas não fazia parte dessa base; ela entra como adição aprovada pelo pedido posterior.

O PRD define o contrato de preservação. Antes de reimplementar o visual, a comparação deve ser feita com o snapshot original e com a lista de aceite acima.
