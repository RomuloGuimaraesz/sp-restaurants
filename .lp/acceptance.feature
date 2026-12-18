# language: pt
# Cenários de aceite da landing page SP Restaurants (PRD v1.1, Figma run-c).
# Passos descrevem o que o visitante (ou quem usa tecnologia assistiva) observa.

Funcionalidade: Landing page SP Restaurants

  @R1 @R7 @R9 @R12 @R21 @R52 @R53 @R81 @R87 @R88 @R89 @R90 @R93 @R145 @C1 @C2 @C9 @C10
  Cenário: Primeira tela em inglês no desktop
    Dado que abro a página em inglês em uma tela 1440x900
    Quando o carregamento termina
    Então vejo um único título de nível 1 com "Top 10 Michelin-starred restaurants in the Land of Drizzle", com apenas "Land of Drizzle" em negrito sobre uma faixa vermelha da marca
    E vejo "Restaurants" como logotipo, não como título principal
    E vejo cabeçalho, três seções por estrela e rodapé em uma coluna de 1312px com margens laterais de 64px e espaçamentos de 16px
    E as fontes, tamanhos, pesos e cores do título, da navegação, dos cards e do rodapé correspondem ao desenho

  @R1 @R11 @R23 @R52 @R53 @R59 @R81 @R87 @R89 @R101 @R143 @R145 @C1 @C2 @C10 @C27 @C46
  Cenário: Versão em português no celular
    Dado que abro a página em português em uma tela 390x844
    Quando o carregamento termina
    Então o endereço é /pt/ e o documento está em português
    E vejo o título "Os 10 restaurantes estrelados do Guia Michelin na Terra da Garoa", com a faixa vermelha atrás de toda a expressão "Terra da Garoa"
    E o título longo e os demais rótulos se ajustam sem corte nem sobreposição, inclusive com acentos
    E o conteúdo ocupa 358px com margens de 16px

  @R59 @R101 @R143 @R144 @R145 @R146 @R147 @R148 @R149 @R150 @R151 @R152 @R153 @R154 @R155 @R156 @R157 @R158 @R159 @R160 @R161 @R162 @R163 @R164 @C11 @C26 @C27
  Cenário: Todos os textos de interface seguem o copy deck nos dois idiomas
    Dado que percorro a página em inglês e em português
    Quando leio títulos, abas, cards, botões dos carrosséis, botão de pausa, link de pulo, seletores do rodapé, aviso, changelog e metadados
    Então cada texto corresponde exatamente à chave do copy deck no idioma da página, com as alterações aprovadas para o português
    E em português leio "3 estrelas", "2 estrelas" e "1 estrela", o aviso "Este é um projeto independente, sem afiliação com a Michelin. MICHELIN é uma marca de seus titulares.", "Guia Michelin" no título e "MICHELIN" em maiúsculas nos demais textos
    E a linha de changelog usa "Change log: {entry}" nos dois idiomas e o nome acessível do vídeo é "Drizzle effect background video" em inglês e "Vídeo de efeito de garoa" em português
    E nenhum botão, aba ou rótulo tem largura fixa ou texto cortado entre 360 e 1920px
    E as fontes Ubuntu e Figtree são exibidas sem buscar arquivos de fontes fora do site

  @R12 @R80 @R90 @R99 @C3
  Cenário: Marca e composição do cabeçalho
    Dado que abro a página em 1440x900 e em 390x844
    Quando observo o cabeçalho
    Então vejo a marca "Restaurants" com o símbolo e a palavra em gradiente, o divisor e o título ao lado no desktop, e empilhados no mobile
    E o cabeçalho tem 328px de altura com a navegação de 49px na base
    E o fundo do cabeçalho não atrapalha a leitura da marca nem do título

  @R25 @R64 @R99 @R135 @R136 @C4
  Cenário: Vídeo de garoa com quadro estático e fallback
    Dado que abro a página em uma conexão móvel
    Quando o carregamento termina
    Então vejo uma imagem estática no cabeçalho antes de o vídeo de garoa aparecer
    E o vídeo não tem áudio, repete em loop, ocupa no máximo 1,5 MB em MP4 e não é o maior elemento da primeira dobra
    E com preferência por menos movimento ou economia de dados, vejo apenas o quadro estático e o botão de pausa não é exibido
    E um leitor de tela anuncia o vídeo como "Drizzle effect background video" em inglês ou "Vídeo de efeito de garoa" em português

  @R2 @R25 @R109 @R131 @R132 @R157 @C5
  Cenário: Botão de pausa do vídeo
    Dado que estou na página em 1440x900 ou 390x844
    Quando chego ao botão de pausa no canto inferior direito da área do vídeo, acima da navegação de estrelas e sem cobri-la
    Então no desktop ele fica alinhado à borda direita do conteúdo do cabeçalho a 112px da borda da tela e 16px acima da navegação, e no celular a 32px da borda da tela e 16px acima da navegação
    E ele mede 24x24px, tem fundo preto a 7% com desfoque de 8px, cantos retos e sem borda, ícone em SVG inline de traço 1,5px na cor #A1A1A1 que fica #EDEDED no hover em 150ms, e foco de 2px em #6677CC com brilho de 25%
    E ao ativá-lo o vídeo pausa; ao ativá-lo de novo, retoma, e o nome acessível muda entre "Pause background video" e "Play background video" (ou "Pausar vídeo de fundo" e "Reproduzir vídeo de fundo")
    E ele é o segundo ponto da ordem de tabulação, depois do link de pulo
    E com preferência por menos movimento ou economia de dados ele não é exibido

  @R54 @R103 @R110 @R128 @R146 @R147 @R148 @R168 @C6 @C7
  Cenário: Navegação fixa por estrelas e indicação do nível visível
    Dado que estou na página em 1440x900
    Quando rolo até a seção de 2 estrelas
    Então a navegação por 3, 2 e 1 estrela continua visível no topo com o fundo desfocado
    E a aba "2 Stars" fica selecionada com o número e o rótulo claros, linha inferior de 1px e faixa vermelha de 5px centralizada sob a borda
    E ao clicar ou ativar pelo teclado a aba "1 Star", a página me leva à seção de 1 estrela
    E ao passar o ponteiro sobre uma aba, o rótulo fica claro em 150ms
    E ao focar pelo teclado, vejo contorno e brilho na cor de foco

  @R27 @R52 @R128 @C8
  Cenário: Estrutura semântica e hierarquia de títulos
    Dado que inspeciono a página com leitor de tela
    Quando percorro as regiões e os títulos
    Então encontro cabeçalho, navegação, conteúdo principal e rodapé como regiões distintas
    E há um único título de nível 1, um título de nível 2 para cada nível de 3, 2 e 1 estrelas e um título de nível 3 para cada restaurante, sem pular níveis
    E os controles interativos são botões ou links reais

  @R7 @R12 @R19 @R21 @R33 @R68 @R69 @R70 @R71 @R72 @R73 @R74 @R75 @R76 @R77 @R78 @R79 @R80 @R81 @R82 @R83 @R84 @R85 @R86 @R87 @R88 @R89 @R90 @R91 @R92 @R93 @R94 @R95 @R98 @R167 @C9 @C10 @C11 @C12 @C46
  Cenário: Grade, tokens e tipografia nas quatro combinações de tema e idioma
    Dado que abro a página em 1440x900 e em 390x844
    Quando percorro as combinações escuro/inglês, escuro/português, claro/inglês e claro/português
    Então cada combinação usa os tokens de fundo, texto, borda, acento e foco do seu tema, sem cores soltas em componentes e sem texto branco puro
    E textos sobre fotos continuam claros nos dois temas, enquanto rodapé e cards sem foto seguem os tokens do tema claro
    E a grade, as alturas de 328px, os cards, os recuos e os espaçamentos correspondem ao desenho nas duas larguras
    E as fontes Ubuntu e Figtree aparecem apenas nos tamanhos e pesos definidos
    E não há sombras, brilhos ou desfoques além do foco, da seta, do desfoque de 4px da navegação e do desfoque de 8px do botão de pausa
    E o único acento vermelho aparece na expressão destacada do título e na aba selecionada

  @R79 @R86 @R115 @R116 @R117 @R118 @R119 @R120 @R121 @R122 @R123 @R124 @R125 @R140 @C13
  Cenário: Fontes locais e contraste dos tokens
    Dado que bloqueio recursos de outros domínios e verifico os pares de cores dos tokens
    Quando a página carrega
    Então os textos aparecem nas fontes Ubuntu e Figtree hospedadas no próprio site, sem nenhum pedido a domínio de terceiros
    E os contrastes de texto, acento e foco atingem os limites da tabela do PRD
    E o vermelho de acento continua com pelo menos 3:1 sobre o preto

  @R97 @R118 @R126 @C14
  Cenário: Gradiente dos cards e exceção de contraste sobre foto
    Dado que abro cards de 3, 2 e 1 estrela em 1440x900 e 390x844
    Quando observo o texto sobre as fotos
    Então cada card usa o gradiente diagonal do Figma para o seu tamanho e largura, e os gradientes ficam ocultos para leitores de tela
    E o nome e a cozinha permanecem legíveis sobre o gradiente
    E o caso de texto cinza sobre foto muito clara é registrado como exceção aceita, sem reprovar o design

  @R58 @R104 @R105 @R111 @R133 @R142 @R150 @R152 @R168 @C15
  Cenário: Detalhes do card aparecem no hover e no foco do teclado
    Dado que estou em uma tela com ponteiro sobre um card de restaurante
    Quando passo o ponteiro sobre o card
    Então a borda fica mais forte, a foto cresce suavemente e preço, link Site, endereço e crédito da foto aparecem em 300ms
    E os detalhes não somem enquanto o ponteiro ou o foco permanecem sobre eles
    E ao tabular, o card é o primeiro ponto de parada e o link Site é o seguinte; o link abre em nova aba com proteção e nome acessível "Site de {nome}, abre em nova aba"
    E ao focar o link Site, o card mantém os detalhes visíveis e o link recebe contorno próprio

  @R58 @R75 @R102 @R104 @R105 @R168 @C15 @C36
  Cenário: Foco visível no card e no link Site
    Dado que navego por teclado até um card
    Quando o card recebe o foco
    Então vejo o contorno e o brilho na cor de foco, e os detalhes do card aparecem
    E ao passar para o link Site, o contorno de 2px aparece no link e o card continua mostrando os detalhes
    E ao pressionar Enter, o site do restaurante abre em nova aba

  @R57 @R58 @R114 @R131 @R133 @C15 @C34
  Cenário: Toque no card e nas setas no celular
    Dado que estou em uma tela de toque de 390x844
    Quando toco uma vez em um card
    Então preço, link Site, endereço e crédito aparecem
    E um toque seguinte alcança o link Site, e um toque fora fecha os detalhes
    E o link Site, as opções do rodapé e as setas têm área de toque de pelo menos 24x24px
    E consigo deslizar o carrossel de 1 estrela com o dedo

  @R51 @R62 @R69 @R70 @R91 @R92 @R94 @C16
  Cenário: Card sem foto e dados incompletos não quebram o layout
    Dado que a foto de um restaurante não carrega e outro restaurante tem site e outros campos nulos
    Quando a página é exibida em 1440x900 e 390x844
    Então o restaurante sem foto aparece como card tipográfico com nome e cozinha, na mesma altura dos outros cards
    E o card sem foto usa a superfície do tema e mantém borda, cantos retos e recuos iguais aos demais
    E campos nulos não deixam buracos nem espaços vazios no card
    E endereços longos quebram em linhas dentro do card sem cobrir o nome nem os vizinhos
    E as larguras dos cards continuam 1312px, 426.6px, 358px ou 310px conforme a seção e a largura da tela

  @R47 @R51 @R63 @C17
  Cenário: Dados de um único arquivo movem o restaurante de nível
    Dado que altero o número de estrelas de um restaurante em content/restaurants.json
    Quando recarrego a página
    Então o restaurante aparece na seção do novo nível, sem editar nenhum componente
    E a versão para agentes em /restaurants.json e os dados estruturados da página refletem a mesma mudança

  @R8 @R10 @R20 @R22 @R34 @R35 @R36 @R37 @R38 @R39 @R40 @R41 @R42 @R43 @R44 @R45 @R46 @R50 @R169 @C18 @C47
  Cenário: Os 10 restaurantes conferidos aparecem na ordem correta
    Dado que abro a página em inglês e em português
    Quando percorro as três seções de estrelas
    Então vejo exatamente os 10 restaurantes selecionados da tabela do PRD, com nome, estrelas, cozinha traduzida, preço, site, endereço e crédito corretos, apresentados como uma seleção pessoal e não como ranking ou guia completo
    E a ordem é Evvai e Tuju em 3 estrelas; D.O.M. em 2 estrelas; Fame Osteria, Jun Sakamoto, Kan Suke, Kuro, Maní, Murakami e Picchi em 1 estrela
    E "D.O.M." aparece com ponto final e o arquivo registra a edição 2026, a data 13/04/2026 e a conferência em 18/12/2026
    E cada restaurante traz a URL de origem exata conferida em 18/12/2026 e cada foto consta como não licenciada no arquivo de dados
    E nenhum dos restaurantes excluídos aparece na página

  @R48 @R130 @R142 @R151 @R153 @R119 @C19
  Cenário: Preço e estrelas são compreensíveis para leitores de tela
    Dado que uso leitor de tela na página em inglês e em português
    Quando ouço o preço e o nível de estrelas de cada restaurante
    Então o preço visual aparece como símbolos de $ a $$$$ e é anunciado como "Price: 4 of 4" ou "Preço: 4 de 4"
    E as estrelas são anunciadas por extenso, como "3 MICHELIN stars" ou "3 estrelas MICHELIN", sem usar logotipo ou símbolo oficial do Guia MICHELIN
    E o contraste do texto claro sobre o destaque vermelho atende ao limite de leitura

  @R6 @R49 @R134 @R152 @C20
  Cenário: Fotos têm texto alternativo e crédito nos dois idiomas
    Dado que uso leitor de tela na página em inglês e em português
    Quando chego às fotos dos restaurantes
    Então cada foto tem um texto alternativo que descreve o prato no idioma da página
    E o crédito "Photo: {crédito}" ou "Foto: {crédito}" aparece ao revelar os detalhes do card
    E os gradientes e fundos decorativos não são anunciados

  @R55 @R95 @R154 @R155 @R156 @C21
  Cenário: Carrossel de 3 estrelas avança um card por vez
    Dado que estou em 1440x900 na seção de 3 estrelas
    Quando observo a seção e avanço com o botão Próximo
    Então vejo um card por vez na largura do conteúdo e 48px do card seguinte na borda direita
    E o botão Próximo fica sobre o gradiente colado à borda direita
    E ao avançar para o último card, Próximo some e Anterior aparece; o carrossel não avança sozinho
    E a seção funciona igualmente com 1 a 4 restaurantes, sem mudar código

  @R56 @C22
  Cenário: Nível de 2 estrelas sem carrossel com um único restaurante
    Dado que existe apenas D.O.M. na seção de 2 estrelas
    Quando abro a página em 1440x900 e em 390x844
    Então vejo um único card na largura toda do conteúdo, sem setas nem carrossel

  @R56 @R63 @C22
  Cenário: Nível de 2 estrelas vira carrossel com dois ou mais restaurantes
    Dado que existem dois ou mais restaurantes na seção de 2 estrelas
    Quando abro a página
    Então a seção passa a se comportar como carrossel, com um card por vez, 48px do seguinte visível e botões Próximo e Anterior nas mesmas regras do carrossel de 3 estrelas

  @R57 @R92 @R94 @R95 @R96 @R106 @R112 @R131 @R154 @R155 @R156 @C23 @C24
  Cenário: Carrossel de 1 estrela pagina de três em três no desktop
    Dado que estou em 1440x900 na seção de 1 estrela
    Quando observo os cards e uso os botões Próximo e Anterior
    Então vejo três cards de 426.6px, com 16px entre eles e 48px do quarto card na borda direita
    E o primeiro avanço mostra os cards 4 a 6 e o último mostra os cards 5 a 7 alinhados à direita
    E Anterior só aparece depois do primeiro avanço e Próximo some no último card
    E o carrossel não avança sozinho, aceita setas do teclado e gesto de deslizar, e a posição "1 de 3" é anunciada para leitores de tela
    E a seta tem 64px de largura, gradiente preto de 25% a 0%, seta de 1.5px clara, anda 4px no hover em 200ms e mostra foco visível de 4px

  @R57 @R96 @R112 @R114 @R131 @R155 @R156 @C23 @C25 @C34
  Cenário: Carrossel de 1 estrela avança de um em um no mobile e nos breakpoints intermediários
    Dado que estou em 390x844 na seção de 1 estrela
    Quando deslizo ou uso o botão Próximo
    Então vejo um card de 310px por vez e 48px do seguinte na borda direita, avançando de um em um
    E em larguras entre 640 e 1023px vejo dois cards, e a partir de 1024px vejo três, sempre com 48px do seguinte visíveis
    E os botões dos carrosséis têm nomes acessíveis nos dois idiomas e a posição anunciada é atualizada a cada avanço

  @R59 @R11 @R23 @R33 @R143 @C26
  Cenário: Rotas e idiomas em inglês e português
    Dado que abro a raiz do site em inglês
    Quando escolho "Português" no seletor de idioma
    Então vou para /pt/, com o documento em português e o seletor marcando Português como opção atual
    E a página em inglês está em / com o idioma inglês declarado
    E as duas versões apontam uma para a outra com hreflang e todo texto de interface vem dos arquivos de tradução

  @R24 @R33 @R60 @R78 @R107 @R160 @C28
  Cenário: Tema escuro por padrão, seletor System/Dark/Light e persistência
    Dado que é minha primeira visita ao site
    Quando a página termina de carregar
    Então o tema escuro aparece e a opção Dark é a atual no seletor do rodapé, na ordem System, Dark, Light (Sistema, Escuro, Claro em português)
    E ao escolher Light, o tema claro é aplicado imediatamente e continua após recarregar a página, sem piscar o tema errado
    E ao escolher System, o tema segue a preferência do meu sistema operacional
    E as quatro combinações de tema e idioma continuam legíveis

  @R4 @R61 @R86 @R94 @R168 @C29
  Cenário: Rodapé reúne seletores, aviso e changelog na ordem do Figma
    Dado que estou na página em 1440x900 e em 390x844
    Quando olho para o rodapé
    Então vejo o fundo decorativo e os itens na ordem: seletor de idioma, seletor de tema, aviso de não afiliação e linha de changelog
    E os textos usam Ubuntu 16px, com a opção atual em negrito e sublinhada
    E não vejo a assinatura da versão 1.0

  @R61 @R75 @R102 @R107 @R113 @R131 @R168 @C30 @C36
  Cenário: Opções do rodapé são botões com estados e foco
    Dado que tabulo até os seletores do rodapé
    Quando passo pelas opções de idioma e depois pelas de tema
    Então cada opção é um botão próprio, sem bandeiras e sem ponto separador visível entre as opções
    E a opção atual é clara, em negrito e sublinhada; as inativas são secundárias e viram claras sem sublinhado no hover em 150ms
    E cada opção tem área de toque de pelo menos 24x24px
    E ao focar uma opção, vejo contorno e brilho na cor de foco

  @R4 @R5 @R65 @R161 @R162 @R169 @C31
  Cenário: Aviso de não afiliação e changelog com a entrada mais recente
    Dado que leio o rodapé em inglês e em português
    Quando chego ao aviso e à linha de changelog
    Então o aviso de não afiliação corresponde ao texto aprovado nos dois idiomas, com "MICHELIN" em maiúsculas, e quebra em duas linhas no desktop e três no mobile
    E o changelog mostra a data 2026-12-18 e a linha "v1.1 launch: curated Top 10 São Paulo Michelin-starred restaurants." em inglês ou "lançamento v1.1: curadoria dos 10 restaurantes estrelados de SP." em português, não o espaço vazio do Figma
    E a assinatura antiga da versão 1.0 não aparece

  @R108 @R109 @R110 @R111 @R112 @R113 @R127 @R129 @R158 @R168 @C32 @C33
  Cenário: Link de pulo e ordem completa de tabulação
    Dado que começo a navegar por teclado no topo da página
    Quando pressiono Tab repetidamente
    Então o primeiro foco é o link "Skip to content" (ou "Pular para o conteúdo"), visível só com foco, e Enter leva ao conteúdo principal
    E a seguir vêm o botão de pausa do vídeo, as abas 3, 2 e 1 estrela, cada card seguido do seu link Site, as setas de cada carrossel depois dos seus cards, as opções de idioma e depois as de tema
    E todos os controles são acionáveis pelo teclado, com foco visível, sem armadilha de foco

  @R18 @R75 @R115 @R118 @R126 @R137 @R167 @C36 @C37
  Cenário: Acessibilidade verificada nas combinações principais
    Dado que navego com teclado e leitor de tela e rodo uma verificação automática de acessibilidade
    Quando percorro a página em 1440x900 e 390x844, nos temas escuro e claro
    Então não encontro violações críticas ou sérias
    E todos os controles mostram foco visível na cor de foco, e a única exceção de contraste é o texto sobre foto aceito pelo autor

  @R12 @C38
  Cenário: Legendas do frame de estados não aparecem na página
    Dado que percorro a página publicada
    Quando leio todo o conteúdo visível
    Então não vejo o título "States", legendas de estado nem notas de documentação do Figma

  @R27 @R58 @R63 @R67 @R163 @R164 @C39
  Cenário: Metadados de busca, compartilhamento e dados estruturados
    Dado que abro a página em inglês e em português
    Quando verifico o título, a descrição, o cartão de compartilhamento e os dados estruturados
    Então cada idioma tem o título e a descrição do copy deck
    E o cartão de compartilhamento mostra título, descrição e a imagem Open Graph aprovada
    E os dados estruturados descrevem uma lista dos 10 restaurantes como Restaurant, acompanham o arquivo de dados e os links externos abrem em nova aba com proteção

  @R13 @R26 @R63 @R66 @C40
  Cenário: Versão em texto e JSON para agentes de IA
    Dado que um agente abre /llms.txt
    Quando segue a referência para /restaurants.json
    Então /llms.txt descreve a página e aponta para /restaurants.json
    E /restaurants.json segue o modelo da seção Conteúdo, com edição, datas e os 10 restaurantes, e reflete alterações no arquivo de dados
    E os dois arquivos respondem sob o caminho base do site

  @R3 @R23 @R139 @C41
  Cenário: Publicação estática no GitHub Pages
    Dado que o site foi publicado pelo GitHub Actions
    Quando abro https://romuloguimaraesz.github.io/sp-restaurants/ e a versão /pt/
    Então a página funciona como site estático na pasta site/, sem backend
    E todos os links internos, imagens, fontes e arquivos de dados carregam sob o caminho base
    E não é necessário nenhum runtime de framework

  @R14 @R30 @R31 @R140 @R141 @C42
  Cenário: Sem terceiros, cookies, analytics ou coleta de dados
    Dado que abro a página com o painel de rede e armazenamento do navegador
    Quando percorro todas as seções e troco o tema
    Então não há pedidos a domínios de terceiros, scripts externos, cookies, analytics nem coleta de dados pessoais ou de uso
    E apenas a preferência de tema fica guardada no armazenamento local do navegador
    E não há contas, backend, reservas, mapas nem avaliações

  @R15 @R16 @R17 @R135 @R136 @R165 @R166 @C43
  Cenário: Desempenho e carregamento de mídia no mobile
    Dado que abro a página em 390x844 com rede móvel 4G simulada
    Quando o carregamento termina e interajo com a página
    Então LCP é no máximo 3s, CLS é no máximo 0,25 e INP é no máximo 300ms
    E só a primeira foto visível carrega com prioridade; as demais carregam sob demanda, em AVIF ou WebP com srcset e dimensões reservadas
    E a capa estática aparece antes do vídeo de no máximo 1,5 MB, e não há deslocamento quando imagens, vídeo ou fontes chegam

  @R101 @R138 @R139 @C44
  Cenário: Compatibilidade e entrega vanilla
    Dado que uso as duas últimas versões de Chrome, Edge, Firefox, Safari ou Safari no iOS 17 ou superior
    Quando abro a página em larguras de 360 a 1920px
    Então a página funciona com HTML, CSS e JavaScript puros, sem overflow horizontal nem controles quebrados
    E o conteúdo permanece legível mesmo se o JavaScript falhar

  @R4 @R6 @R28 @R29 @R30 @R31 @R32 @R142 @C45
  Cenário: Direitos de marca e escopo respeitados
    Dado que percorro a página inteira
    Quando verifico marcas, créditos e funcionalidades
    Então não vejo logotipo nem símbolo oficial do Guia MICHELIN; as estrelas aparecem como número e texto
    E vejo o aviso de não afiliação e o crédito de cada foto
    E a página contém somente os 10 restaurantes selecionados, sem os excluídos, sem páginas individuais, reservas, mapas, avaliações, contas, analytics ou scripts de terceiros
    E a assinatura da versão 1.0 não existe mais

  @R57 @R100 @R168 @C35
  Cenário: Movimento só em mudanças de estado e respeito a menos movimento
    Dado que uso a página com animações normais e depois com preferência por menos movimento
    Quando passo o ponteiro, foco controles e avanço carrosséis
    Então as transições de estado duram entre 150 e 300ms e não há animações de entrada, paralaxe, letreiros nem avanço automático
    E com menos movimento as transições somem, mas todas as mudanças de estado continuam acontecendo

  @R19 @R20 @R21 @R33 @R78 @R165 @R166 @R167 @R168 @R169 @R170 @C46 @C47 @C48
  Cenário: Critérios de lançamento e decisões registradas
    Dado que reviso a página antes do lançamento
    Quando confiro os requisitos Must, as metas de desempenho e acessibilidade, as quatro combinações de tema e idioma em 1440x900 e 390x844 e os dez restaurantes conferidos
    Então todos os itens estão atendidos e as combinações renderizam cópia e tema corretos, sem corte ou regressão de contraste fora da exceção aceita
    E a página se apresenta como uma galeria high-end com os 10 restaurantes escolhidos organizados em três níveis de estrela, como seleção pessoal e não como ranking ou guia completo
    E as decisões Q1 a Q7 estão registradas e aplicadas: título em português com a faixa em "Terra da Garoa", botão de pausa no cabeçalho com sua exceção de desfoque, site em site/ no endereço definido, sem assinatura antiga, changelog com a entrada única aprovada, créditos em todos os cards e medidas de RD-07
