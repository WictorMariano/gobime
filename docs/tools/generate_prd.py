from pathlib import Path
import html, json, re
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph, Table, TableStyle, Spacer
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor, Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
(ROOT / 'tmp' / 'pdfs').mkdir(parents=True, exist_ok=True)
OUT = ROOT / 'output' / 'pdf'
OUT.mkdir(parents=True, exist_ok=True)
DOCS = ROOT / 'docs'
DOCS.mkdir(exist_ok=True)
PDF = OUT / 'Gobime-CRM-PRD-v1.0.pdf'
for name, file in [('Arial','arial.ttf'),('Arial-Bold','arialbd.ttf'),('Arial-Italic','ariali.ttf')]:
    pdfmetrics.registerFont(TTFont(name, 'C:/Windows/Fonts/'+file))
pdfmetrics.registerFontFamily('Arial',normal='Arial',bold='Arial-Bold',italic='Arial-Italic',boldItalic='Arial-Bold')

W,H=595.276,841.89
M=43
CW=W-2*M
INK=HexColor('#15251E'); MUTED=HexColor('#56665E'); GREEN=HexColor('#087F5B')
LIME=HexColor('#69E6A6'); DARK=HexColor('#0B1511'); LIGHT=HexColor('#EDF5EF'); BORDER=HexColor('#D8E4DB')
styles={
 'body':ParagraphStyle('body',fontName='Arial',fontSize=10.1,leading=14.9,textColor=INK,spaceAfter=9),
 'small':ParagraphStyle('small',fontName='Arial',fontSize=8.6,leading=12,textColor=MUTED),
 'h2':ParagraphStyle('h2',fontName='Arial-Bold',fontSize=12.6,leading=16.7,textColor=GREEN,spaceAfter=7),
 'cell':ParagraphStyle('cell',fontName='Arial',fontSize=9.1,leading=12.8,textColor=INK),
 'th':ParagraphStyle('th',fontName='Arial-Bold',fontSize=8.7,leading=12,textColor=HexColor('#FFFFFF')),
 'call':ParagraphStyle('call',fontName='Arial-Bold',fontSize=11,leading=15.8,textColor=INK),
}
pages=[]
def page(kicker,title,sub=''):
    p={'kicker':kicker,'title':title,'sub':sub,'blocks':[]}; pages.append(p); return p
def para(p,t):p['blocks'].append(('p',t))
def head(p,t):p['blocks'].append(('h',t))
def call(p,t):p['blocks'].append(('call',t))
def table(p,headers,rows,widths=None):p['blocks'].append(('table',headers,rows,widths))
def bullets(p,items):
    for s in items:para(p,'<b>•</b> '+s)

p=page('VISÃO DO PRODUTO','Uma central para gerir a Gobime','PRD v1.0 • 05 de setembro de 2026 • Base proposta para implementação')
call(p,'Transformar a rotina comercial e a entrega de sites em um fluxo único: preparar, prospectar, vender, produzir e receber.')
para(p,'O Gobime CRM será um sistema interno para o dono da empresa acompanhar relacionamentos, próximas ações, compromissos de entrega e dinheiro. A prioridade é responder, todos os dias: com quem falar, o que entregar e o que receber ou pagar.')
head(p,'Decisões que orientam o produto')
bullets(p,[
'<b>Prospecção separada da produção.</b> Leads e oportunidades vivem no comercial. Somente negócios fechados geram projetos no Kanban.',
'<b>Operação conectada.</b> O fechamento reutiliza o cadastro, cria a venda, o projeto e os títulos a receber, sem redigitação.',
'<b>Financeiro confiável.</b> Valor vendido, recebimentos, despesas e previsão de caixa têm definições e datas próprias.',
'<b>Rotina sustentável.</b> Cadências e missões ajudam na execução; a proposta inicial é abordar 7 donos de negócio por dia útil.',
'<b>Web primeiro.</b> Interface responsiva, escura e verde; Next.js + TypeScript + Supabase, hospedados com Vercel para a aplicação.'
])
head(p,'Como ler este documento')
table(p,['Parte','Páginas'],[
['Leitura das referências, escopo e navegação','3 a 6'],['Requisitos funcionais e regras de operação','7 a 17'],['Direção visual e arquitetura recomendada','18 a 22'],['Acesso, qualidade, entregas e decisões','23 a 26'],['Fontes técnicas e rastreabilidade','27']],[400,109])
para(p,'<b>Status:</b> especificação proposta, com padrões assumidos claramente identificados. Este documento define o projeto; não representa software já implementado. Valores financeiros e registros usados como exemplos são fictícios.')

p=page('ANÁLISE DAS REFERÊNCIAS • 1/2','O que as telas ensinam','Observação das imagens fornecidas e adaptação para o contexto Gobime')
table(p,['Imagem','O que é visível','Decisão para a Gobime'],[
['01 • Cadência','Abas Painel, Hoje e Meus Leads; nichos; aquecer, engajar e abordar; atalhos sociais e marcar feito.','Criar uma fila diária orientada por próxima ação, com pendências e conclusão explícita.'],
['02 • Nova venda','Dados herdados do lead, valor, fechamento, contrato, parcelas, vencimento e comprovante.','Reutilizar cadastro e revisar o plano de cobrança antes de confirmar o fechamento.'],
['03 • Vendas','Cards por cliente, filtros de período, situação do contrato, recebido e andamento do projeto.','Manter venda, pagamento e execução como estados distintos, conectados por links.'],
['04 • Recebimentos','Parcelas pagas, abertas e atrasadas; valores totais; marcar pago e desfazer.','Criar contas a receber com baixa parcial, data real, comprovante e estorno auditável.']
],[92,197,220])
head(p,'O que muda na interpretação')
para(p,'A referência aproxima vendas, projetos e recebimentos dentro de uma mesma área. Para a Gobime, eles terão módulos próprios porque respondem a necessidades diferentes: vender, executar e controlar caixa. O vínculo entre eles permanece visível no detalhe do cliente e da venda.')
call(p,'O projeto pode estar entregue e ainda ter saldo a receber. A venda pode estar fechada e aguardar contrato ou entrada. Um estado não substitui o outro.')
para(p,'<b>Limite da evidência:</b> as capturas mostram interfaces e textos. Não comprovam como o site original persiste dados, aplica permissões, calcula métricas ou executa rotinas. As regras técnicas deste PRD são propostas para a Gobime.')

p=page('ANÁLISE DAS REFERÊNCIAS • 2/2','Da inspiração ao produto próprio','As oito imagens foram consideradas; a estrutura se adapta à gestão da empresa')
table(p,['Imagem','O que é visível','Decisão para a Gobime'],[
['05 • Projetos','Cards com prazo, atraso, progresso, tarefas e link do site.','Expandir para Kanban de produção, com etapas, bloqueios, responsáveis e histórico.'],
['06 • Tentativas','Primeiro contato, negociação, proposta, fechado, sem resposta e perdido; até cinco tentativas e texto para copiar.','Separar etapa comercial de tentativa de contato; resposta pausa a sequência automática de tarefas.'],
['07 • Dados','Backup, restauração, CSV e migração da versão antiga; menção a dados no navegador.','Persistir na nuvem; importar CSV com prévia e duplicidades; definir backup de banco e anexos.'],
['08 • Estrutura','Checklist com progresso; site, Perfil da Empresa no Google, WhatsApp, Behance, LinkedIn e parte de Instagram.','Checklist revisável da própria Gobime, com critérios objetivos, links, responsável e próxima revisão.']
],[92,197,220])
head(p,'O que vem do seu pedido')
para(p,'O Kanban exclusivo para negócios fechados, uma área financeira mais completa, a identidade verde e a possibilidade de uso como aplicativo são requisitos expressos do pedido. A meta de 7 abordagens por dia e o checklist de redes sociais também vêm da descrição do negócio.')
head(p,'O que é proposta deste PRD')
para(p,'Etapas detalhadas do Kanban, intervalos da cadência, formas de contar missões, permissões, despesas, recorrências e regras de consistência são escolhas recomendadas. A tela do desafio de 30 dias não foi fornecida; apenas seu item de menu aparece. Sua mecânica é definida aqui como proposta, sem atribuí-la ao site original.')
para(p,'Aulas, comunidade, premiações, Canva e assistente de IA aparecem no menu da referência, mas não entram no MVP. Não são necessários para gerir a Gobime. A identidade visual, os textos e os componentes serão próprios.')

p=page('ESCOPO E PREMISSAS','O que a primeira versão entrega','P0 = MVP obrigatório • P1 = próxima evolução • P2 = futuro condicionado ao uso')
table(p,['Prioridade','Incluído'],[
['P0 • Operação completa','Login; painel; Estrutura; CRM de leads e clientes; cadência; missão diária; modelos de abordagem; oportunidades e vendas; Kanban; tarefas; recebíveis; despesas; caixa; anexos; CSV; trilha de alterações.'],
['P1 • Ganho de eficiência','PWA instalável; missões configuráveis e desafio de 30 dias; receitas e despesas recorrentes; permissões adicionais para equipe; relatórios por origem; notificações push opcionais.'],
['P2 • Expansão','App nativo com Expo/React Native; portal do cliente; integrações oficiais de mensagens, cobrança e assinatura; apoio de IA; gestão de múltiplas empresas como produto SaaS.']
],[107,402])
head(p,'Premissas adotadas para avançar')
bullets(p,[
'Uso inicial por um gestor na Gobime. A estrutura dos dados inclui empresa e responsável para facilitar a futura entrada de equipe.',
'Idioma pt-BR, moeda BRL, datas dd/mm/aaaa e fuso America/Sao_Paulo. Não haverá multimoeda no MVP.',
'Uma oportunidade representa um escopo vendável. No MVP, cada venda fechada gera exatamente um projeto; um cliente pode ter várias vendas e projetos.',
'Contatos, confirmações de resposta, pagamentos e aceite de entrega são registrados manualmente. Não há envio automático nem conciliação bancária no MVP.'
])
head(p,'Fora do escopo inicial')
para(p,'Folha de pagamento, estoque, emissão fiscal, escrituração contábil, captura automática de leads, disparos em massa, IA autônoma, gestão de anúncios e edição de sites. O CRM poderá guardar links desses serviços quando forem úteis.')
call(p,'A primeira entrega deve completar uma jornada real de ponta a ponta. Uma coleção de telas sem persistência e sem vínculo entre venda, projeto e financeiro não atende ao MVP.')

p=page('ARQUITETURA DE INFORMAÇÃO','Navegação e visão do dia','RF-01 • Painel e acesso aos módulos')
table(p,['Menu','Conteúdo principal'],[
['Visão geral','Missão diária, ações vencidas e de hoje, projetos com prazo próximo, contas vencidas, resumo do mês.'],
['Prospecção','Hoje; leads; oportunidades; cadências; histórico de contatos.'],
['Clientes','Cadastro único, contatos, vendas, projetos, financeiro e linha do tempo.'],
['Vendas','Negócios fechados, condições comerciais, contrato e histórico.'],
['Projetos','Kanban; lista; detalhes; tarefas; prazos e bloqueios.'],
['Financeiro','Resumo; a receber; a pagar; movimentações; fluxo de caixa; recorrências em P1.'],
['Minha estrutura','Checklist de presença digital e organização comercial da Gobime.'],
['Modelos e missões','Biblioteca de abordagem e meta diária; editor avançado em P1.'],
['Configurações','Perfil, empresa, parâmetros, importar/exportar; acessos de equipe em P1.']
],[110,399])
head(p,'Comportamentos do painel')
para(p,'A data operacional é sempre visível. Mostrar pendências vencidas antes das de hoje; projetos em atraso antes dos próximos; títulos atrasados antes dos que vencem. Cada indicador abre a lista filtrada que explica seu número. Ação rápida: novo lead, registrar contato, nova oportunidade ou registrar despesa.')
para(p,'Filtros de período: hoje, semana, mês e intervalo personalizado. No painel, o período altera métricas comerciais e financeiras; a fila de trabalho continua sendo de hoje e vencidas, com esse rótulo explícito. Filtros e permissões se aplicam também à exportação.')
call(p,'Aceite RF-01: ao registrar uma abordagem, o contador diário muda uma única vez; ao receber uma parcela, o saldo a receber diminui e o caixa muda na data do recebimento.')

p=page('REQUISITOS • ESTRUTURA','A presença digital da Gobime','RF-02 • Checklist da própria empresa, sem travar a prospecção')
para(p,'Cada item possui nome, categoria, critério de qualidade, status, URL, observação, responsável, evidência opcional, última revisão e próxima revisão. Estados: Pendente, Em melhoria, Aprovado e Não se aplica. A revisão vencida gera alerta e não altera a aprovação sem avaliação humana.')
table(p,['Área','Critérios iniciais sugeridos'],[
['Instagram','Bio explica serviço e público; contato e link funcionam; identidade consistente; destaques e portfólio atualizados.'],
['WhatsApp Business','Perfil completo, horário, descrição dos serviços, link válido e respostas rápidas revisadas.'],
['Site da Gobime','Serviços, portfólio, chamada para contato, formulário funcional e boa navegação no celular.'],
['Perfil da Empresa no Google','Informações e contatos corretos, link do site e avaliação de aplicabilidade ao negócio.'],
['Portfólio / Behance','Projetos selecionados, contexto, entregáveis e links válidos; Behance pode ser Não se aplica.'],
['LinkedIn','Empresa e/ou perfil profissional com posicionamento, serviços e forma de contato.'],
['Base comercial','Modelo de proposta, contrato, briefing e apresentação comercial localizáveis e revisados.']
],[133,376])
head(p,'Regras e critérios de aceite')
bullets(p,[
'Progresso = itens aprovados ÷ itens aplicáveis. Não se aplica sai do denominador; se não houver itens aplicáveis, exibir “Sem itens para avaliar”.',
'Aprovar grava quem avaliou e quando. Reabrir preserva o histórico. Revisão inicial sugerida a cada 30 dias, configurável.',
'Itens podem ser criados e arquivados. Alterar o checklist não apaga as revisões anteriores. Falta de URL deve gerar orientação quando o critério exige link.',
'A avaliação é manual no MVP. O sistema não declara que um perfil está bom apenas por existir ou ter uma URL preenchida.'
])

p=page('REQUISITOS • CRM','Leads, empresas e clientes','RF-03 • Um cadastro, vários relacionamentos comerciais')
table(p,['Grupo','Campos e comportamento'],[
['Empresa / negócio','Nome obrigatório; nicho; cidade/UF; origem; site; Instagram; tags; responsável; observações. CPF/CNPJ e endereço completos apenas quando necessários à venda.'],
['Pessoa de contato','Nome; cargo/papel; indicador de dono/decisor; WhatsApp/telefone; e-mail; canal preferido; não contatar. Pelo menos um canal é necessário para iniciar abordagem.'],
['Lead','Empresa e contato principal; data de entrada; interesse; cadência ativa; última interação; próxima ação; situação de prospecção.'],
['Oportunidade','Título/serviço, cliente ou lead, valor estimado, etapa, previsão de fechamento, responsável e próxima ação. É a unidade do funil comercial.'],
['Visão do cliente','Cadastro com todas as oportunidades, vendas, projetos, títulos e interações. Cliente é uma empresa com ao menos uma venda fechada; histórico permanece após cancelamento.']
],[112,397])
head(p,'Organização e duplicidades')
para(p,'Buscar por nome, contato, e-mail, telefone e tags. Filtrar por nicho, cidade, origem, responsável, etapa e data da próxima ação. Normalizar telefone e e-mail; alertar possíveis duplicados por documento, telefone ou e-mail. Nome parecido é apenas sugestão. Empresas que compartilham contato exigem revisão, não fusão automática.')
para(p,'Mesclar registros exige escolha do cadastro principal e preserva interações e vínculos. Importações oferecem prévia dos conflitos. Arquivar mantém histórico; a exclusão de registros com vendas ou movimentações financeiras fica bloqueada em favor de cancelamento ou arquivamento.')
call(p,'Aceite RF-03: fechar uma segunda venda para o mesmo cliente cria uma nova venda e um novo projeto, preservando o mesmo cadastro e todo o histórico anterior.')

p=page('REQUISITOS • PROSPECÇÃO','Cadência que vira trabalho diário','RF-04 • Próxima ação explícita, atrasos visíveis e conclusão manual')
para(p,'A cadência é uma sequência versionada de tarefas. Cada etapa define objetivo, canal, orientação/modelo e intervalo em dias úteis desde a conclusão anterior. Ao iniciar, a primeira tarefa vence na data escolhida. Só uma etapa fica acionável por oportunidade. Padrão: segunda a sexta; feriados não são excluídos automaticamente no MVP.')
table(p,['Etapa','Quando','Ação proposta'],[
['1 • Aquecer','Início','Conhecer o negócio; se fizer sentido, seguir o perfil e interagir com conteúdo relevante.'],
['2 • Engajar','+1 dia útil','Interação contextual; identificar problema e pessoa responsável.'],
['3 • Abordar','+1 dia útil','Primeira abordagem direta. Registrar canal, destinatário e resumo.'],
['4 • Retomar 1','+2 dias úteis','Nova mensagem curta com contexto e motivo para conversar.'],
['5 • Retomar 2','+3 dias úteis','Apresentar exemplo ou benefício relacionado ao negócio.'],
['6 • Retomar 3','+4 dias úteis','Verificar interesse e propor um próximo passo simples.'],
['7 • Encerrar ciclo','+5 dias úteis','Quinta e última tentativa direta; sem resposta, encerrar o ciclo.']
],[109,85,315])
para(p,'<b>Datas:</b> a fila Hoje inclui tarefas com vencimento menor ou igual a hoje. A tarefa atrasada não é pulada pelo calendário. Ao concluí-la, gerar a próxima a partir da data efetiva informada. Ao adiar, exigir nova data; ao pausar, suspender a tarefa; ao retomar, escolher a data seguinte. Editar o modelo não altera ciclos já iniciados.')
para(p,'<b>Interrupções:</b> resposta recebida pausa a cadência e pede próxima ação manual. Não contatar cancela ações futuras para o contato em todas as oportunidades. Ganho, perda ou encerramento do ciclo interrompem a sequência correspondente. Nova tentativa após encerramento exige reativação explícita.')
call(p,'Aceite RF-04: concluir uma tarefa duas vezes, inclusive por repetição de requisição, gera somente uma interação e uma próxima tarefa. Abrir WhatsApp ou Instagram não marca contato como realizado.')

p=page('REQUISITOS • ROTINA COMERCIAL','Missões, tentativas e modelos','RF-05 / RF-06 • Incentivo à consistência com contagem verificável')
head(p,'Missão inicial: abordar 7 donos de negócio por dia útil')
para(p,'O rótulo será “Abordar 7 donos de negócio”, pois envio não comprova conversa. Conta o primeiro contato direto registrado com um dono/decisor por empresa e responsável naquele dia, por WhatsApp, Instagram, telefone, e-mail ou presencial. Curtir, seguir, copiar mensagem e abrir um canal não contam. Várias mensagens ao mesmo negócio contam uma vez. Respostas recebidas alimentam uma métrica separada de conversas iniciadas.')
para(p,'O número alvo é editável pelo gestor e vale dali em diante. Registros retroativos entram na data efetiva e não no dia do cadastro. Desfazer a interação recalcula a missão. Exibir 7/7 e também o total real, como 9 abordagens, sem premiar duplicação. Padrão sem metas em fins de semana.')
head(p,'Tentativas e próximas ações')
para(p,'O contador de tentativas diretas pertence à oportunidade/ciclo, não ao cliente inteiro. Aquecimento e engajamento não aumentam esse contador. Registrar tentativa solicita data/hora, canal e resumo; resultado pode ser Sem resposta, Respondeu, Reunião marcada ou Não contatar. “Sem resposta” após o limite encerra o ciclo e mantém a oportunidade aberta apenas se houver próxima ação de nutrição definida.')
head(p,'Modelos de abordagem')
para(p,'Biblioteca por canal, nicho e objetivo, com título e variáveis como {nome}, {empresa}, {servico} e {link_portfolio}. Mostrar prévia preenchida, destacar variáveis faltantes e permitir editar antes de copiar. Guardar a versão usada no registro de interação; copiar nunca dispara uma mensagem.')
head(p,'Evolução P1: desafio de 30 dias')
para(p,'Trinta dias úteis de execução, com missão diária, resumo semanal e progresso; a sequência é motivacional e não apaga trabalho por um dia perdido. Outras missões possíveis: cadastrar leads qualificados, enviar propostas e concluir follow-ups. Cada missão deve explicitar evento contado, deduplicação, período e alvo.')
call(p,'Aceite RF-05/06: duas abordagens ao mesmo negócio no dia contam 1; registrar uma resposta não soma outra abordagem; modelos com campos faltantes exibem aviso antes de copiar.')

p=page('REQUISITOS • VENDAS','Do interesse ao negócio fechado','RF-07 • Funil comercial e fechamento consistente')
para(p,'Etapas comerciais propostas: Novo → Em contato → Qualificado → Reunião/diagnóstico → Proposta enviada → Negociação → Ganho ou Perdido. Permitir pular etapas com histórico. A cadência cuida das ações de contato; a etapa comercial indica o estado da negociação. Não existe projeto em produção enquanto a oportunidade estiver aberta.')
head(p,'Registrar fechamento')
para(p,'Exigir cliente, contato principal, título e escopo resumido, serviço, valor final positivo, data de fechamento, responsável e plano de cobrança. Prazo de entrega pode estar “A definir”, gerando pendência. Documento e endereço são opcionais quando não necessários. Situação do contrato: Pendente, Enviado, Assinado ou Dispensado com justificativa.')
para(p,'O plano de cobrança permite entrada, parcelas iguais ou valores/datas personalizados. A soma deve coincidir com o valor final. Ajustar centavos na última parcela e mostrar prévia. Vencimentos mensais em dias inexistentes usam o último dia do mês; parcelas posteriores preservam o dia originalmente escolhido. Não há cobrança bancária automática.')
head(p,'Uma confirmação, quatro efeitos')
table(p,['Ordem lógica','Resultado da mesma transação'],[
['1 • Consolidar cliente','Reutilizar empresa e contatos; marcar a relação como cliente.'],
['2 • Fechar oportunidade','Registrar venda, escopo, valor e condições; mudar etapa para Ganho.'],
['3 • Abrir produção','Criar um único projeto em “Fechado / onboarding”, ligado à venda.'],
['4 • Planejar recebimentos','Criar títulos a receber e encerrar a cadência dessa oportunidade.']
],[139,370])
para(p,'Fechado significa aceite comercial registrado pelo gestor. Assinatura e pagamento são controles independentes. Iniciar produção pode exigir contrato assinado/dispensado e entrada quitada, conforme política configurada; o projeto já aparece no onboarding, com os bloqueios visíveis.')
call(p,'Aceite RF-07: falha em qualquer etapa não deixa venda parcial, projeto órfão ou parcelas duplicadas. Repetir a confirmação retorna os mesmos registros. Venda avulsa cria uma oportunidade ganha vinculada, preservando a regra do Kanban.')

p=page('REQUISITOS • PROJETOS','Kanban exclusivo de vendas fechadas','RF-08 • O quadro representa a produção contratada')
table(p,['Coluna inicial','Critério para avançar'],[
['Fechado / onboarding','Responsável, escopo e próximo passo definidos; verificar contrato e entrada conforme política.'],
['Briefing e materiais','Briefing mínimo concluído; textos, imagens e referências recebidos ou dispensados com justificativa.'],
['Design','Estrutura e direção visual preparadas; aprovação de design registrada para avançar.'],
['Desenvolvimento','Escopo implementado e disponível em ambiente de revisão.'],
['Revisão do cliente','Feedback consolidado; ajustes acordados e aceite registrado. Pode retornar a uma etapa anterior.'],
['Publicação','Checklist técnico final e autorização de publicação registrados; site em produção.'],
['Entregue','URL final, data real de entrega, documentação e aceite de entrega registrados.']
],[140,369])
para(p,'<b>Cartão:</b> projeto e cliente, serviço, responsável, prazo, dias em atraso, próxima tarefa, progresso por tarefas e indicadores de contrato/entrada. Valor da venda fica visível apenas a perfis com acesso financeiro. Filtros: responsável, serviço, cliente, prazo e bloqueio.')
para(p,'Arrastar entre colunas ou usar “Mover para”. Mudanças guardam etapa anterior, nova etapa, pessoa e data. Etapas com critérios obrigatórios abrem uma lista do que falta e não avançam silenciosamente. Movimentos para trás são permitidos e auditados.')
para(p,'<b>Pausado</b> e <b>Bloqueado</b> são condições sobre a etapa, com motivo, responsável pelo desbloqueio e próxima revisão. Pausar não prorroga prazo automaticamente. Cancelado sai do quadro ativo e vai ao histórico; não é etapa de produção. Entregues podem ser ocultados por padrão após 30 dias, sem exclusão.')
call(p,'Aceite RF-08: criar projeto para oportunidade aberta deve falhar também no servidor/banco. Não basta ocultar o botão. Cada projeto tem uma venda que já foi fechada, inclusive no histórico de cancelados.')

p=page('REQUISITOS • ENTREGA','O detalhe que mantém o trabalho andando','RF-09 • Escopo, tarefas, aprovações e encerramento')
head(p,'Página do projeto')
bullets(p,[
'<b>Resumo:</b> cliente, venda de origem, serviço, objetivo, responsável, etapa, condição, datas planejadas e reais.',
'<b>Escopo e materiais:</b> páginas/funcionalidades contratadas, itens fora do escopo, briefing, links e arquivos. Novas demandas viram pedido de mudança com decisão e impacto.',
'<b>Tarefas:</b> título, status, responsável, vencimento, prioridade e obrigatoriedade. Estados: A fazer, Em andamento, Concluída ou Cancelada com motivo.',
'<b>Entrega:</b> URL de prévia e produção, revisão do cliente, aceite, checklist de publicação e observações de suporte.',
'<b>Histórico:</b> alterações de prazo/etapa, comentários, aprovações e vínculos com documentos. Senhas de clientes não devem ficar em comentários ou anexos; guardar referência a cofre externo.'
])
head(p,'Regras de progresso e prazo')
para(p,'Progresso = tarefas concluídas ÷ tarefas não canceladas. Sem tarefas, mostrar “Sem tarefas”, nunca inventar percentual pela coluna. Estar em 100% não entrega o projeto automaticamente: ainda é necessário confirmar os critérios de entrega. Se um projeto entregue for reaberto, registrar motivo e retornar à etapa escolhida.')
para(p,'Atrasado = prazo planejado anterior à data local e projeto ainda não entregue/cancelado. Entrega hoje tem indicador próprio. Alterar prazo exige motivo e preserva data original para medir pontualidade. Projeto sem prazo aparece em “Prazo a definir”.')
head(p,'Checklist inicial de publicação')
para(p,'Responsividade; formulários e contatos testados; links; textos finais; domínio e HTTPS; metadados básicos; revisão de imagens; aprovação para publicar; acesso/documentação entregues. Itens variam pelo serviço e não equivalem a certificação técnica automática.')
call(p,'Aceite RF-09: um projeto entregue com parcela pendente continua em contas a receber. Mover uma coluna não baixa parcela nem altera o valor da venda. Cancelar a venda exige tratar também o estado do projeto e o saldo financeiro.')

p=page('REQUISITOS • FINANCEIRO','Números com significado explícito','RF-10 • Controle gerencial de vendas, recebimentos e caixa')
table(p,['Indicador','Definição e data de referência'],[
['Vendido no período','Soma do valor final das vendas pela data de fechamento. Exibir ajustes/cancelamentos separadamente e o total líquido comercial. Não somar propostas abertas.'],
['Recebido no período','Entradas efetivamente registradas por data do recebimento. Estornos e devoluções aparecem separados; recebido líquido = entradas menos saídas de devolução.'],
['A receber na data','Saldo aberto dos títulos emitidos até a data de corte, incluindo vencidos e futuros. Mostrar vencido e a vencer separadamente.'],
['A receber no período','Saldo aberto de títulos cujo vencimento está no intervalo. O rótulo deve diferenciar este total do saldo geral a receber.'],
['Despesas pagas','Pagamentos efetivos por data de saída; separar custos de projeto e despesas gerais por categoria.'],
['Resultado de caixa','Recebimentos líquidos de clientes menos despesas pagas. Aportes e retiradas são separados; não chamar este valor de lucro contábil.'],
['Saldo de caixa','Saldo inicial das contas + entradas - saídas até a data. Transferências entre contas não mudam o consolidado.'],
['Previsão de caixa','Saldo atual + recebíveis abertos futuros - obrigações futuras. Vencidos aparecem em faixa separada até definir nova previsão.']
],[135,374])
para(p,'O termo “faturamento” poderá aparecer acompanhado de “vendas fechadas”, para deixar claro o critério gerencial. Emissão fiscal e reconhecimento contábil de receita não fazem parte desta versão. Valores recebidos e vendidos nunca são somados como se fossem receitas diferentes.')
para(p,'Mostrar gráficos mensais de vendido e recebido, despesas por categoria e projeção dos próximos 30/60/90 dias. Todos os gráficos abrem as movimentações de origem. Recorrências previstas ainda não emitidas, em P1, formam uma série separada dos títulos já existentes.')
call(p,'Aceite RF-10: vender R$ 5.000 em setembro e receber R$ 2.000 no mês mostra R$ 5.000 vendidos, R$ 2.000 recebidos e R$ 3.000 ainda abertos, sem dupla contagem.')

p=page('REQUISITOS • FINANCEIRO','Receber, pagar e corrigir com histórico','RF-11 / RF-12 • Lançamentos e movimentações vinculados')
head(p,'Contas a receber e baixa')
para(p,'Título: cliente, venda, parcela, valor, vencimento, competência opcional, saldo e observação. Estados calculados: Aberto, Parcialmente pago, Pago, Cancelado; Atrasado é uma condição do saldo e vencimento. Baixa solicita valor, data efetiva, conta, meio de pagamento e comprovante opcional. Uma parcela pode ter várias baixas. Bloquear baixa maior que o saldo no MVP.')
para(p,'Taxas de recebimento entram como despesa vinculada: baixa bruta de R$ 1.000 com taxa de R$ 30 gera entrada de R$ 1.000 e saída de R$ 30 na mesma transação. O caixa líquido é R$ 970. Corrigir uma baixa cria estorno com motivo; o evento original permanece. Repetir a requisição não duplica caixa.')
head(p,'Contas a pagar e caixa')
para(p,'Despesa: descrição, fornecedor, categoria, valor, vencimento, data de pagamento, conta, comprovante e projeto opcional. Categorias iniciais: ferramentas, hospedagem, domínio, terceiros, marketing, impostos informados manualmente e outras. Permitir pagamento parcial. Saldo inicial, aportes, retiradas e transferências são tipos próprios, fora das receitas e despesas operacionais.')
head(p,'Alterações e cancelamentos')
para(p,'Após pagamento, não editar o valor original para apagar o passado. Renegociação substitui apenas saldo aberto por novos títulos, preservando origem. Cancelar venda encerra títulos ainda abertos conforme o acerto, registra ajuste comercial e trata o projeto na mesma operação. Quantias já recebidas exigem decisão explícita de retenção ou devolução; devolução produz saída de caixa vinculada. Não excluir registros financeiros liquidados.')
head(p,'Recorrências em P1')
para(p,'Mensalidade de manutenção/hospedagem e despesas repetidas: valor, dia-base, início, fim e vínculo com cliente/projeto quando aplicável. Gerar título por competência com chave única. Pausar encerra somente gerações futuras; títulos existentes continuam. Reajuste vale a partir da competência escolhida. Receita recorrente não cria novo projeto a cada mês.')
call(p,'Aceite RF-11/12: pagar R$ 1.000 de uma parcela de R$ 2.500 deixa R$ 1.500 abertos; estornar essa baixa restaura o saldo e reverte o caixa, com autoria e motivo.')

p=page('REQUISITOS • DADOS E ALERTAS','Importar, localizar e manter o histórico','RF-13 / RF-14 • Dados na nuvem e avisos acionáveis')
head(p,'Importação e exportação')
para(p,'MVP: CSV de empresas, contatos e leads, com modelo de colunas, UTF-8, mapeamento, prévia, validação por linha e identificação de duplicados. Nenhuma importação substitui silenciosamente a base. Usuário decide criar, atualizar campos selecionados ou ignorar cada conflito. Valores inválidos geram relatório com linha e motivo. Uma mesma operação repetida não cria registros extras.')
para(p,'Exportar listas de CRM e financeiro com os filtros atuais e permissões do usuário. Exportar CSV não equivale a backup completo: não preserva necessariamente todos os vínculos e anexos. Neutralizar células que possam virar fórmulas ao abrir em planilha. Importação de financeiro histórico fica em P1, após definir saldos iniciais para evitar dupla contagem.')
head(p,'Anexos e busca')
para(p,'Contratos, propostas, briefings e comprovantes em armazenamento privado, vinculados ao registro. MVP aceita PDF, PNG e JPEG até 10 MB por arquivo, como limite de produto proposto. Validar tamanho e conteúdo no servidor; download somente com autorização e link temporário. Falha de upload não deve ser apresentada como comprovante salvo.')
head(p,'Alertas dentro do sistema')
table(p,['Evento','Regra e destino'],[
['Ação comercial vencida','Agrupar em Hoje; concluir, adiar, pausar ou abrir lead.'],
['Entrega próxima / atrasada','Mostrar hoje, próximos 3 dias e atrasos; abrir projeto.'],
['Título vencido','Saldo positivo com vencimento anterior a hoje; abrir cobrança ou pagamento.'],
['Bloqueio / revisão','Exibir projetos bloqueados e itens de Estrutura com revisão vencida.']
],[153,356])
para(p,'A lista é calculada pelos dados atuais; não depende de o navegador ficar aberto. Em P1, notificações externas terão preferência por usuário e deduplicação por evento. Nenhum aviso interno envia cobrança ao cliente automaticamente.')
call(p,'Aceite RF-13/14: importar um CSV com duas linhas válidas e uma inválida mostra a prévia e o erro; só grava o lote válido após confirmação, sem apagar a base existente.')

p=page('JORNADA DE VALIDAÇÃO','Uma venda percorrendo todo o sistema','Cenário fictício de referência para construir e testar o MVP')
table(p,['Passo','Ação e resultado esperado'],[
['1 • Cadastrar','Cadastrar Clínica Aurora e Ana, dona do negócio. Iniciar cadência com próximo passo. Nada aparece no Kanban.'],
['2 • Abordar','Registrar primeira mensagem direta em 09/09. Missão diária soma 1; uma segunda mensagem para a clínica no dia não soma novamente.'],
['3 • Receber resposta','Registrar interesse. Cadência pausa; próxima ação passa a ser reunião em 10/09.'],
['4 • Negociar','Criar/atualizar oportunidade de site institucional por R$ 5.000. Etapa Proposta enviada. Continua fora da produção.'],
['5 • Fechar','Aceite comercial em 11/09. Entrada de R$ 2.000 e saldo de R$ 3.000 com datas revisadas. Criar venda, um projeto e dois títulos.'],
['6 • Receber entrada','Registrar R$ 2.000 em 11/09. Caixa +R$ 2.000; saldo a receber R$ 3.000. Contrato e entrada deixam de bloquear produção quando atendidos.'],
['7 • Produzir','Receber materiais, aprovar design, desenvolver, revisar e publicar. Uma despesa de terceiro de R$ 500 paga em setembro reduz o resultado de caixa para R$ 1.500.'],
['8 • Entregar','Confirmar entrega em 25/09. O projeto aparece em Entregue; os R$ 3.000 continuam abertos.'],
['9 • Receber saldo','Receber R$ 3.000 em 02/10. Outubro recebe R$ 3.000; setembro mantém R$ 5.000 vendidos e R$ 2.000 recebidos.']
],[87,422])
head(p,'Variações obrigatórias do mesmo cenário')
para(p,'Testar clique duplo em fechar venda; falha de rede na baixa; contrato pendente; entrega sem pagamento final; parcela parcialmente paga; reagendamento; estorno; venda cancelada com entrada já recebida; cliente com dois projetos; acesso sem permissão ao comprovante.')
call(p,'Resultado esperado: o gestor consegue reconstruir o caminho de cada valor e de cada projeto até a venda e o cliente de origem, sem consultar outra planilha.')

p=page('DIREÇÃO DE EXPERIÊNCIA','Escuro, verde e orientado à ação','Conceito visual proposto • Paleta a validar com os arquivos oficiais da marca')
p['blocks'].append(('mock',))
para(p,'A interface prioriza leitura, próximos passos e estados claros. Usar verde para ações primárias e indicadores positivos, âmbar para atenção, vermelho para atraso/erro e azul para informação. Todo estado deve ter texto ou ícone além da cor. A paleta abaixo é uma proposta, não uma reprodução de identidade oficial fornecida.')
table(p,['Token','Cor sugerida','Uso'],[
['Fundo / superfície','#0B1511 / #13231B','Ambiente escuro e cards.'],['Borda / texto secundário','#294336 / #A5B8AA','Separação e informação de apoio.'],['Texto principal','#F2F7F3','Títulos, valores e conteúdo.'],['Verde principal','#69E6A6','Botões com texto escuro e foco visual.']
],[150,158,201])
para(p,'Desktop: menu lateral, filtros persistentes, listas densas e detalhe em painel lateral quando não houver formulário complexo. Celular: navegação compacta, ações com toque confortável e Kanban por coluna/lista; “Mover para” evita depender de arrastar. Formulários longos usam página ou painel amplo, não modais estreitos.')
para(p,'Prever estados vazios com ação inicial, carregamento, erro recuperável, sem conexão, sem permissão e operação salva. Não indicar sucesso antes de confirmar gravação. Usar teclado, foco visível, rótulos de campos e contraste medido nas combinações reais.')

p=page('DECISÃO DE STACK','Web primeiro, com caminho para aplicativo','Recomendação técnica para este produto, baseada nos requisitos e nas fontes [1] a [6]')
table(p,['Camada','Escolha recomendada','Por quê'],[
['Aplicação','Next.js + React + TypeScript','Adequado às telas de gestão e à hospedagem desejada. Next.js tem integração documentada com Vercel [1].'],
['Interface','Tailwind CSS + componentes acessíveis','Tokens consistentes e componentes reaproveitáveis. Biblioteca concreta definida na implementação.'],
['Banco','Supabase PostgreSQL','Dados relacionais para clientes, vendas, títulos e projetos; PostgreSQL com serviços gerenciados [3].'],
['Identidade e arquivos','Supabase Auth + Storage','Centralizar login e anexos, com regras de acesso por empresa [3][4].'],
['Hospedagem','Vercel para aplicação; Supabase para dados','Aplicação e banco têm responsabilidades claras. Ambientes de teste e produção separados.'],
['Aplicativo futuro','PWA em P1; Expo/React Native em P2','Next.js documenta PWA [2]; Expo documenta integração com Supabase [6]. Compartilhar backend e tipos, sem prometer reutilização integral da interface.']
],[90,153,266])
head(p,'Por que essa escolha')
para(p,'O uso principal é gestão em navegador, com tabelas, formulários e Kanban. A recomendação é começar com React para web e manter as regras de negócio independentes da interface. React Native continua uma opção futura para necessidades nativas; partir dele agora acrescentaria decisões que não são necessárias para validar o CRM.')
para(p,'Supabase usa PostgreSQL, não MySQL. O gestor usará formulários; o projeto terá esquema e migrações versionados para evitar depender de edições manuais no banco. PWA significa uma experiência web instalável em plataformas compatíveis; operação financeira offline e publicação em lojas são etapas adicionais, não consequências automáticas [2].')
para(p,'<b>Sobre “banco do ChatGPT”:</b> o serviço específico não foi identificado no pedido. Este PRD adota Supabase como fonte oficial dos dados. Os vector stores consultados na OpenAI são voltados à busca em arquivos [7]; não foram escolhidos como registro transacional de clientes e pagamentos. Outra oferta pode ser avaliada quando identificada.')

p=page('ARQUITETURA TÉCNICA','Separar interface, regras e persistência','Proposta de implementação • Sem código de aplicação nesta entrega')
table(p,['Componente','Responsabilidade'],[
['Cliente web','Interface responsiva, filtros, formulários, sessão e ações. Sem chaves administrativas ou cálculos financeiros definitivos.'],
['Camada de aplicação','Validar permissões e dados; executar casos de uso; retornar erros consistentes; coordenar uploads e exportações.'],
['Domínio','Cadência, fechamento, movimentação de projeto, cálculo de saldo e estornos. Regras testáveis sem depender da tela.'],
['PostgreSQL','Persistir entidades; relações e restrições; transações; políticas de acesso; consultas para relatórios.'],
['Storage privado','Anexos autorizados, metadados no banco, links temporários e rotina própria de cópia de segurança.'],
['Rotinas programadas','Em P1, materializar recorrências e notificações com deduplicação e monitoramento. Fila de hoje já funciona por consulta no MVP.']
],[123,386])
head(p,'Operações críticas')
para(p,'Fechar venda, registrar baixa, estornar e cancelar venda devem ser operações transacionais no banco, expostas por camada autenticada. Enviar uma chave de idempotência por comando; chave única por empresa e operação impede duplicidade. Recebimentos concorrentes precisam bloquear/revalidar o saldo dentro da transação.')
para(p,'Movimentos do Kanban e edições de dados usam versão do registro para detectar alterações simultâneas. Se alguém alterou o registro, mostrar conflito e recarregar dados; não sobrescrever silenciosamente. Indicadores derivam das fontes de dados, evitando contadores independentes inconsistentes.')
head(p,'Ambientes e manutenção')
para(p,'Repositório com interface, módulos de domínio, serviços de dados, migrações SQL e testes. Desenvolvimento/homologação utilizam dados fictícios e banco separado. Produção tem variáveis próprias, domínio, HTTPS e monitoramento de erros. Alterar esquema exige migração revisável; restauração do banco é distinta de rollback da aplicação.')
call(p,'Regra estrutural: toda entidade operacional pertence a uma empresa. Toda operação verifica empresa, usuário e permissão no servidor e/ou nas políticas do banco, incluindo acesso direto à API.')

p=page('MODELO DE DADOS • 1/2','Cadastros e comercial','Modelo lógico inicial • Nomes técnicos propostos, sem exigir SQL do gestor')
table(p,['Entidade','Campos principais / relações'],[
['organizations / memberships','Empresa, fuso, moeda e configurações; vínculo entre usuário autenticado e empresa, papel e status.'],
['companies / contacts','Negócio, nicho, cidade, origem e documentos opcionais; vários contatos por negócio, canais e sinalização Não contatar.'],
['leads / opportunities','Lead ligado a empresa/contato; oportunidade com serviço, etapa, valor estimado e responsável. Empresa pode ter várias oportunidades.'],
['interactions','Oportunidade, contato, tipo, canal, data efetiva, resumo, autor, versão de modelo e vínculo com tarefa de cadência quando houver.'],
['cadence_templates / steps','Modelo versionado; etapas ordenadas, intervalo em dias úteis, canal e orientação.'],
['cadence_enrollments / tasks','Adesão de oportunidade a uma versão; status e próxima tarefa; conclusão, adiamento e pausa registrados.'],
['message_templates','Título, canal, nicho, objetivo, texto e versão.'],
['mission_targets','Meta por usuário, tipo e vigência. Contagem deriva de interações válidas; missão não mantém contador isolado.'],
['sales / sale_adjustments','Venda com opportunity_id único, valor, fechamento, contrato e escopo; ajustes comerciais com data, tipo, valor, motivo e autor.'],
['projects','sale_id obrigatório e único no MVP; etapa, condição, escopo, responsável, prazo original/atual e entrega real.']
],[167,342])
head(p,'Convenções e restrições')
para(p,'IDs estáveis; organization_id em entidades operacionais; created_at, updated_at, created_by e version nas entidades editáveis. Eventos possuem data efetiva e data de registro. Datas de vencimento usam DATE; instantes usam UTC e são exibidos no fuso da empresa. Valores monetários usam centavos inteiros ou decimal exato, nunca ponto flutuante.')
para(p,'Não permitir vínculos entre empresas diferentes. Uma oportunidade tem no máximo uma venda e uma cadência ativa. Criar projeto verifica fechamento da venda na mesma operação. Cadastros não são duplicados quando o lead se torna cliente; altera-se a relação comercial e preservam-se as chaves.')

p=page('MODELO DE DADOS • 2/2','Produção, financeiro e rastreabilidade','Relações suficientes para saldos verificáveis e relatórios consistentes')
table(p,['Entidade','Campos principais / relações'],[
['project_tasks / approvals','Projeto, tarefa, prazo, status, obrigatoriedade; aprovação por etapa, decisão, autor e data.'],
['project_events','Projeto, evento, etapa/prazo anterior e novo, motivo e autor.'],
['structure_items / reviews','Item da empresa, critérios, URL e status; revisões com evidência, responsável e data.'],
['receivables / payables','Título, cliente/fornecedor, venda ou projeto quando aplicável, valor original, vencimento e cancelamentos/ajustes vinculados.'],
['settlements','Baixa de um título: valor positivo, data, conta, meio e autor. Pode haver várias baixas por título; exatamente um título por baixa no MVP.'],
['cash_accounts / cash_entries','Conta e saldo inicial; entradas e saídas ligadas à baixa, devolução, aporte, retirada ou transferência. Chave do evento impede duplicação.'],
['reversals / refunds','Correção vinculada ao evento original com motivo; devolução de cliente ligada à venda e à saída real de caixa.'],
['recurrence_rules • P1','Tipo, valor, intervalo, dia-base, início/fim e próxima competência; título gerado com chave única regra + competência.'],
['attachments / audit_events','Metadados de arquivos e registro relacionado; eventos de mudanças sensíveis, importações e exportações.'],
['import_batches / command_keys','Lotes, prévias e erros por linha; chaves de idempotência, status e resultado de comandos críticos.']
],[166,343])
head(p,'Invariantes verificáveis')
para(p,'Saldo de título = valor vigente - baixas líquidas de estornos, nunca negativo. Toda baixa produz exatamente uma movimentação de caixa correspondente; taxas produzem despesa vinculada. Transferência gera duas pernas na mesma transação. Ajustes e devoluções preservam o vínculo com a venda e não apagam eventos anteriores.')
para(p,'Relatórios por data de corte consideram a data efetiva de cada evento. Cancelar hoje não remove silenciosamente uma venda dos relatórios brutos de meses anteriores; o ajuste comercial tem sua própria data. Índices iniciais: empresa + etapa, empresa + próxima ação, empresa + vencimento e empresa + cliente.')

p=page('ACESSO E CONFIABILIDADE','Dados da empresa sob controle','Requisitos de produto e engenharia para operar com clientes e valores')
head(p,'Acesso progressivo')
table(p,['Perfil','Permissão proposta'],[
['Administrador • P0','Gestão completa da própria empresa, financeiro, configurações e exportação. Login individual; sem cadastro público de empresas no MVP.'],
['Comercial • P1','Leads, contatos, oportunidades e vendas autorizadas; sem despesas, saldos de caixa ou comprovantes financeiros.'],
['Produção • P1','Projetos e materiais atribuídos; dados de contato necessários à entrega; sem valores comerciais/financeiros.'],
['Financeiro • P1','Vendas para contexto, contas, baixas, despesas e relatórios; sem administrar membros ou permissões.']
],[137,372])
para(p,'Autenticação, recuperação de conta e expiração de sessão. Aplicar isolamento por empresa nas tabelas expostas e regras de acesso aos arquivos. RLS fornece políticas por linha no PostgreSQL [4]; a existência do recurso não substitui testes de acesso permitido e negado. Chaves administrativas ficam apenas no servidor.')
head(p,'Histórico e privacidade por projeto')
para(p,'Registrar autor, instante e motivo em fechamentos, baixas, estornos, cancelamentos, mudanças de prazo e permissões. Não registrar senhas, tokens ou conteúdo integral de comprovantes em logs. Coletar apenas dados necessários; manter origem do contato e opção Não contatar. Definir retenção e processos de atendimento a solicitações antes da produção, conforme as obrigações aplicáveis ao negócio.')
head(p,'Backup e recuperação')
para(p,'Meta inicial proposta: cópia diária, perda máxima desejada de 24 horas e retorno em até 1 dia útil; validar recursos e orçamento antes de assumir esse compromisso. Backup do banco não inclui os objetos do Storage [5]. Planejar cópia separada de anexos e teste de restauração com registros e arquivos vinculados.')
para(p,'Exportação CSV não substitui recuperação. Restauração completa será procedimento administrativo documentado, com snapshot prévio e teste em ambiente isolado. Retenção de backups e disponibilidade de recuperação pontual dependem do plano contratado [5].')
call(p,'Aceite: usuário sem vínculo não lê nem altera dados por URL, API ou Storage. Restaurar a amostra deve recuperar cliente, venda, parcelas, projeto e comprovante associado.')

p=page('QUALIDADE E ACEITE','Como saber que o MVP está pronto','Metas propostas, medidas em ambiente de homologação com base representativa')
table(p,['Requisito','Critério verificável'],[
['RNF-01 • Usabilidade','Principais jornadas funcionam em 360 px de largura e desktop. Kanban acessível por menu de movimento e teclado; sem scroll horizontal na página inteira.'],
['RNF-02 • Resposta','Meta: primeira lista utilizável em até 3 s e salvar ação comum em até 2 s no percentil 95, em cenário de rede registrado. Uploads medidos separadamente.'],
['RNF-03 • Volume','Validar paginação e filtros com 10 mil leads, 500 projetos e 20 mil títulos; são dados de teste, não previsão de uso real.'],
['RNF-04 • Integridade','Fechamento e baixa resistem a repetição, concorrência e falha de rede sem duplicar registros ou produzir saldos negativos.'],
['RNF-05 • Acessibilidade','Foco visível, labels, navegação por teclado e estados não dependentes de cor. Meta de contraste: 4,5:1 para texto comum.'],
['RNF-06 • Operação','Erros identificáveis por código; logs sem segredos; alertas para falhas recorrentes; documentação de deploy e recuperação.'],
['RNF-07 • PWA em P1','Manifesto/ícones, instalação em plataformas de teste compatíveis e tratamento de atualização. Sem conexão, bloquear gravações financeiras e informar o estado.']
],[137,372])
head(p,'Testes que protegem o negócio')
para(p,'Unitários para centavos, parcelas, dias úteis, metas e saldos; integração para fechamento/estorno/cancelamento e isolamento; ponta a ponta para a jornada da página 17. Testar vencimento no dia 31, virada de mês/ano, ausência de tarefas, lead duplicado e nova venda para cliente existente.')
para(p,'Financeiro precisa reconciliar venda, títulos, baixas e caixa nos cenários de pagamento parcial, taxa, renegociação, estorno e devolução. Comparar os totais exibidos com consulta independente aos eventos de origem. Testes visuais cobrem tela vazia, formulário longo, filtros e erros.')
call(p,'Definição de pronto: critérios P0 aprovados, jornada completa executada, acessos negados testados, backup restaurado em amostra, documentação entregue e nenhum erro crítico conhecido de saldo ou vínculo.')

p=page('PLANO DE ENTREGA','Construir por jornadas completas','Ordem recomendada • Sem promessa de prazo antes de dimensionar a implementação')
table(p,['Marco','Escopo / evidência de conclusão'],[
['M0 • Base do produto','Revisar decisões abertas e critérios. Entregável: este PRD e fluxo navegável das telas principais na etapa seguinte.'],
['M1 • Fundamentos','Aplicação, login, empresa, banco, acesso, navegação, cadastros e Estrutura. Evidência: dados persistem e outro usuário não acessa a empresa.'],
['M2 • Rotina comercial','Leads, oportunidades, cadência, modelos, missão diária e importação CRM. Evidência: fila e contagem batem com interações.'],
['M3 • Venda até produção','Fechamento transacional, títulos e Kanban, tarefas, materiais e entrega. Evidência: só venda fechada cria projeto, sem duplicação.'],
['M4 • Gestão financeira','Baixas parciais, despesas, caixa, taxas, ajustes, cancelamento e relatórios. Evidência: cenário da página 17 reconciliado.'],
['M5 • MVP em uso','Responsividade, acessos, logs, exportações, backup e deploy Vercel/Supabase. Evidência: checklist de pronto aprovado com dados fictícios e teste operacional.'],
['M6 • Evolução P1','PWA, equipe, recorrências, desafio e notificações conforme a rotina observada. Cada recurso mantém critérios próprios.']
],[120,389])
head(p,'Backlog por dependência')
para(p,'RF-01 a RF-03 formam a base; RF-04 a RF-06 dependem dos cadastros; RF-07 integra comercial, projeto e títulos; RF-08/09 dependem da venda; RF-10 a RF-12 dependem dos eventos financeiros. RF-13/14 e requisitos de acesso/qualidade acompanham os marcos, sem serem adiados para um acabamento final.')
head(p,'Medir valor após começar a usar')
para(p,'Acompanhar: negócios abordados por dia; taxa de resposta por ciclo; conversão de oportunidades ganhas entre encerradas no período; tempo mediano do primeiro contato ao ganho; entregas no prazo original; saldo vencido; tarefas de hoje concluídas. Levantar linha de base nas primeiras 2 semanas e então definir metas comerciais, sem inventar objetivos de receita.')
para(p,'Custo deve considerar aplicação, banco, armazenamento, e-mail transacional, domínio e backup; recursos extras entram conforme necessidade. Não pressupor gratuidade em produção. Planos, preços e limites serão conferidos no momento da implantação.')

p=page('DECISÕES E RISCOS','Padrões adotados e pontos a validar','As escolhas abaixo permitem avançar sem transformar suposições em requisitos confirmados')
table(p,['Tema','Padrão neste PRD / validação futura'],[
['Usuários','Um gestor no MVP; equipe e papéis completos em P1. Validar quem precisará operar diariamente.'],
['Marca','Gobime em tema escuro com verde menta/esmeralda. Validar logo, fontes e cores oficiais antes de finalizar a UI.'],
['Serviços','Site institucional e landing page como exemplos; catálogo editável. Validar manutenção, loja virtual e outros serviços.'],
['Fechamento','Aceite comercial manual cria projeto em onboarding. Validar exigência de entrada/contrato para começar a produção.'],
['Cadência e missão','Sequência de 7 etapas, 5 contatos diretos no máximo e meta de 7 negócios por dia útil. Ajustar por experiência, canal e nicho.'],
['Financeiro','BRL e visão gerencial de caixa; lançamento manual. Validar contas, categorias, parcelamentos e saldos iniciais.'],
['Aplicativo','Web responsivo no MVP; PWA em P1. App nativo condicionado a necessidades reais de recursos do celular.'],
['Infraestrutura','Vercel + Supabase propostos. Confirmar orçamento, região, plano e retenção ao implantar.']
],[113,396])
head(p,'Riscos que alteram o desenho')
para(p,'<b>Confundir vendido com recebido:</b> mitigado por métricas e datas separadas. <b>Duplicar operação por clique/rede:</b> transação e idempotência. <b>Perder contexto entre cliente e projeto:</b> vínculos obrigatórios e histórico. <b>Excesso de contatos:</b> pausa por resposta, limite de tentativas e Não contatar.')
para(p,'<b>Escopo crescer antes de validar uso:</b> marcos P0 com jornada completa e P1 priorizado pela rotina. <b>Backup incompleto:</b> cópia de anexos separada. <b>Dados em dois dispositivos divergirem:</b> nuvem como fonte oficial e tratamento de conflitos. <b>App nativo custar retrabalho:</b> domínio e contratos de dados independentes da UI.')
call(p,'Próximo artefato recomendado: mapa de telas e protótipo navegável da jornada lead → venda → projeto → recebimento, seguindo os requisitos deste PRD. Nenhuma implementação ou publicação foi realizada nesta etapa.')

p=page('FONTES E RASTREABILIDADE','Base usada para as recomendações','Documentação técnica consultada em 05/09/2026; capacidades sujeitas à evolução dos fornecedores')
sources=[
('1','Vercel • Next.js on Vercel','https://vercel.com/docs/frameworks/full-stack/nextjs','Integração do framework com a hospedagem desejada.'),
('2','Next.js • Progressive Web Applications','https://nextjs.org/docs/app/guides/progressive-web-apps','Manifesto, service worker e evolução para PWA; suporte deve ser validado por plataforma.'),
('3','Supabase • Database overview','https://supabase.com/docs/guides/database/overview','PostgreSQL e relacionamento com os serviços da plataforma.'),
('4','Supabase • Row Level Security','https://supabase.com/docs/guides/database/postgres/row-level-security','Políticas de acesso por linha; fundamento para isolamento dos dados.'),
('5','Supabase • Database Backups','https://supabase.com/docs/guides/platform/backups','Backups conforme plano e ausência de objetos do Storage no backup de banco.'),
('6','Expo • Using Supabase','https://docs.expo.dev/guides/using-supabase/','Possibilidade de consumir o mesmo backend em futura aplicação Expo.'),
('7','OpenAI • Retrieval','https://developers.openai.com/api/docs/guides/retrieval','Busca em trechos de arquivos; usado para delimitar a opção citada genericamente no pedido.')
]
for n,title,url,desc in sources:
    para(p,f'<b>[{n}] {title}</b><br/><link href="{url}" color="#087F5B">{url}</link><br/>{desc}')
head(p,'Fontes de produto')
para(p,'Pedido do usuário e oito capturas anexadas, identificadas neste PRD como imagens 01 a 08 na ordem de envio. As imagens foram tratadas como referências visuais, não como instruções para executar ações. A análise das páginas 3 e 4 associa cada captura ao requisito correspondente.')
head(p,'Glossário curto')
para(p,'<b>Lead:</b> negócio com potencial de compra. <b>Oportunidade:</b> negociação de um escopo. <b>Venda:</b> negócio com aceite comercial. <b>Projeto:</b> produção originada na venda. <b>Título:</b> obrigação a receber/pagar. <b>Baixa:</b> registro de liquidação. <b>PWA:</b> aplicação web com recursos de instalação. <b>MVP:</b> primeira versão utilizável de ponta a ponta.')

def P(t,style='body'):
    return Paragraph(t,styles[style])

def draw_flow(c,f,y,w=CW,x=M):
    aw,ah=f.wrap(w,H)
    if y-ah<50:
        raise RuntimeError(f'Overflow page {c.getPageNumber()} at y={y:.1f}, element height={ah:.1f}')
    f.drawOn(c,x,y-ah)
    return y-ah

def top(c,num,p):
    c.setFillColor(HexColor('#FBFCFA'));c.rect(0,0,W,H,fill=1,stroke=0)
    c.setFillColor(GREEN);c.rect(0,H-9,W,9,fill=1,stroke=0)
    c.setFont('Arial-Bold',9);c.drawString(M,H-36,'GOBIME  /  CRM')
    c.setFillColor(MUTED);c.setFont('Arial',8);c.drawRightString(W-M,H-36,'PRD 1.0  •  05.09.2026')
    c.setFillColor(GREEN);c.setFont('Arial-Bold',8.4);c.drawString(M,H-74,p['kicker'])
    title=Paragraph(p['title'],ParagraphStyle('title',fontName='Arial-Bold',fontSize=22,leading=27,textColor=INK))
    y=draw_flow(c,title,H-88)
    y-=9
    if p['sub']:y=draw_flow(c,P(p['sub'],'small'),y)-17
    c.setStrokeColor(BORDER);c.line(M,38,W-M,38)
    c.setFont('Arial',7.8);c.setFillColor(MUTED);c.drawString(M,25,'Gobime • Documento de requisitos do produto • Proposta para implementação')
    c.setFont('Arial-Bold',8);c.drawRightString(W-M,25,f'{num:02d} / {len(pages)+1}')
    return y

def mock(c,y):
    height=194
    c.setFillColor(DARK);c.roundRect(M,y-height,CW,height,10,fill=1,stroke=0)
    c.setFillColor(HexColor('#13231B'));c.roundRect(M+10,y-height+10,85,height-20,6,fill=1,stroke=0)
    c.setFont('Arial-Bold',12);c.setFillColor(LIME);c.drawString(M+20,y-27,'gobime')
    for i,label in enumerate(['Visão geral','Prospecção','Clientes','Vendas','Projetos','Financeiro']):
        c.setFillColor(LIME if i==4 else HexColor('#A5B8AA'));c.setFont('Arial',8);c.drawString(M+20,y-51-i*19,label)
    c.setFillColor(HexColor('#F2F7F3'));c.setFont('Arial-Bold',12);c.drawString(M+109,y-28,'Projetos contratados')
    c.setFillColor(HexColor('#A5B8AA'));c.setFont('Arial',7.5);c.drawString(M+109,y-43,'Quadro de produção • Exemplo ilustrativo')
    x=M+109
    for i,(name,client,state) in enumerate([('Onboarding','Clínica Aurora','Entrada pendente'),('Desenvolvimento','Studio Horizonte','Entrega em 8 dias'),('Entregue','Ateliê Verde','Publicado')]):
        xx=x+i*128
        c.setFillColor(HexColor('#1C3025'));c.roundRect(xx,y-174,120,119,5,fill=1,stroke=0)
        c.setFillColor(HexColor('#F2F7F3'));c.setFont('Arial-Bold',8.5);c.drawString(xx+8,y-72,name)
        c.setFillColor(HexColor('#294336'));c.roundRect(xx+6,y-155,108,70,4,fill=1,stroke=0)
        c.setFillColor(HexColor('#F2F7F3'));c.setFont('Arial-Bold',8);c.drawString(xx+12,y-101,client)
        c.setFont('Arial',7);c.setFillColor(HexColor('#A5B8AA'));c.drawString(xx+12,y-115,'Site institucional')
        c.setFillColor(LIME);c.setFont('Arial',7);c.drawString(xx+12,y-137,state)
    return y-height-15

def cover(c):
    c.setFillColor(DARK);c.rect(0,0,W,H,fill=1,stroke=0)
    c.setFillColor(HexColor('#132A1E'));c.circle(W+22,565,250,fill=1,stroke=0)
    c.setStrokeColor(HexColor('#244D35'));c.setLineWidth(1)
    for rr in [170,215,260]:c.circle(W-15,565,rr,fill=0,stroke=1)
    c.setFillColor(LIME);c.setFont('Arial-Bold',30);c.drawString(M,H-89,'gobime')
    c.setFont('Arial',10);c.setFillColor(HexColor('#BED2C4'));c.drawString(M,H-115,'GESTÃO COMERCIAL E OPERAÇÃO')
    c.setFillColor(HexColor('#F2F7F3'));c.setFont('Arial-Bold',43)
    for i,line in enumerate(['Seu negócio,','do primeiro contato','à entrega.']):c.drawString(M,554-i*53,line)
    c.setFillColor(LIME);c.rect(M,361,58,5,fill=1,stroke=0)
    st=ParagraphStyle('cover',fontName='Arial',fontSize=14,leading=21,textColor=HexColor('#D1E0D5'))
    f=Paragraph('Documento de requisitos do produto<br/>CRM • Prospecção • Projetos • Financeiro',st);f.wrap(450,100);f.drawOn(c,M,280)
    xs=[M,M+174,M+348]
    for x,n,l in zip(xs,['01','02','03'],['Criar oportunidades','Entregar projetos','Controlar o caixa']):
        c.setFillColor(LIME);c.setFont('Arial-Bold',16);c.drawString(x,193,n)
        c.setFillColor(HexColor('#D1E0D5'));c.setFont('Arial',10);c.drawString(x,173,l)
    c.setStrokeColor(HexColor('#34503D'));c.line(M,118,W-M,118)
    c.setFont('Arial-Bold',10);c.setFillColor(HexColor('#F2F7F3'));c.drawString(M,93,'PRD v1.0  |  05 setembro 2026')
    c.setFont('Arial',9);c.setFillColor(HexColor('#A5B8AA'));c.drawString(M,73,'Base proposta para implementação • Uso interno Gobime')
    c.drawRightString(W-M,35,f'01 / {len(pages)+1}')
    c.showPage()

c=canvas.Canvas(str(PDF),pagesize=(W,H))
c.setTitle('Gobime CRM - PRD v1.0')
c.setAuthor('Gobime')
c.setSubject('Requisitos de CRM, prospecção, projetos contratados e gestão financeira')
cover(c)
qa=[]
for num,p in enumerate(pages,start=2):
    y=top(c,num,p)
    c.bookmarkPage(f'p{num}');c.addOutlineEntry(p['title'],f'p{num}',level=0)
    for b in p['blocks']:
        if b[0]=='p':y=draw_flow(c,P(b[1]),y)-9
        elif b[0]=='h':y=draw_flow(c,P(b[1],'h2'),y-5)-7
        elif b[0]=='call':
            t=Table([[P(b[1],'call')]],colWidths=[CW]);t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),LIGHT),('BOX',(0,0),(-1,-1),0.6,BORDER),('LEFTPADDING',(0,0),(-1,-1),13),('RIGHTPADDING',(0,0),(-1,-1),13),('TOPPADDING',(0,0),(-1,-1),12),('BOTTOMPADDING',(0,0),(-1,-1),12)]));y=draw_flow(c,t,y)-13
        elif b[0]=='table':
            widths=b[3] or [CW/len(b[1])]*len(b[1]); widths=[w*CW/sum(widths) for w in widths]
            data=[[P(x,'th') for x in b[1]]]+[[P(str(x),'cell') for x in row] for row in b[2]]
            t=Table(data,colWidths=widths,hAlign='LEFT')
            t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),GREEN),('ROWBACKGROUNDS',(0,1),(-1,-1),[HexColor('#F0F5F0'),HexColor('#FFFFFF')]),('VALIGN',(0,0),(-1,-1),'TOP'),('LINEBELOW',(0,1),(-1,-1),0.4,BORDER),('LEFTPADDING',(0,0),(-1,-1),9),('RIGHTPADDING',(0,0),(-1,-1),9),('TOPPADDING',(0,0),(-1,-1),8),('BOTTOMPADDING',(0,0),(-1,-1),8)]))
            y=draw_flow(c,t,y)-14
        elif b[0]=='mock':y=mock(c,y)
    qa.append({'page':num,'bottom_y':round(y,2),'title':p['title']})
    c.showPage()
c.save()
(ROOT/'tmp/pdfs/layout-check.json').write_text(json.dumps(qa,ensure_ascii=False,indent=2),encoding='utf-8')

def md(t):
    t=re.sub(r'<link href="([^"]+)"[^>]*>(.*?)</link>',r'[\2](\1)',t)
    return html.unescape(t.replace('<b>','**').replace('</b>','**').replace('<br/>','\n').replace('• ','- '))
lines=['# Gobime CRM - PRD v1.0','', 'Data: 05/09/2026. Status: proposta para implementação.','', 'Fonte editável do PDF. Requisitos P0 correspondem ao MVP; P1 e P2 são evolução.','']
for i,p in enumerate(pages,start=2):
    lines += ['## '+p['title'],'',p['sub'],'']
    for b in p['blocks']:
        if b[0] in ['p','call']:lines += [md(b[1]),'']
        elif b[0]=='h':lines += ['### '+b[1],'']
        elif b[0]=='table':
            lines += ['| '+' | '.join(b[1])+' |','| '+' | '.join(['---']*len(b[1]))+' |']
            lines += ['| '+' | '.join(md(str(v)) for v in row)+' |' for row in b[2]]
            lines += ['']
(DOCS/'PRD-Gobime-v1.0.md').write_text('\n'.join(lines),encoding='utf-8')
print(json.dumps({'pdf':str(PDF),'pages':len(pages)+1,'min_bottom':min(q['bottom_y'] for q in qa),'source':str(DOCS/'PRD-Gobime-v1.0.md')},ensure_ascii=False))

