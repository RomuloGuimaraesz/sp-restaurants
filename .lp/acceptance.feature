# language: pt
# Cenários de aceite da Rodada E — PRD v2.1, Figma run-e e design-system.
# Escopo: somente o novo e o alterado (RF-29 a RF-38, tokens novos e linhas mudadas RF-02, RF-22 e RF-25).
# Passos descrevem o que o visitante (ou quem usa tecnologia assistiva) observa.

Funcionalidade: Filtros e mensagens de sistema do SP Restaurants (v2.1)

  @R5 @R22 @R57 @R72 @C1
  Cenário: A faixa vermelha cobre a altura toda da expressão destacada
    Dado que abro a página de entrada em inglês ou português, no tema escuro ou claro, em 1440x900 ou 390x844
    Quando observo o título principal
    Então apenas a expressão "Land of Drizzle" ou "Terra da Garoa" fica sobre a faixa vermelha de acento
    E a faixa cobre a expressão inteira na altura toda da expressão, atrás dela, sem largura fixa
    E o texto da expressão continua legível sobre a faixa
    E nenhum outro elemento da entrada usa o vermelho de acento, exceto a aba selecionada e o botão de filtros aberto ou em foco

  @R8 @R9 @R29 @R30 @R31 @R32 @R33 @R39 @R51 @R52 @R75 @C2 @C3
  Cenário: Chips filtrando por cozinha, preço e bairro
    Dado que abro a entrada em inglês ou português
    Quando abro os filtros
    Então vejo três grupos de chips: cozinha com Modern, Creative, Italian e Japanese, preço com $$$ e $$$$, e bairro com Jardins, Pinheiros, Jardim Paulistano e Paraíso
    E em português os chips de cozinha usam os nomes localizados dos dados (Moderna, Criativa, Italiana e Japonesa), o preço continua em símbolos e os bairros têm o mesmo nome nos dois idiomas
    E cada chip é um botão que indica se está pressionado
    E dentro de um grupo vale OU e entre grupos vale E, e um grupo sem chip marcado não filtra
    E os filtros só escondem cards: a ordem por estrelas, os carrosséis e o roteiro continuam como estão
    E cada restaurante tem o seu bairro nos dados: D.O.M., Fame Osteria, Kuro, Murakami e Picchi em Jardins; Evvai, Jun Sakamoto e Maní em Pinheiros; Tuju em Jardim Paulistano; Kan Suke em Paraíso
    E os chips têm os estados padrão, hover, marcado com check e foco visível, com 32px de altura e área de toque de pelo menos 24x24px

  @R10 @R22 @R37 @R38 @C4
  Cenário: Botão de filtros com contador de filtros ativos
    Dado que estou na página de entrada
    Quando procuro o botão de filtros no fim da navegação por nível
    Então ele diz "Filters" ou "Filtros", tem um ícone de filtro e indica se o painel está aberto
    E o contador de filtros ativos só aparece quando há pelo menos um filtro marcado
    E o nome acessível do botão informa quantos filtros estão ativos, com singular quando for 1
    E nos estados aberto e em foco o botão mostra a faixa vermelha de acento como a aba selecionada, e o foco usa contorno em #6677CC com brilho válido em box-shadow 0 0 8px 4px
    E o botão existe também nas larguras abaixo de 1024px

  @R11 @R41 @R42 @R53 @C5
  Cenário: Filtros aplicam na hora no desktop e abrem numa folha inferior no celular
    Dado que abro a página de entrada em 1440x900
    Quando abro os filtros e marco um chip
    Então o painel aparece logo abaixo da navegação e o chip aplica o filtro na hora
    E o painel mostra os grupos de filtros e o rodapé com a contagem e o link de limpar
    Dado que abro a página de entrada em uma tela abaixo de 1024px, como 390x844
    Quando abro os filtros
    Então uma folha inferior sobe sobre um fundo escurecido com scrim
    E o foco fica preso dentro da folha, a tecla Esc fecha, e o botão "Mostrar N restaurantes" ou "Mostrar 1 restaurante" aplica e fecha
    E fechar sem aplicar descarta as mudanças e devolve o foco ao botão de filtros
    E a folha segue o desenho: alça, título "Filters"/"Filtros", ícone de fechar com nome acessível, chips que quebram linha e botão principal de largura total

  @R12 @R40 @C6
  Cenário: Limpar filtros é um link sublinhado
    Dado que há pelo menos um filtro ativo
    Quando observo as ações de limpar no painel, na barra de filtros ativos, no estado vazio ou na folha inferior
    Então "Clear filters" ou "Limpar filtros" aparece como texto sublinhado, sem caixa de botão
    E no estado sem resultados o link usa o texto aprovado "Clear all" ou "Limpar todos"
    E o link só aparece quando há pelo menos um filtro ativo
    E ao ativá-lo todos os filtros são limpos, os endereços e os resultados são atualizados e o toast de filtros limpos aparece
    E sem filtros ativos o link não é exibido, conforme a RF-32

  @R8 @R13 @R54 @C7
  Cenário: Filtros guardados no endereço e preservados ao trocar de idioma
    Dado que abro o endereço com os parâmetros cuisine, price e area, como ?cuisine=japanese,italian&price=3
    Quando a página carrega
    Então os filtros correspondentes já estão aplicados
    E cada mudança de filtro atualiza o endereço sem criar nova entrada no histórico
    E valores desconhecidos na URL são ignorados sem erro
    E ao trocar de idioma os mesmos filtros continuam ativos
    E recarregar a página mantém os filtros

  @R14 @R43 @R44 @R45 @R46 @C8
  Cenário: Nível vazio, nenhum resultado e anúncio do total
    Dado que os filtros não encontram restaurantes em um nível
    Quando observo os resultados
    Então o título do nível continua e aparece a caixa de nível vazio com o texto do copy deck
    E a navegação por nível continua com os três itens
    Dado que nenhum restaurante corresponde aos filtros em nenhum nível
    Quando observo os resultados
    Então aparece o estado vazio com título, texto e o link de limpar filtros
    E a cada mudança de filtro o total de resultados é anunciado em uma região aria-live educada
    E as frases de exemplo do Figma não substituem o texto oficial do copy deck

  @R2 @R15 @R28 @R36 @R37 @R38 @R39 @R40 @R41 @R42 @R43 @R44 @R45 @R46 @R47 @R48 @R49 @R50 @C9
  Cenário: Textos novos dos filtros e mensagens nos dois idiomas
    Dado que percorro os filtros e as mensagens em inglês e português
    Quando leio títulos de grupos, chips, contadores, botão de filtros, botão mostrar, links de limpar, textos de vazio, textos de mensagens e botões de fechar
    Então cada texto corresponde exatamente às chaves novas do copy deck no idioma da página
    E "Filters cleared" aparece em inglês e "Filtros limpos" em português
    E nenhum texto de exemplo do Figma substitui o copy deck
    E as cinco chaves aprovadas para as frases que só existem nos frames — filters.showing, filters.showing.restaurants, filters.tag.remove.sr, filters.clearAll e toast.filtersCleared.body — são usadas no lugar dos textos de exemplo
    E nenhum botão, chip, etiqueta ou rótulo tem largura fixa e nenhum texto é cortado ou sobreposto entre 360 e 1920px, inclusive com acentos em português

  @R15 @R23 @R24 @R25 @R26 @R27 @R28 @R55 @R56 @C10
  Cenário: Componente de mensagem de sistema e tokens novos
    Dado que vejo uma mensagem de sistema nos tons info, success, warning ou danger, inline, banner ou toast
    Quando observo a mensagem e os tokens do tema escuro ou claro
    Então os tokens success, warning, info e scrim existem com os valores do PRD, e a cor do tom aparece apenas no ícone e na barra de 2px à esquerda, nunca no texto
    E o texto usa as cores de texto primário e secundário sobre a superfície neutra, com borda de 1px a 7%, e o toast usa a borda a 25%
    E toda mensagem tem ícone de 20px e texto, e a cor nunca é o único sinal
    E o título é Figtree Medium 14px, o corpo Figtree Regular 14px e a ação Figtree Medium 14px sublinhada
    E o botão de fechar tem 16px e nome acessível do copy deck
    E no tema claro a superfície é branca, a borda é preta a 7% e os tons usam os valores claros do PRD

  @R16 @R47 @R55 @C11
  Cenário: Toast de filtros limpos com Desfazer
    Dado que tenho filtros ativos e limpo todos
    Quando o toast aparece
    Então vejo um toast de informação com o título "Filters cleared" ou "Filtros limpos", o texto de apoio aprovado com o total de restaurantes, a ação Desfazer e o botão de fechar
    E o toast tem papel status, o foco não vai para ele e a região é educada
    E sem ação o toast some em 6 segundos, e o tempo pausa enquanto o ponteiro ou o foco estão sobre ele
    E ao ativar Desfazer os filtros anteriores voltam, o endereço é atualizado e o toast fecha
    E ao fechar pelo botão o toast some na hora

  @R6 @R17 @R48 @R49 @R50 @R55 @R66 @R73 @C12
  Cenário: Sem armazenamento o roteiro avisa que não fica salvo
    Dado que o navegador bloqueia o localStorage
    Quando abro a tela do roteiro
    Então vejo um banner de aviso com o título e o texto do copy deck explicando que o roteiro não será salvo
    E o banner tem papel status, ícone de aviso, barra de tom e um botão de fechar com o rótulo do copy deck
    E o banner fica visível até ser fechado, e depois de fechado não volta na mesma aba
    E na página de entrada, com o armazenamento bloqueado, o banner não aparece
    E o roteiro continua funcionando até fechar a aba, sem erro

  @R7 @R18 @R55 @R65 @R74 @C13
  Cenário: PDF pronto mostra a mensagem de sucesso antes do link
    Dado que tenho um roteiro preenchido e gero o PDF
    Quando a geração termina
    Então no painel do PDF aparece a mensagem de sucesso inline com o texto "Your PDF is ready" ou "Seu PDF está pronto", acima do link Baixar PDF
    E a mensagem tem o tom success, ícone de check e papel status, sem corpo nem ação própria
    E o foco vai para o link Baixar PDF e o foco não é roubado pela mensagem
    E o nome do arquivo segue o copy deck

  @R7 @R19 @R55 @R62 @R74 @C14
  Cenário: Erro ao gerar o PDF usa a mensagem de erro do design system
    Dado que a geração do PDF falha
    Quando o erro aparece
    Então o painel do PDF mostra a mensagem inline de erro com o título "The PDF couldn't be generated." ou "Não foi possível gerar o PDF." e o texto de apoio aprovado
    E a mensagem tem o tom danger, ícone de alerta e é a única mensagem com papel alert na página
    E vejo as ações Tentar de novo e Imprimir pelo navegador, e os valores digitados continuam preenchidos

  @R2 @R34 @R35 @C15
  Cenário: Changelog da v2.1 no rodapé
    Dado que abro a página em inglês ou português
    Quando olho a linha de changelog no rodapé
    Então ela mostra a entrada mais recente com a data 2026-12-19 e o texto "v2.1: filter by cuisine, price and neighborhood." ou "v2.1: filtre por cozinha, preço e bairro."
    E as entradas anteriores, incluindo a v1.1 e a v2.0, continuam guardadas no arquivo de changelog
    E nenhuma assinatura da v1.0 aparece

  @R3 @R4 @R59 @R60 @R61 @R62 @R63 @R64 @R65 @R66 @R67 @R68 @C16
  Cenário: Fluxo completo dos filtros, das mensagens e dos critérios de lançamento
    Dado que abro a página de entrada em inglês ou português
    Quando marco Japanese e $$$
    Então vejo somente Kan Suke e Kuro
    Quando somo Pinheiros a esses filtros
    Então chego ao estado sem nenhum resultado
    Quando limpo os filtros
    Então o toast aparece e Desfazer devolve os dois restaurantes
    E recarregar o endereço mantém os filtros
    E trocar de idioma mantém os filtros
    E o fluxo do roteiro da v2.0 continua funcionando, com a mensagem de sucesso no PDF pronto e a de erro ao forçar uma falha
    E com o armazenamento bloqueado o banner de aviso aparece, fecha e não volta na mesma aba
    E as combinações representativas de tema e idioma de e-01 a e-07 seguem os frames e os tokens
    E a revisão visual cobre só o novo e o alterado, em até 4 lotes
    E a versão salva run-e do Figma está citada

  @R1 @R2 @R4 @R20 @R21 @R69 @R70 @R71 @R72 @R73 @R74 @R75 @R76 @R77 @C17
  Cenário: Decisões da Rodada E, mudanças e escopo aplicados
    Dado que confiro a entrega da v2.1 contra o PRD e o snapshot
    Quando reviso as decisões D13 a D21 e a tabela de mudanças da v2.0 para a v2.1
    Então os filtros por cozinha, preço e bairro com OU dentro do grupo e E entre grupos estão aplicados
    E o bairro usa os quatro chips e o campo área nos dados
    E o desktop aplica na hora e o celular usa a folha inferior com Mostrar N restaurantes
    E os filtros ficam na URL com history.replaceState
    E as quatro mensagens de sistema existem e role alert só aparece no erro
    E os tokens success, warning, info e scrim valem só para mensagens e a folha de filtros
    E a faixa do destaque fica na altura toda da expressão
    E o Desfazer da remoção do roteiro da v2.0 continua fora da Rodada E
    E o harness 0.4.0 está registrado e o snapshot cita a versão run-e
    E a linha "Fora" do PRD sobre filtros é tratada como desatualizada, valendo os novos requisitos de filtros

  @R78 @R60 @C19
  Cenário: Todos os assets passam na verificação com as limitações aceitas registradas
    Dado que confiro o manifesto de assets e os arquivos de produção
    Quando executo a verificação de assets do projeto
    Então todos os arquivos listados passam sem falhas
    E as 12 linhas com o tamanho mínimo ajustado ao arquivo atual continuam registradas como limitação aceita pelo humano
    E essas 12 linhas aparecem na linha final de entrega como itens de decisão humana

  @R2 @R58 @C18
  Cenário: Textos de anotação e exemplos dos frames não aparecem na interface
    Dado que percorro todas as telas e inspeciono o conteúdo e as imagens renderizadas
    Quando procuro textos de anotação ou exemplos dos quadros
    Então não encontro títulos, legendas, setas, marcadores de fluxo, linhas de dobra, rótulos de prancha ou textos de exemplo dos frames na interface
    E os textos oficiais vêm do copy deck e das chaves aprovadas
    E o scrim e as barras de tom decorativas ficam ocultos para leitores de tela
    E todo controle só com ícone tem nome acessível do copy deck
