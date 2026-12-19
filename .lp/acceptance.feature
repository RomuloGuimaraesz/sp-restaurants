# language: pt
# Cenários de aceite da landing page e do roteiro SP Restaurants (PRD v2.0, Figma run-c + run-d).
# Passos descrevem o que o visitante (ou quem usa tecnologia assistiva) observa.

Funcionalidade: Curadoria SP Restaurants com roteiro pessoal em PDF

  @R2 @R6 @R21 @R22 @R99 @R102 @R110 @R114 @R115 @R116 @R118 @R119 @R120 @R121
  @R123 @R124 @R125 @R126 @R127 @R128 @R129 @R130 @R131 @R133 @R185 @C1 @C2
  @C3 @C9 @C10 @C47
  Cenário: Primeira tela em inglês no desktop
    Dado que abro a página em inglês em uma tela 1440x900
    Quando o carregamento termina
    Então vejo um único título de nível 1 com "Top 10 Michelin-starred restaurants in the Land of Drizzle", com apenas "Land of Drizzle" em negrito sobre uma faixa vermelha de 10px da marca
    E vejo "Restaurants" como logotipo, não como título principal
    E vejo cabeçalho, três seções por estrela e rodapé em uma coluna de 1312px com margens laterais de 64px e espaçamentos de 16px
    E as fontes, tamanhos, pesos e cores do título, da navegação, dos cards e do rodapé correspondem ao desenho, e a página mantém a identidade de galeria high-end com os 10 restaurantes escolhidos, sem ranking nem seleção completa do Guia

  @R1 @R2 @R5 @R6 @R21 @R22 @R28 @R35 @R90 @R99 @R100 @R102 @R103 @R116
  @R133 @R138 @R183 @R184 @R185 @R186 @R187 @R188 @R189 @R190 @R191 @R192 @R193 @R194
  @R195 @R196 @R197 @R198 @R199 @R200 @R201 @R202 @R203 @R204 @R205 @R206 @R207 @R208
  @R209 @R210 @R211 @R212 @R213 @R214 @R215 @R216 @R217 @R218 @R219 @R220 @R221 @R222
  @R223 @R224 @R225 @R226 @R227 @R228 @R229 @R230 @R231 @R232 @R233 @R234 @R235 @R236
  @R237 @R238 @R239 @R240 @R241 @R242 @R294 @C1 @C2 @C26 @C27 @C47 @C64
  Cenário: Versão em português no celular
    Dado que abro a página em português em uma tela 390x844
    Quando o carregamento termina
    Então o endereço é /pt/ e o documento está em português
    E vejo o título "Os 10 restaurantes estrelados do Guia Michelin na Terra da Garoa", com a faixa vermelha atrás de toda a expressão "Terra da Garoa"
    E o título longo e os demais rótulos se ajustam sem corte nem sobreposição, inclusive com acentos
    E o conteúdo ocupa 358px com margens de 16px

  @R1 @R54 @R114 @R138 @R180 @R181 @R183 @R184 @R185 @R186 @R187 @R188 @R189 @R190
  @R191 @R192 @R193 @R194 @R195 @R196 @R197 @R198 @R199 @R200 @R201 @R202 @R203 @R204
  @R205 @R206 @R207 @R208 @R209 @R210 @R211 @R212 @R213 @R214 @R215 @R216 @R217 @R218
  @R219 @R220 @R221 @R222 @R223 @R224 @R225 @R226 @R227 @R228 @R229 @R230 @R231 @R232
  @R233 @R234 @R235 @R236 @R237 @R238 @R239 @R240 @R241 @R242 @R294 @C11 @C27 @C38
  Cenário: Todos os textos de interface seguem o copy deck nos dois idiomas
    Dado que percorro a página de entrada e a tela do roteiro em inglês e em português
    Quando leio títulos, abas, cards, botões, contador, textos do roteiro, formulário, PDF, seletores do rodapé, aviso, changelog e metadados
    Então cada texto corresponde exatamente à chave do copy deck no idioma da página, e o texto de exemplo do Figma não substitui o copy deck
    E em português leio "3 estrelas", "2 estrelas" e "1 estrela", os textos aprovados do aviso, "Guia Michelin" no título de entrada e "MICHELIN" em maiúsculas nos demais textos
    E as fontes Ubuntu e Figtree, inclusive as quatro fontes TTF do PDF, são servidas pelo próprio site com licenças, sem busca a domínios de terceiros
    E nenhum botão, aba, campo ou rótulo tem largura fixa ou texto cortado entre 360 e 1920px
    E nenhum texto de anotação dos frames states, d-components, d-05-generate-states ou round-d-flow aparece como parte da interface

  @R114 @R115 @R116 @R118 @R119 @R120 @R121 @R123 @R125 @R127 @C3 @C10
  Cenário: Marca e composição do cabeçalho de entrada
    Dado que abro a página de entrada em 1440x900 e em 390x844
    Quando observo o cabeçalho
    Então vejo a marca "Restaurants" com o símbolo e a palavra em gradiente, o divisor e o título ao lado no desktop, e empilhados em uma coluna de 200px no celular
    E o cabeçalho tem 328px de altura com a navegação de 49px na base
    E o fundo do cabeçalho não atrapalha a leitura da marca nem do título

  @R12 @R13 @R14 @R15 @R16 @R18 @R33 @R48 @R49 @R91 @R136 @R194
  @C4 @C43
  Cenário: Vídeo de garoa com quadro estático e fallback
    Dado que abro a página de entrada em uma conexão móvel
    Quando o carregamento termina
    Então vejo uma imagem estática no cabeçalho antes de o vídeo de garoa aparecer
    E o vídeo não tem áudio, repete em loop, tem no máximo 1,5 MB em MP4 com moov no início, carrega depois do evento de load e não é o maior elemento da primeira dobra
    E com preferência por menos movimento ou economia de dados vejo apenas o quadro estático e o botão de pausa não é exibido
    E um leitor de tela anuncia o vídeo como "Drizzle effect background video" em inglês ou "Vídeo de efeito de garoa" em português
    E o logotipo e o título continuam legíveis sobre o vídeo

  @R33 @R82 @R139 @R195 @R244 @R283 @C5
  Cenário: Botão de pausa do vídeo
    Dado que estou na página de entrada em 1440x900 ou 390x844
    Quando chego ao botão de pausa no canto inferior direito da área do vídeo, acima da navegação de estrelas e sem cobri-la
    Então no desktop ele fica alinhado à borda direita do conteúdo do cabeçalho a 112px da borda da tela e 16px acima da navegação, e no celular a 32px da borda da tela e 16px acima da navegação
    E ele mede 24x24px, tem fundo preto a 7% com desfoque de 8px, cantos retos e sem borda, ícone SVG inline de traço 1,5px que fica #EDEDED no hover em 150ms, e foco de 2px em #6677CC com brilho de 25%
    E ao ativá-lo o vídeo pausa; ao ativá-lo de novo, retoma, e o nome acessível muda entre "Pause background video" e "Play background video" ou "Pausar vídeo de fundo" e "Reproduzir vídeo de fundo"
    E ele é o segundo ponto da ordem de tabulação, depois do link de pulo
    E com preferência por menos movimento ou economia de dados ele não é exibido

  @R23 @R118 @R138 @R141 @R142 @C6 @C7
  Cenário: Navegação fixa por nível e estados das abas
    Dado que percorro a página de entrada em inglês ou português
    Quando rolo a página e passo o ponteiro, seleciono e foco com o teclado cada aba de nível
    Então as três abas de 3, 2 e 1 estrela ficam fixas no topo, com fundo preto a 7% e desfoque de 4px, e indicam o nível visível durante a rolagem
    E a aba atual usa ambos os textos em #EDEDED, linha inferior de 1px e faixa de 5px em #B02525 centralizada e com a largura do rótulo
    E no hover o rótulo fica #EDEDED em 150ms; no foco aparece contorno de 4px em #6677CC com o brilho uniforme de 8px de desfoque, 4px de espalhamento e 25% de opacidade em box-shadow
    E clicar ou ativar com Enter ou Espaço leva à seção correspondente, e os rótulos não cortam em português

  @R26 @R31 @R100 @R102 @R103 @R124 @R125 @R126 @R128 @R129 @R130 @R131 @R133 @R169
  @C9 @C16 @C23 @C64
  Cenário: Grade, medidas, cards e breakpoints responsivos
    Dado que abro a página de entrada em larguras de 360 a 1920px
    Quando observo o conteúdo em 1440x900, 390x844 e nas larguras intermediárias
    Então em 1440px o conteúdo tem 1312px com margens de 64px e, em 390px, 358px com margens de 16px; entre os dois, o conteúdo tem no máximo 1312px e a margem cresce de 16 a 64px
    E cabeçalho, três níveis e rodapé têm 328px de altura com lacunas de 16px, e os cards têm 328px de altura com cantos retos e borda de 1px
    E os cards de carrossel medem 1312px, 426,6px ou 310px conforme o nível e a viewport, com o texto recuado 48px no desktop e 16px no efetivo celular
    E o carrossel de 1 estrela mostra 1 card abaixo de 640px, 2 entre 640 e 1023px e 3 a partir de 1024px, sempre com 48px do próximo card à mostra
    E nenhuma combinação clara, escura ou em português estoura horizontalmente nessa faixa

  @R80 @R167 @R168 @R189 @R190 @R191 @C19 @C20
  Cenário: Estrelas, preço, textos alternativos e créditos
    Dado que leio a página de entrada com leitor de tela e inspeciono as fotos nos dois idiomas
    Quando percorro os cards e abro seus detalhes
    Então as estrelas são anunciadas por extenso em inglês e português, sem símbolo oficial do Guia, e o preço é lido como "Price: 4 of 4" ou "Preço: 4 de 4" conforme o nível
    E cada foto tem texto alternativo em inglês e português descrevendo o prato
    E o crédito aparece como "Photo: {crédito}" ou "Foto: {crédito}" nos detalhes revelados, e elementos decorativos ficam ocultos para tecnologia assistiva

  @R6 @R29 @R62 @R63 @R64 @R65 @R66 @R67 @R68 @R69 @R70 @R71 @R72 @R73
  @R74 @R75 @R90 @R104 @R105 @R106 @R107 @R108 @R109 @R110 @R111 @R112 @R113 @R135
  @R260 @R274 @C12 @C13 @C28 @C46
  Cenário: Temas, tokens, contraste e persistência
    Dado que abro a página de entrada e a tela do roteiro em tema escuro e claro, em inglês e português
    Quando alterno System, Dark e Light no rodapé e recarrego a página
    Então todas as cores vêm de tokens por função com os valores exatos, nenhuma cor crua aparece em componentes e nenhum texto usa #FFFFFF puro
    E o tema escuro é o padrão, System segue prefers-color-scheme, a escolha persiste entre visitas e não há flash do tema errado ao carregar
    E os contrastes medidos atendem à tabela do PRD, incluindo os pares do token danger e da paleta de impressão do PDF, e o contorno e o ícone do botão de adicionar têm ao menos 3:1 sobre o gradiente
    E o brilho de foco usa box-shadow com 8px de desfoque, 4px de espalhamento e 25% de opacidade, os únicos desfoques são 4px na navegação e 8px no botão de pausa, e as quatro combinações de tema e idioma mantêm hierarquia e legibilidade

  @R27 @R62 @R76 @R79 @R81 @R83 @R134 @R143 @R144 @R152 @R153 @C14 @C15 @C33
  @C34
  Cenário: Cards, gradientes, progressive disclosure, toque e tabulação
    Dado que abro a página de entrada no desktop com ponteiro e no celular por toque
    Quando passo o ponteiro, foco o card e o link Site pelo teclado ou toco no card
    Então cada card usa exatamente o gradiente do Figma para seu tamanho e viewport, decorativo, e o texto sobre foto segue legível com a exceção documentada para fotos claras
    E por padrão vejo foto, nome e cozinha; preço, link Site, endereço e crédito aparecem no hover, no foco do card, no foco do link Site e no primeiro toque, com borda a 25% e foto em escala 1,03 em 300ms
    E a ordem de tabulação é: link de pulo, pausa, abas, contador, e em cada card o botão de adicionar, o card e o link Site, depois as setas de cada carrossel, idioma e tema
    E o link Site abre em nova aba com rel="noopener", sublinhado em #A1A1A1 e rótulo acessível com o nome do restaurante; site nulo omite o link sem quebrar o card
    E no toque o primeiro toque revela os detalhes e o toque seguinte alcança o link, e tocar fora fecha a revelação
    E todos os controles têm área de toque de ao menos 24x24px, incluindo o botão de adicionar de 40x40px e o contador

  @R4 @R19 @R32 @R88 @R154 @R155 @R156 @R157 @R158 @R159 @R160 @R161 @R162 @R163
  @R164 @R165 @R166 @C17 @C18
  Cenário: Dados únicos dos 10 restaurantes e URLs de fonte
    Dado que confiro content/restaurants.json contra a tabela da seção Conteúdo do PRD
    Quando comparo nomes, estrelas, ordem, cozinhas localizadas, preços, sites, endereços, créditos, textos alternativos e URLs de fonte
    Então existem exatamente os 10 restaurantes escolhidos, na ordem alfabética por nível: 3★ Evvai e Tuju; 2★ D.O.M. com ponto final; 1★ Fame Osteria, Jun Sakamoto, Kan Suke, Kuro, Maní, Murakami e Picchi
    E todos os campos coincidem com o PRD, inclusive o crédito "Erika Mayumi", a edição "Guia MICHELIN São Paulo 2026", a data da edição 2026-04-13, a conferência em 2026-12-18 e image.licensed falso
    E cada sourceUrl é exatamente a URL da coluna Fonte, sem derivação por padrão, e nenhum restaurante excluído aparece
    E ao mudar uma estrela no JSON e reconstruir, o restaurante muda de nível e atualizam-se a versão para agentes, os dados estruturados, o roteiro e o PDF sem tocar em componentes

  @R24 @R25 @R26 @R84 @R145 @C21 @C22 @C24 @C25
  Cenário: Carrosséis de 3 e 2 estrelas, setas e nomes acessíveis
    Dado que abro a página de entrada e percorro os níveis de 3 e 2 estrelas
    Quando uso as setas do teclado, clico nas setas na borda direita ou deslizo no toque
    Então o nível de 3 estrelas mostra um card por vez na largura do conteúdo, com 16px entre cards e 48px do próximo visível, e funciona com 1 a 4 restaurantes sem mudar código
    E o nível de 2 estrelas mostra um card inteiro sem carrossel nem seta enquanto houver só o D.O.M.; com 2 ou mais registros vira carrossel como o de 3 estrelas
    E a seta tem 64px de largura por 328px de altura, gradiente preto de 25% a 0%, ícone de 1,5px em #EDEDED, anda 4px em 200ms no hover, mostra contorno de 4px em #6677CC com o brilho uniforme no foco e some no último card, enquanto Anterior surge espelhada após o primeiro avanço
    E as setas têm nomes acessíveis localizados, funcionam pelo teclado e a posição como "1 of 3" ou "1 de 3" é anunciada por região aria-live a cada mudança

  @R26 @R81 @R83 @R84 @R133 @C23 @C25 @C34
  Cenário: Carrossel de 1 estrela: páginas, gestos e anúncio de posição
    Dado que percorro o carrossel de 1 estrela com 7 restaurantes em 1440x900 e 390x844
    Quando avanço e retrocedo com as setas, o teclado ou o gesto de deslizar
    Então no desktop avanço por páginas de 3 em 3 (1–3, 4–6 e 5–7 com a última alinhada à direita) e no celular de 1 em 1, sem avanço automático
    E Anterior aparece só após o primeiro avanço e Próximo some no fim
    E cada card mede 426,6px no desktop ou 310px no celular, com 16px de intervalo e 48px do seguinte visível na borda direita
    E a posição atualizada é anunciada para leitores de tela e os controles e gestos funcionam sem depender de hover

  @R30 @R34 @R123 @R146 @R171 @R200 @R296 @C29 @C30 @C31
  Cenário: Rodapé, seletores e changelog na entrada e no roteiro
    Dado que chego ao rodapé em qualquer tela e nos dois idiomas
    Quando observo a ordem dos itens, os seletores e a linha de changelog
    Então o rodapé tem 1312x328px no desktop e 358x328px no celular, com fundo de calçada decorativo e recuo de 48px ou 16px, e itens na ordem: idioma, tema, aviso de não afiliação e changelog
    E cada opção é um botão próprio, sem pontos visíveis, com a opção atual em negrito sublinhado, as inativas em text-secondary, hover em 150ms, foco de 2px em #6677CC com brilho uniforme e área de ao menos 24x24px, sem bandeiras
    E o aviso corresponde ao copy deck nos dois idiomas e quebra em duas linhas no desktop e três no celular
    E o changelog mostra a entrada mais recente de content/changelog.json, incluindo a entrada v2.0 de 2026-12-19 nos dois idiomas, no formato "Change log: {entry}", sem a assinatura da v1.0
    E a data 2026-12-19 é a data final da entrada v2.0 e a entrada v1.1 permanece no arquivo como entrada anterior

  @R16 @R17 @R21 @R27 @R51 @R62 @R77 @R78 @R79 @R81 @R83 @R152 @R153 @R196
  @C8 @C32 @C33 @C34 @C37
  Cenário: Acessibilidade completa, saltar para o conteúdo e foco
    Dado que uso apenas o teclado e depois um leitor de tela na entrada e na tela do roteiro
    Quando pressiono Tab desde o início e percorro todos os controles
    Então o primeiro foco é o link "Skip to content" ou "Pular para o conteúdo", visível só quando focado, e ativá-lo leva ao conteúdo principal
    E todos os controles são alcançáveis e operáveis por teclado na ordem definida, sem armadilhas de foco, com foco visível em todas as superfícies
    E cada tela tem cabeçalho, navegação quando aplicável, conteúdo principal e rodapé, com a ordem de títulos correta: na entrada um h1, um h2 por nível e um h3 por restaurante; no roteiro um h1, um h2 para a lista e um h2 para o PDF, sem pular níveis
    E a varredura automática de acessibilidade não encontra violações críticas ou sérias em nenhuma tela, e a exceção de texto sobre foto é a única exceção documentada
    E adições, remoções, mudanças de ordem, erros e estados de geração são anunciados por regiões aria-live, sem mover o foco exceto no resumo de erros e no link de download

  @R57 @R113 @R137 @R141 @R142 @R143 @R144 @R145 @R146 @R147 @R148 @R149 @R150 @R151
  @C35 @C36
  Cenário: Movimento, brilho de foco e validade do CSS
    Dado que uso a página com e sem preferência por menos movimento e inspeciono o CSS aplicado
    Quando comparo transições, rotação do indicador de geração e anéis de foco
    Então só mudanças de estado animam entre 150 e 300ms, não há animações de entrada, paralaxe, marquees nem carrossel automático
    E o indicador de geração gira e para com prefers-reduced-motion mantendo o texto, e as transições somem mantendo as mudanças de estado
    E todo controle focado mostra o contorno #6677CC com a espessura do frame ou da regra aplicável e o brilho uniforme em box-shadow de 8px de desfoque, 4px de espalhamento e 25% de opacidade, com raio de 2px onde o Figma mostra, sem nenhum filter: drop-shadow inválido
    E nenhuma declaração CSS é descartada pelo navegador como inválida na verificação com css-check.js

  @R7 @R35 @R36 @R53 @R54 @R55 @R92 @R96 @R201 @R202 @R241 @C39 @C40 @C41
  @C42
  Cenário: Metadados, dados estruturados, agentes, privacidade e publicação
    Dado que inspeciono o HTML, os arquivos gerados e a rede ao abrir a página de entrada e a do roteiro
    Quando confiro título, descrição, canônicos, hreflang, Open Graph, JSON-LD e os arquivos de agentes
    Então cada idioma tem título e descrição do copy deck, canônicos e hreflang recíprocos corretos, imagem Open Graph em site/assets/images/og.jpg e JSON-LD ItemList de Restaurant com os 10 restaurantes que acompanha o JSON
    E /llms.txt descreve a seleção, o roteiro e o PDF e aponta para /restaurants.json, que contém o modelo de dados e reflete mudanças no arquivo
    E o site é estático na pasta site/, publicado pelo GitHub Actions em https://romuloguimaraesz.github.io/sp-restaurants/, com rotas /, /pt/, /itinerary/ e /pt/itinerary/ e recursos resolvendo sob o caminho base
    E não há requisições a domínios de terceiros, cookies, analytics nem coleta de dados; tema, roteiro e formulário ficam só no localStorage do navegador e o nome digitado só entra no PDF gerado localmente
    E nenhuma biblioteca de PDF, fonte de PDF ou recurso de terceiros carrega na página de entrada

  @R12 @R13 @R14 @R15 @R16 @R18 @R48 @R49 @R52 @R53 @R58 @R60 @R61 @C43
  @C44
  Cenário: Desempenho, mídia e compatibilidade sem framework
    Dado que abro a página de entrada em 390x844 com 4G simulado e em navegadores modernos, e gero o PDF com 10 restaurantes em celular médio
    Quando meço LCP, CLS, INP, Lighthouse e o tempo de geração
    Então LCP é no máximo 2,5s, CLS no máximo 0,1 e INP no máximo 200ms, com Lighthouse mobile de entrada Performance maior ou igual a 95 e Acessibilidade, Boas Práticas e SEO iguais a 100
    E só a primeira foto visível carrega com prioridade, as demais são preguiçosas com dimensões reservadas, as fotos usam AVIF ou WebP com srcset sem versões maiores que o original, e o vídeo não é o LCP
    E o PDF com 10 restaurantes fica pronto em até 3s depois do clique e baixa nas duas últimas versões de Chrome, Edge, Firefox, Safari e iOS Safari 17 ou superior
    E a página funciona de 360 a 1920px sem estouro horizontal, é feita em HTML, CSS e JS sem framework, e sem JavaScript o conteúdo continua legível e navegável com os controles do roteiro ocultos
    E em gate 2 só a parte legível no código de C44, C61, C25 e C59 é verificada; as provas em navegadores reais, o comportamento renderizado sem JavaScript e a captura de rede ficam fora do pipeline e são listadas como não verificadas no status final (decisão humana da memória #017)

  @R56 @R93 @R94 @R95 @R96 @R97 @C45
  Cenário: Marca, direitos e escopo dentro e fora
    Dado que percorro a página de entrada, a tela do roteiro e o PDF gerado
    Quando procuro símbolos oficiais, restaurantes excluídos e recursos fora de escopo
    Então não há logotipo nem símbolo oficial de estrela do Guia MICHELIN, na página ou no PDF, e as estrelas aparecem como número e texto
    E o aviso de não afiliação aparece no rodapé e no PDF, todas as fotos têm crédito e o PDF não tem fotos
    E não aparecem os outros estrelados de São Paulo nem restaurantes do Rio, Bib Gourmand ou recomendados sem estrela, nem páginas individuais, reservas, mapas, avaliações, contas, filtros, compartilhamento de roteiro, analytics ou scripts de terceiros

  @R3 @R8 @R9 @R10 @R20 @R89 @R98 @R243 @R244 @R245 @R246 @R247 @R248 @R249
  @R250 @R251 @R252 @R253 @R254 @R255 @R256 @R257 @R258 @R259 @R260 @R261 @R262 @R263
  @R264 @R265 @R266 @R267 @R268 @R269 @R270 @R271 @R272 @R273 @R274 @R275 @R276 @R277
  @R278 @R279 @R280 @R281 @R282 @R283 @R284 @R285 @R286 @R287 @R288 @R289 @R290 @R291
  @R292 @R293 @C48 @C66
  Cenário: Decisões registradas, mudanças v2.0 e fluxo completo
    Dado que executo o fluxo completo na entrada em inglês e em português, no desktop e no celular
    Quando adiciono 3 restaurantes, abro o roteiro, removo 1, reordeno, anoto, preencho o formulário, gero o PDF e baixo o arquivo
    Então o PDF contém 2 restaurantes na ordem escolhida, com as notas, no idioma escolhido, e todas as decisões Q1–Q7, C-1–C-10 e D1–D12 aparecem aplicadas
    E todos os requisitos Must e os itens kept da v1.1 continuam passando, as metas de desempenho são atingidas e as quatro combinações de tema e idioma são revisadas em 1440x900 e 390x844 na entrada e no roteiro
    E os estados dos frames states e d-components, além dos estados vazio, erro de formulário, gerando, pronto e erro de geração, foram conferidos no navegador contra o Figma
    E todos os assets passam no lp-assets.mjs check sem exceções aceitas e a versão run-d do Figma está salva e citada no cabeçalho do PRD

  @R23 @R37 @R38 @R84 @R118 @R147 @R148 @C49 @C50
  Cenário: Botão adicionar ao roteiro e contador no cabeçalho
    Dado que abro a página de entrada com o roteiro vazio, em 1440x900 e 390x844
    Quando ativo o botão de adicionar no canto superior esquerdo de três cards e depois removo um
    Então cada card tem um botão de 40x40px alinhado ao texto, que alterna entre adicionar e adicionado, reflete o estado em aria-pressed, tem rótulo acessível com o nome do restaurante e não abre os detalhes nem interfere nas setas do carrossel
    E o contador no cabeçalho mostra 0 a 10 com o rótulo "Itinerary" ou "Roteiro", é um link para a tela do roteiro e tem nome acessível com a quantidade
    E cada adição e remoção atualiza o contador e é anunciada por região aria-live="polite" com o texto do copy deck, sem mover o foco
    E o contador usa os estados vazio, preenchido, hover e foco de d-components, e na tela do roteiro aparece selecionado

  @R30 @R39 @R100 @R117 @R123 @R124 @R127 @R132 @R153 @C29 @C51
  Cenário: Tela Seu roteiro, rotas, cabeçalho e layout
    Dado que estou na página de entrada em inglês ou português e ativo o contador do roteiro
    Quando a tela do roteiro abre em 1440x900 ou em 390x844
    Então o endereço é /itinerary/ em inglês ou /pt/itinerary/ em português, o documento tem o lang correto e a tela tem um h1 próprio, um h2 para a lista e um h2 para o PDF
    E vejo o link de volta para a seleção, o mesmo rodapé, idioma e tema, e o layout de 1312px com lista de 768px, intervalo de 48px e painel de PDF de 400px à direita, com painel de superfície escura, borda de 1px e 32px de recuo
    E abaixo de 1024px a tela vira uma coluna, lista e depois painel, e o tema claro e o português funcionam sem corte
    E o cabeçalho é o compacto de 89px só com a marca, link de volta e contador, sem vídeo nem navegação de níveis, e o título principal é "Seu roteiro" ou "Your itinerary" em Ubuntu Bold 32px, com o título de 24px como h2 da lista e o título de 20px do cabeçalho apenas visual (decisões humanas dos conflitos 1 e 2)
    E o título da lista mostra a contagem de restaurantes, o botão de voltar usa "Back to the selection" ou "Voltar para a seleção", e abaixo de 1024px a tela vira uma coluna com o painel do PDF em largura total e o cabeçalho compacto também no celular (confirmação humana da combinação mobile/claro)

  @R40 @R41 @R86 @R119 @R149 @R170 @C52 @C53
  Cenário: Linhas do roteiro, reordenação, remoção, notas e persistência
    Dado que adicionei restaurantes e abro a tela do roteiro em 1440x900 e 390x844
    Quando arrasto uma linha, uso os botões de mover para cima e para baixo, escrevo uma nota de até 200 caracteres e removo um restaurante
    Então cada linha mostra alça de arrastar, miniatura 160x104 ou fallback tipográfico, estrela, nome em Ubuntu Bold 24, cozinha e preço, campo de nota com contador de caracteres, botões de mover e botão de remover
    E reordenar funciona por arrastar e por botões acessíveis de teclado, com anúncio da nova posição, e remover usa rótulo acessível com o nome e pode ser desfeito por 5 segundos com o botão "Desfazer" anunciado
    E o foco não se perde depois de mover ou remover, e as notas acima de 200 caracteres não são aceitas
    E lista, ordem, notas e valores do formulário persistem em localStorage na chave sp-restaurants-itinerary com versão, sobrevivem a recarregar e trocar de idioma, descartam IDs inexistentes sem erro e funcionam até fechar a aba quando localStorage não está disponível
    E o roteiro guarda só id, ordem e nota, buscando nome, estrelas e endereço sempre de content/restaurants.json

  @R42 @C54
  Cenário: Estado vazio do roteiro
    Dado que removo todos os restaurantes do roteiro e abro a tela do roteiro
    Quando observo a lista e o painel do PDF
    Então a lista mostra o estado vazio de d-03 com caixa tracejada, ícone de mais, título e texto do copy deck, e o botão "Browse the selection" ou "Explorar a seleção" (chave draftada itinerary.empty.browse) para a seleção, além do link de volta no cabeçalho
    E o contador mostra 0 no estado vazio, o resumo de arquivo não tem arquivo e o botão Gerar PDF fica desativado com o motivo visível associado por aria-describedby
    E não há linhas de restaurante nem geração habilitada

  @R18 @R43 @R44 @R85 @R122 @R150 @R151 @C55 @C56
  Cenário: Formulário, erros e estados de geração do PDF
    Dado que preencho o formulário do PDF na tela do roteiro
    Quando envio com título vazio e data inválida, corrijo os campos e gero o PDF
    Então a validação ocorre ao enviar e ao sair de um campo já enviado uma vez, e os campos exigem título obrigatório até 60 caracteres, nome opcional até 60, data de hoje ou futura e idioma English ou Português com padrão igual ao idioma da página
    E com erro, um resumo no topo no estilo do banner de d-04, com o título do copy deck, o detalhe "Fix them and generate again." ou "Corrija e gere novamente." e um link para cada campo inválido recebe o foco, cada campo inválido tem aria-invalid, borda e mensagem na cor danger com ícone e sugestão de correção, e os valores digitados permanecem
    E durante a geração o botão fica desativado com indicador de progresso, aria-busy e texto anunciado; ao finalizar com sucesso, o foco vai para o link "Baixar PDF" com o nome de arquivo do copy deck
    E no estado pronto, além do link "Baixar PDF", aparece o botão secundário "Edit details" ou "Editar detalhes" (chave draftada)
    E em caso de erro aparece a mensagem, o texto de apoio "Nothing you entered was lost. Try again, or use your browser's Print and choose Save as PDF." ou a proposta em português, o botão "Tentar de novo", a ação secundária visível "Imprimir pelo navegador" ou "Print instead" e os valores são preservados; se o navegador bloquear o download, o link continua disponível
    E as mudanças de estado são anunciadas por região aria-live, o painel segue o layout de 400px, 32px de recuo e 24px de intervalo de d-05 e os rótulos dos botões usam Figtree Medium 14px

  @R45 @R87 @R140 @R169 @R181 @R242 @R261 @R264 @R269 @C57 @C58
  Cenário: PDF A4 tipográfico, conteúdo, ordem e visual
    Dado que gero o PDF com 2 ou mais restaurantes, com e sem nome, notas e campos nulos, em inglês e em português
    Quando abro o arquivo e comparo com d-06-pdf-a4 e com o PRD
    Então o PDF tem páginas A4 retrato, texto selecionável, sem fotos, com título, nome quando houver, data da visita e cada restaurante na ordem escolhida com nome, estrelas por extenso, cozinha, endereço, site e nota
    E campos nulos são omitidos, o texto está no idioma escolhido no formulário, as fontes Ubuntu e Figtree estão incorporadas e um restaurante nunca é dividido entre duas páginas
    E cada página tem rodapé com aviso de não afiliação, edição do Guia, data de conferência dos dados e "page {page} of {pages}" no idioma do PDF
    E o desenho segue a paleta de impressão #171717, #4D4D4D, #B02525 sobre branco, cabeçalho corrido, bloco de título com destaque, linhas, índice, coluna de nota e rodapé de d-06, com margens de 20mm, fontes TTF incluindo figtree-500.ttf para o peso Medium, pdf.by no espaço do eyebrow, pdf.visit abaixo do bloco de título, meta do cabeçalho com o título do roteiro e a data no formato longo do idioma, texto inicial pela chave draftada pdf.standfirst, rótulo NOTE e destaque vermelho só sob a expressão literal
    E cada página contém restaurantes inteiros, nunca divididos entre duas páginas

  @R46 @R47 @R48 @R50 @R54 @C59 @C60
  Cenário: Biblioteca de PDF local, carregamento sob demanda, tamanho e metadados
    Dado que observo a rede ao abrir a página de entrada e depois clico em Gerar PDF
    Quando o PDF é gerado com 10 restaurantes
    Então a biblioteca de PDF com licença compatível com MIT e as fontes do PDF estão hospedadas no site e só são baixadas no primeiro clique em Gerar PDF, e nada disso aparece na rede ao abrir a entrada
    E o PDF de 10 restaurantes tem no máximo 300 KB e não usa nenhum domínio de terceiros
    E os metadados do PDF preenchem título, autor igual ao nome do formulário ou "SP Restaurants", idioma escolhido e data de criação

  @R58 @R59 @R60 @R61 @C61 @C62
  Cenário: Web Components em Light DOM e navegação no mesmo documento
    Dado que inspeciono o HTML e navego entre a seleção e o roteiro com e sem JavaScript
    Quando ativo os links internos, uso voltar e avançar e testo com window.navigation e sem ele
    Então os novos componentes são Custom Elements sem biblioteca com prefixo sp-, em Light DOM, e o estado do roteiro fica em um único módulo que avisa os componentes por eventos, sem componente lendo localStorage diretamente
    E sem JavaScript a seleção continua legível e navegável e os controles do roteiro não aparecem
    E com JavaScript os links entre /, /itinerary/ e as versões em /pt/ são interceptados no mesmo documento, atualizando título, lang e metadados, movendo o foco para o novo h1 e mantendo voltar e avançar, com View Transitions quando suportado e sem preferência por menos movimento
    E onde window.navigation não existe, a History API faz o mesmo com pushState e popstate, os links externos e downloads nunca são interceptados e só sem JavaScript a navegação é de página inteira

  @R99 @R101 @R120 @R122 @R182 @C63
  Cenário: Estados visuais dos novos componentes
    Dado que comparo os controles da entrada e do roteiro com d-components em 1440x900
    Quando passo o ponteiro, foco, desativo, carrego e arrasto os componentes
    Então os nove ícones são SVG inline em grade de 24px com traço de 1,5px e os botões têm 44px de altura, 20px de recuo horizontal, 8px de intervalo, cantos retos e rótulo Figtree Medium 14px (decisão humana do conflito 3)
    E o botão primário usa #EDEDED com texto preto, hover #CCCCCC, foco de 2px em #6677CC com o brilho uniforme em box-shadow de 8px de desfoque, 4px de espalhamento e 25% de opacidade, desativado com 40% de opacidade e estado de carregamento com indicador de 24px
    E o botão secundário é transparente com borda #FFFFFF24, texto primário, hover com fundo #FFFFFF0A e borda #FFFFFF52, foco e desativado conforme o componente
    E botão de adicionar, contador, campo de texto, seletor de idioma e linha do roteiro usam os estados, cores, medidas e o estado dragging definidos em d-components, sem larguras fixas em rótulos, com o brilho uniforme de foco em box-shadow, contornos por elemento e a sombra de arrastar 0 16px 16px #00000099 permitida como terceira exceção (decisões humanas dos conflitos 4 e 5)

  @R6 @R100 @R102 @R103 @R133 @R274 @C46 @C64
  Cenário: Combinações não desenhadas: claro, mobile, português e larguras extremas
    Dado que abro a página de entrada e a tela do roteiro em combinações sem frame, incluindo 390x844 claro em português, 1440x900 claro em inglês, 360x800 e 1920x1080
    Quando comparo com os tokens claros de page-desktop-light, com RD-07 e com o copy deck
    Então o tema claro usa os tokens claros em mobile e nas duas telas do roteiro, incluindo linhas, painel, campos e danger claro #B02525
    E a tela do roteiro usa o cabeçalho compacto só com a marca no celular e, abaixo de 1024px, uma coluna com a lista e depois o painel do PDF em largura total, com margens crescendo de 16 a 64px e os mesmos conteúdos e controles operáveis
    E todas as combinações de tema e idioma na entrada e no roteiro mantêm cópia correta, hierarquia, foco visível e legibilidade sem corte nem estouro

  @R11 @R172 @R173 @R174 @R175 @R176 @R177 @R178 @R179 @R180 @R181 @R278 @R295 @C65
  Cenário: Assets de produção, manifesto e tamanhos mínimos
    Dado que leio .lp/assets.md e rodo node .agents/skills/lp-build/scripts/lp-assets.mjs check
    Quando confiro os arquivos de produção sob site/assets/
    Então o manifesto lista todas as fotos originais, calçada, imagem Open Graph, vídeo, capa, SVGs, fontes WOFF2 e fontes TTF do PDF com tipo, fornecedor, tamanho mínimo, tamanho máximo e observações
    E as fotos, calçada e capa atendem aos tamanhos mínimos calculados pelo layout vezes 2, ou existe aceitação humana registrada em memória, e o vídeo tem no máximo 1,5 MB sem áudio e com moov no início
    E os SVGs têm viewBox e não têm scripts, imagens embutidas nem foreignObject, e todas as fontes têm arquivo de licença ao lado
    E nenhum asset veio do Figma e todos os arquivos listados passam na verificação sem exceções aceitas
