/**
 * SCRIPTS DE VENDAS E ABORDAGEM PARA WEBSITES (WHATSAPP WEB)
 * 
 * Baseado nos roteiros:
 * 1. Script de Vendas Websites (Abordagem com Demonstração Pronta)
 * 2. Guia de Prospecção WhatsApp - Junior Lima (Consultivo com 8 Etapas)
 * 
 * Este arquivo foi estruturado para alimentar uma seção/dashboard interativo
 * com botões de "Copiar para o WhatsApp", filtros por etapas e substituição de variáveis.
 */

export const SALES_SCRIPTS = [
  {
    "id": "demo_01_primeiro_contato",
    "metodo": "Método 1 - Demonstração Pronta (Mockup)",
    "fase": "Fase 1: Abordagem Inicial / Permissão",
    "etapa_num": 1,
    "titulo": "Primeiro Contato - Pedido de Permissão sem Compromisso",
    "momento_uso": "Primeira mensagem enviada para o lead após encontrar o negócio na região ou Google/Instagram.",
    "gatilho": "Novo lead identificado sem site profissional ou com site antigo.",
    "dica": "Não mande link nem preço agora! O único objetivo desta mensagem é conseguir um 'pode mandar' ou 'sim'.",
    "tipo_midia": "Texto puro",
    "variaveis": [
      "[Nome da Empresa]",
      "[produtos/serviços]"
    ],
    "mensagem": "Olá, tudo bem? Falo com o responsável pela [Nome da Empresa]?\n\nMeu nome é Junior. Trabalho com criação de sites para empresas e encontrei vocês enquanto pesquisava negócios da região.\n\nGostei bastante da empresa e percebi uma oportunidade de melhorar a presença de vocês na internet. Inclusive, acabei montando uma demonstração de como poderia ficar um novo site da [Nome da Empresa].\n\nFicou bem legal. Posso te enviar para você dar uma olhada? É sem compromisso."
  },
  {
    "id": "demo_02_envio_link",
    "metodo": "Método 1 - Demonstração Pronta (Mockup)",
    "fase": "Fase 2: Envio da Demonstração",
    "etapa_num": 2,
    "titulo": "Envio da Demonstração (Quando responde 'Pode' / 'Manda')",
    "momento_uso": "Logo após o cliente autorizar o envio da demonstração.",
    "gatilho": "Cliente respondeu afirmativamente ('Pode mandar', 'Manda aí', 'Quero ver').",
    "dica": "Não mande preço ainda! Peça para olhar no celular e espere a reação espontânea do cliente.",
    "tipo_midia": "Link",
    "variaveis": [
      "[LINK]",
      "[produtos/serviços da empresa]"
    ],
    "mensagem": "Perfeito! Esse é o modelo que preparei para vocês:\n[LINK]\n\nFiz pensando principalmente em deixar a empresa mais profissional no digital, facilitar o contato pelo WhatsApp e apresentar melhor [produtos/serviços da empresa].\n\nDá uma olhada principalmente pelo celular também. Depois me fala o que achou."
  },
  {
    "id": "demo_03_fechamento_reacao_positiva",
    "metodo": "Método 1 - Demonstração Pronta (Mockup)",
    "fase": "Fase 3: Apresentação de Valor & Fechamento",
    "etapa_num": 3,
    "titulo": "Fechamento após Reação Positiva ('Gostei', 'Ficou bom', 'Legal')",
    "momento_uso": "Quando o cliente elogia o modelo demonstrativo.",
    "gatilho": "Cliente disse 'Gostei', 'Muito bom', 'Ficou top', 'Legal'.",
    "dica": "Apresente o preço como uma condição especial aproveitando o modelo que já está adiantado.",
    "tipo_midia": "Texto puro",
    "variaveis": [],
    "mensagem": "Que bom que gostou! 🙌\n\nA ideia é justamente entregar esse site já adaptado para a empresa, com as informações reais, WhatsApp, serviços/produtos, endereço, redes sociais e todos os ajustes finais.\n\nEstou fazendo esse projeto por R$497, com o site completo e pronto para publicação.\n\nSe fizer sentido para vocês, consigo aproveitar esse modelo que já iniciei e dar sequência no projeto."
  },
  {
    "id": "demo_04_preco_direto",
    "metodo": "Método 1 - Demonstração Pronta (Mockup)",
    "fase": "Fase 3: Apresentação de Valor & Fechamento",
    "etapa_num": 3,
    "titulo": "Resposta Direta de Preço (Quando o cliente pergunta 'Quanto custa?' logo de cara)",
    "momento_uso": "Se o cliente interromper o fluxo e for direto ao preço.",
    "gatilho": "Cliente pergunta: 'Quanto custa?', 'Qual o valor?'.",
    "dica": "Seja direto e transparente. Discrimine o investimento único de criação e os custos anuais/mensais (domínio e hospedagem).",
    "tipo_midia": "Texto puro",
    "variaveis": [
      "[Empresa]"
    ],
    "mensagem": "Para deixar esse modelo completo e personalizado para a [Empresa], o investimento é de:\n\n• Website (Pagamento único): 10x R$79,90\n• Compra do Domínio (Anual): R$40,00 (exemplo: www.suaempresa.com.br - uma vez ao ano)\n• Hospedagem mensal: R$49,90 (por mês)\n\nJá entrego com versão para computador e celular, integração com WhatsApp, informações da empresa e todos os ajustes para publicação.\n\nComo a estrutura inicial já está pronta, consigo dar sequência nela em vez de começar tudo do zero."
  },
  {
    "id": "demo_05_followup_visualizou",
    "metodo": "Método 1 - Demonstração Pronta (Mockup)",
    "fase": "Fase 4: Follow-up / Sem Resposta",
    "etapa_num": 4,
    "titulo": "Follow-up 1 - Visualizou e não respondeu (Após algumas horas ou no dia seguinte)",
    "momento_uso": "Cliente recebeu o link do modelo mas não deu feedback.",
    "gatilho": "Vácuo / Visualizou e não respondeu após 4 a 24 horas.",
    "dica": "Abordagem leve e despretensiosa para reabrir a conversa focando na curiosidade.",
    "tipo_midia": "Texto puro",
    "variaveis": [
      "[Nome]"
    ],
    "mensagem": "Oi, [Nome]! Passando só para saber se conseguiu abrir a demonstração que te mandei.\n\nMontei realmente pensando na empresa de vocês, então fiquei curioso para saber o que achou. 🙂"
  },
  {
    "id": "demo_06_followup_breakup",
    "metodo": "Método 1 - Demonstração Pronta (Mockup)",
    "fase": "Fase 4: Follow-up / Sem Resposta",
    "etapa_num": 4,
    "titulo": "Follow-up 2 - Break-up / Escassez (Última tentativa)",
    "momento_uso": "Cliente continuou sem responder após o primeiro follow-up.",
    "gatilho": "Sem resposta após 24-48 horas do primeiro follow-up.",
    "dica": "Retira a pressão do cliente, gera escassez ('modelo no ar por mais 2 dias') e mantém as portas abertas.",
    "tipo_midia": "Texto puro",
    "variaveis": [
      "[Nome]",
      "[Empresa]"
    ],
    "mensagem": "Olá, [Nome]! Vou encerrar por aqui para não ficar te incomodando.\n\nSe em algum momento quiser aproveitar o modelo que preparei para a [Empresa], pode me chamar por aqui que eu te explico direitinho. Vou deixar o modelo no ar por mais 2 dias. Abraço!"
  },
  {
    "id": "consult_01_primeiro_contato",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 1: Prospecção / Primeiro Contato",
    "etapa_num": 1,
    "titulo": "01 / Primeiro Contato - Conversa com Confiança (Sem Imagem)",
    "momento_uso": "Mensagem inaugural para prospectar um cliente em frio ou morno.",
    "gatilho": "Identificação de negócio sem site no Instagram, Google Maps ou indicação.",
    "dica": "Envie SEM imagem. Personalize o nome da empresa e o canal onde a encontrou. Termine com a pergunta de fechamento de abertura.",
    "tipo_midia": "Texto puro",
    "variaveis": [
      "[nome]",
      "[Empresa]",
      "[canal]"
    ],
    "mensagem": "Olá, [nome]! Tudo bem? Sou o Junior, web designer aqui de Ijuí. Conheci a [Empresa] pelo [canal] e gostaria de apresentar meu trabalho com criação de sites profissionais.\n\nA proposta é dar à empresa um espaço próprio para apresentar seus serviços, mostrar trabalhos realizados e esclarecer dúvidas. Uma apresentação organizada, disponível 24 horas, ajuda quem ainda não conhece vocês a entender o trabalho e ter mais segurança para entrar em contato.\n\nFaz sentido conversarmos sobre um site para a [Empresa]?"
  },
  {
    "id": "consult_02_apresentacao_img1",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 2: Apresentação & Qualificação",
    "etapa_num": 2,
    "titulo": "02 / Apresentação - Dar Forma à Proposta (Com IMG 1)",
    "momento_uso": "Quando o cliente responde positivamente ao primeiro contato demonstrando abertura.",
    "gatilho": "Cliente respondeu: 'Faz sentido', 'Pode ser', 'Como funciona?'.",
    "dica": "Anexe a arte IMG 1.png ('Seu negócio merece um site à altura'). Registre a resposta sobre os serviços para usar na próxima etapa.",
    "tipo_midia": "Imagem + Texto (ARTE: IMG 1.png)",
    "variaveis": [
      "[Empresa]"
    ],
    "mensagem": "A proposta é criar uma apresentação com a identidade da [Empresa], reunindo serviços, trabalhos e informações de contato.\n\nAssim, vocês têm um endereço próprio para compartilhar no Instagram, no WhatsApp e com quem quiser conhecer melhor a empresa.\n\nQuais serviços vocês gostariam de destacar?"
  },
  {
    "id": "consult_03_portfolio_img2",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 3: Apresentação de Portfólio",
    "etapa_num": 3,
    "titulo": "03 / Portfólio - Mostrar o Trabalho (Com IMG 2)",
    "momento_uso": "Depois que o cliente listou os serviços ou necessidades prioritárias.",
    "gatilho": "Cliente explicou quais serviços quer destacar.",
    "dica": "Anexe a IMG 2.png ('Antes de contratar, conheça meu trabalho'). Envie o link do portfólio em formato clicável e faça a pergunta de alinhamento.",
    "tipo_midia": "Imagem + Texto + Link (ARTE: IMG 2.png)",
    "variaveis": [
      "[nome]",
      "[serviço mencionado]",
      "[trabalhos/diferenciais mencionados]",
      "[Empresa]"
    ],
    "mensagem": "Entendi, [nome]! Podemos organizar o site para dar destaque a [serviço mencionado] e mostrar [trabalhos/diferenciais mencionados].\n\nAqui estão alguns projetos meus para você conhecer a qualidade e o estilo do trabalho:\nhttps://jrwebdesign.com.br/portfolio/\n\nEssa linha de apresentação combina com o que você imagina para a [Empresa]?"
  },
  {
    "id": "consult_03_transicao_proposta",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 3: Apresentação de Portfólio",
    "etapa_num": 3,
    "titulo": "03.1 / Transição para Proposta (Quando demonstra interesse no portfólio)",
    "momento_uso": "Cliente gostou dos trabalhos mostrados no portfólio.",
    "gatilho": "Cliente disse: 'Muito legal', 'Gostei dos seus projetos', 'É mais ou menos isso'.",
    "dica": "Mensagem curta para preparar o terreno antes de soltar a arte de investimento.",
    "tipo_midia": "Texto puro",
    "variaveis": [],
    "mensagem": "Vou preparar uma proposta com o que está incluído, prazo e valores, para você avaliar."
  },
  {
    "id": "consult_04_investimento_oferta",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 4: Apresentação de Investimento & Proposta",
    "etapa_num": 4,
    "titulo": "04 / Investimento - Apresentar com Clareza (Com Criativo Oferta)",
    "momento_uso": "Quando o projeto se enquadra na campanha ou quando o cliente pergunta o preço.",
    "gatilho": "Cliente pediu proposta ou perguntou valor.",
    "dica": "Anexe a arte Criativo Web Site.png. Seja transparente em relação ao escopo, celular, WhatsApp, domínio, hospedagem e prazo.",
    "tipo_midia": "Imagem + Texto (ARTE: Criativo Web Site.png)",
    "variaveis": [
      "[escopo definido]",
      "[prazo]",
      "[condição de início]"
    ],
    "mensagem": "Para a apresentação que conversamos, consigo oferecer a condição desta campanha: criação do site por 10x de R$79,90, total de R$799,00.\n\nInclui [escopo definido], versão para celular e contato pelo WhatsApp.\n\nAlém da criação, o domínio custa R$39,90 por ano e a hospedagem R$49,90 por mês.\n\nO prazo é de [prazo], após [condição de início].\n\nEsse formato atende ao que você precisa?"
  },
  {
    "id": "consult_05_obj_instagram",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 5: Quebra de Objeções",
    "etapa_num": 5,
    "titulo": "05 / Objeção: 'Já temos Instagram'",
    "momento_uso": "Quando o cliente afirma que só precisa do Instagram para vender.",
    "gatilho": "Objeção: 'A gente já tem o Instagram', 'Só uso o Insta'.",
    "dica": "Não confronte. Mostre que o site é complementar e potencializa o próprio Instagram e WhatsApp.",
    "tipo_midia": "Texto puro",
    "variaveis": [],
    "mensagem": "Ótimo! O site pode complementar o Instagram, reunindo serviços, trabalhos e informações da empresa em uma apresentação organizada. Vocês podem colocar o link no perfil e enviar pelo WhatsApp quando alguém quiser conhecer melhor o trabalho."
  },
  {
    "id": "consult_05_obj_ja_tem_site",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 5: Quebra de Objeções",
    "etapa_num": 5,
    "titulo": "05 / Objeção: 'Já temos um site'",
    "momento_uso": "Quando o cliente diz que já possui site ativo.",
    "gatilho": "Objeção: 'A gente já tem site'.",
    "dica": "Peça o link com humildade para identificar pontos de melhoria (design antigo, lentidão, não abre no celular).",
    "tipo_midia": "Texto puro",
    "variaveis": [],
    "mensagem": "Perfeito! Me envia o endereço? Quero conhecer o que vocês já têm e entender se existe algo que gostariam de melhorar na apresentação ou nas informações."
  },
  {
    "id": "consult_05_obj_ja_aparece_google",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 5: Quebra de Objeções",
    "etapa_num": 5,
    "titulo": "05 / Objeção: 'Já aparecemos no Google'",
    "momento_uso": "Quando o cliente menciona ter ficha no Google Meu Negócio.",
    "gatilho": "Objeção: 'Já estamos no Google / Google Maps'.",
    "dica": "Mostre que quem clica no Google precisa cair em uma página profissional para fechar negócio.",
    "tipo_midia": "Texto puro",
    "variaveis": [],
    "mensagem": "Ótimo! O site complementa essa presença: quem encontra a empresa pode acessar uma apresentação mais completa, conhecer os serviços e ver trabalhos antes de conversar com vocês."
  },
  {
    "id": "consult_05_obj_esta_caro",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 5: Quebra de Objeções",
    "etapa_num": 5,
    "titulo": "05 / Objeção: 'Está caro'",
    "momento_uso": "Quando o cliente reclama do preço ou diz que não cabe no orçamento.",
    "gatilho": "Objeção: 'Ficou pesado', 'Está muito caro', 'Não tenho essa grana agora'.",
    "dica": "Isole a objeção: descubra se o problema é o montante total ou a forma de pagamento/parcelamento.",
    "tipo_midia": "Texto puro",
    "variaveis": [
      "[nome]"
    ],
    "mensagem": "Entendo, [nome]. O que pesa mais para vocês hoje: o valor total ou a forma de pagamento? Assim consigo avaliar se cabe ajustar as condições ou começar com uma estrutura mais enxuta."
  },
  {
    "id": "consult_06_obj_sem_tempo",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 5: Quebra de Objeções",
    "etapa_num": 6,
    "titulo": "06 / Objeção: 'Não tenho tempo para cuidar disso'",
    "momento_uso": "Quando o cliente alega falta de tempo para gerenciar o projeto.",
    "gatilho": "Objeção: 'Estou na correria', 'Não vou ter tempo para ver isso'.",
    "dica": "Assuma o peso do trabalho. Deixe claro que ele só aprova e manda o que já tem pelo WhatsApp.",
    "tipo_midia": "Texto puro",
    "variaveis": [],
    "mensagem": "Eu conduzo a criação e organizo as etapas. Da sua parte, preciso das informações da empresa, dos materiais disponíveis e da aprovação do conteúdo e do visual. Podemos reunir isso por WhatsApp."
  },
  {
    "id": "consult_06_obj_sem_necessidade",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 5: Quebra de Objeções",
    "etapa_num": 6,
    "titulo": "06 / Objeção: 'Não vejo necessidade agora'",
    "momento_uso": "Cliente não vê prioridade no momento.",
    "gatilho": "Objeção: 'Não precisamos no momento', 'Não é prioridade'.",
    "dica": "Encerramento elegante e respeitoso. Não insista de forma agressiva; preserve a boa relação.",
    "tipo_midia": "Texto puro",
    "variaveis": [],
    "mensagem": "Entendo. O site faz sentido quando vocês querem uma apresentação própria e mais completa da empresa. Se isso não é prioridade agora, tudo bem. Obrigado por conversar comigo!"
  },
  {
    "id": "consult_06_obj_vou_pensar",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 5: Quebra de Objeções",
    "etapa_num": 6,
    "titulo": "06 / Objeção: 'Vou pensar'",
    "momento_uso": "Cliente dá resposta evasiva para adiar a decisão.",
    "gatilho": "Objeção: 'Vou dar uma pensada e te aviso', 'Vou avaliar aqui'.",
    "dica": "Descubra a dúvida oculta com uma pergunta direta e prestativa.",
    "tipo_midia": "Texto puro",
    "variaveis": [
      "[nome]"
    ],
    "mensagem": "Claro, [nome]. Tem algum ponto que você gostaria que eu esclarecesse para ajudar na avaliação?"
  },
  {
    "id": "consult_06_obj_sem_fotos_textos",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 5: Quebra de Objeções",
    "etapa_num": 6,
    "titulo": "06 / Objeção: 'Não tenho fotos ou textos prontos'",
    "momento_uso": "Cliente trava achando que precisa ter fotos profissionais e redação pronta.",
    "gatilho": "Objeção: 'Não tenho material', 'Não tenho fotos boas', 'Não sei escrever os textos'.",
    "dica": "Elimine a fricção: mostre que você ajuda a garimpar o material existente e montar a estrutura.",
    "tipo_midia": "Texto puro",
    "variaveis": [],
    "mensagem": "Podemos começar pelo material que vocês já têm. Eu te ajudo a identificar o que pode ser aproveitado e o que falta, para definirmos uma apresentação fiel à empresa."
  },
  {
    "id": "consult_07_sem_resposta_dia2",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 6: Follow-up / Sem Resposta",
    "etapa_num": 7,
    "titulo": "07 / Sem Resposta - Dia 2 (Com Arte IMG 1)",
    "momento_uso": "48 horas após o primeiro contato sem nenhuma resposta do prospect.",
    "gatilho": "Vácuo na primeira mensagem (2 dias decorridos).",
    "dica": "Reenvie com a imagem IMG 1 para gerar estímulo visual e ofereça envio de projetos.",
    "tipo_midia": "Imagem + Texto (ARTE: IMG 1.png)",
    "variaveis": [
      "[nome]",
      "[Empresa]"
    ],
    "mensagem": "Olá, [nome]! Deixo esta apresentação para complementar minha mensagem sobre a criação de um site para a [Empresa].\n\nA ideia é reunir o trabalho de vocês em um espaço próprio, organizado e fácil de consultar. Posso te enviar alguns projetos para você conhecer?"
  },
  {
    "id": "consult_07_sem_resposta_dia5",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 6: Follow-up / Sem Resposta",
    "etapa_num": 7,
    "titulo": "07 / Sem Resposta - Dia 5: Último Contato (Somente Texto + Link)",
    "momento_uso": "5 dias após a abordagem inicial sem resposta.",
    "gatilho": "Vácuo persistente no 5º dia.",
    "dica": "Último contato. Deixe o link do portfólio e encerre educadamente o ciclo de acompanhamento ativo.",
    "tipo_midia": "Texto + Link",
    "variaveis": [
      "[nome]",
      "[Empresa]"
    ],
    "mensagem": "Olá, [nome]! Vou deixar meu portfólio caso queira avaliar com mais calma:\nhttps://jrwebdesign.com.br/portfolio/\n\nSe um site fizer sentido para a [Empresa], fico à disposição para conversar. Obrigado pela atenção!"
  },
  {
    "id": "consult_07_adiar_conversa",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 6: Follow-up / Sem Resposta",
    "etapa_num": 7,
    "titulo": "07 / Pedido para conversar mais adiante",
    "momento_uso": "Quando o cliente pede para falar em outro momento ou mês.",
    "gatilho": "Cliente diz: 'Me chama no mês que vem', 'Agora estamos no fechamento'.",
    "dica": "Anote a data no CRM e só retome na semana combinada. Respeito gera autoridade.",
    "tipo_midia": "Texto puro",
    "variaveis": [],
    "mensagem": "Claro! Qual semana seria melhor para eu retomar com você?"
  },
  {
    "id": "consult_08_proposta_combinar_retorno",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 7: Pós-Proposta & Fechamento",
    "etapa_num": 8,
    "titulo": "08 / Ao Enviar Proposta - Combinar Retorno Imediato",
    "momento_uso": "Logo após enviar os valores e proposta detalhada.",
    "gatilho": "Envio da proposta concluído.",
    "dica": "Nunca termine a proposta sem combinar dia e hora para o retorno. Isso evita ficar parecendo insistente depois.",
    "tipo_midia": "Texto puro",
    "variaveis": [
      "[dia]"
    ],
    "mensagem": "Posso te chamar na [dia] para conversarmos depois que você avaliar?"
  },
  {
    "id": "consult_08_data_combinada",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 7: Pós-Proposta & Fechamento",
    "etapa_num": 8,
    "titulo": "08 / Na Data Combinada (Sem reenviar o preço/promoção)",
    "momento_uso": "No dia exato combinado previamente com o lead.",
    "gatilho": "Chegada da data acordada na etapa anterior.",
    "dica": "Não seja vendedor chato reenviando panfleto. Pergunte sobre a adequação da estrutura e se há ajustes necessários.",
    "tipo_midia": "Texto puro",
    "variaveis": [
      "[nome]",
      "[Empresa]"
    ],
    "mensagem": "Olá, [nome]! Conforme combinamos, estou retomando a proposta do site da [Empresa].\n\nConseguiu avaliar? Queria saber se a estrutura faz sentido para vocês ou se algum ponto precisa de ajuste."
  },
  {
    "id": "consult_08_ultimo_contato_proposta",
    "metodo": "Método 2 - Consultivo com Artes (Guia Completo)",
    "fase": "Fase 7: Pós-Proposta & Fechamento",
    "etapa_num": 8,
    "titulo": "08 / Último Contato Pós-Proposta (Pausa de Acompanhamento)",
    "momento_uso": "Após alguns dias da data combinada sem resposta.",
    "gatilho": "Vácuo pós-proposta prolongado.",
    "dica": "Pause o acompanhamento ativamente. Isso inverte o jogo de poder e faz o cliente sentir que perdeu a atenção.",
    "tipo_midia": "Texto puro",
    "variaveis": [
      "[nome]",
      "[Empresa]"
    ],
    "mensagem": "Olá, [nome]! Vou pausar o acompanhamento da proposta por aqui. Se quiser retomar o site da [Empresa] mais adiante, é só me chamar e revisamos juntos os próximos passos. Obrigado pela conversa!"
  }
];

/**
 * Retorna todos os scripts cadastrados
 */
export function getAllScripts() {
  return SALES_SCRIPTS;
}

/**
 * Filtra scripts por método de abordagem
 * @param {string} metodo - "Método 1" ou "Método 2"
 */
export function getScriptsByMethod(metodo) {
  return SALES_SCRIPTS.filter(s => s.metodo.toLowerCase().includes(metodo.toLowerCase()));
}

/**
 * Filtra scripts por fase do funil
 * @param {string} fase
 */
export function getScriptsByPhase(fase) {
  return SALES_SCRIPTS.filter(s => s.fase.toLowerCase().includes(fase.toLowerCase()));
}

/**
 * Retorna as fases únicas do funil
 */
export function getUniquePhases() {
  return [...new Set(SALES_SCRIPTS.map(s => s.fase))];
}

/**
 * Substitui os marcadores de variáveis (ex: [Nome], [Empresa]) pelo valor real
 * @param {string} template - Texto com placeholders
 * @param {Object} variables - Objeto chave/valor, ex: { "[nome]": "Carlos", "[Empresa]": "Pizzaria Bella" }
 * @returns {string} Texto preenchido
 */
export function fillVariables(template, variables = {}) {
  let output = template;
  for (const [key, val] of Object.entries(variables)) {
    output = output.replaceAll(key, val);
  }
  return output;
}

/**
 * Utilitário para copiar texto para o Clipboard no navegador
 * @param {string} text - Texto a ser copiado
 * @returns {Promise<boolean>} Sucesso ou falha
 */
export async function copyToClipboard(text) {
  if (!navigator.clipboard) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      textArea.remove();
      return true;
    } catch (err) {
      textArea.remove();
      return false;
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error("Erro ao copiar texto:", err);
    return false;
  }
}

// Compatibilidade com ambientes CommonJS (Node.js) se necessário
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SALES_SCRIPTS,
    getAllScripts,
    getScriptsByMethod,
    getScriptsByPhase,
    getUniquePhases,
    fillVariables,
    copyToClipboard
  };
}
