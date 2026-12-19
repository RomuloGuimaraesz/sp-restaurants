# SP Restaurants — PRD v2.1

Dec 19, 2026 · @Rômulo

| Campo | Valor |
| --- | --- |
| Produto | SP Restaurants: curadoria de 10 restaurantes estrelados de São Paulo, com filtros e roteiro pessoal em PDF |
| Versão do documento | 2.1 |
| Data | 2026-12-19 |
| Responsável | Rômulo Guimarães |
| Status | Aprovado para a Rodada E (19/12/2026) |
| Site publicado (v1.1) | <https://romuloguimaraesz.github.io/sp-restaurants/> |
| Repositório | <https://github.com/RomuloGuimaraesz/sp-restaurants> |
| Figma | [codex-sp-restaurants](https://www.figma.com/design/YYi7erNfKFEGI7jPCSJuXR/codex-sp-restaurants), páginas `run-c` e `run-d`, mais `run-e` e `design-system`, versão salva “run-e” (version-id 2434827943426595805) |
| Versão anterior | `prd-v2.0.md` (2026-12-19), entregue na Rodada D |
| Leitores | Humanos do projeto, `lp-build` e `lp-review` (harness 0.4.0) |

Este PRD manda em conteúdo, dados e comportamento. O Figma manda em layout e aparência. O referencial de design vale onde nenhum dos dois define algo. O texto das telas do Figma é exemplo; o copy deck deste documento é o texto oficial.

## Resumo e objetivos

SP Restaurants é uma curadoria pessoal dos 10 restaurantes estrelados de São Paulo escolhidos pelo autor, organizados por número de estrelas. “Top 10” é uma escolha pessoal, não um ranking nem a seleção completa do Guia MICHELIN. A identidade continua a de uma galeria high-end: fundo preto, fotografia como protagonista, vídeo de garoa no header, um único acento vermelho e informação revelada aos poucos.

A v2.0 transforma a página em produto. O visitante monta um roteiro com os restaurantes que quer visitar, revisa a lista, escreve notas e baixa um PDF. Tudo continua estático, no GitHub Pages, sem backend e sem conta.

A v2.1 acrescenta filtros por cozinha, preço e bairro, quatro mensagens de sistema (informação, sucesso, aviso e erro) e os tokens novos do design system. O roteiro e o PDF não mudam, exceto onde as mensagens entram.

| ID | Objetivo |
| --- | --- |
| OBJ-01 | Apresentar os 10 restaurantes escolhidos, com o número de estrelas correto na edição 2026 do Guia MICHELIN. |
| OBJ-02 | Funcionar igualmente bem em inglês (padrão) e português. |
| OBJ-03 | Reproduzir o design do Figma com fidelidade, no padrão de produtos premium de tecnologia. |
| OBJ-04 | Ser legível por agentes de IA, com uma versão em texto da seleção. |
| OBJ-05 | Deixar o visitante montar, revisar e baixar um roteiro em PDF sem sair da página, sem conta e sem servidor. |

### O que muda da v1.1 para a v2.0

1. **Produto:** botão de adicionar em cada card, contador do roteiro, tela “Seu roteiro”, formulário, estados de geração e PDF (RF-18 a RF-25).
2. **Decisões da Rodada C absorvidas:** especificação do botão de pausa, brilho de foco em `box-shadow`, desfoque de 4px na navegação, superfície escura #0A0A0A, copy em português revisado, `sourceUrl` de cada restaurante e crédito “Erika Mayumi”.
3. **Assets com tamanho mínimo:** fotos originais em resolução maior, no manifesto `.lp/assets.md` (seção Conteúdo).

### Metas de lançamento

A v1.1 publicada mediu, no Lighthouse mobile: Performance 97, Accessibility 100, Best Practices 100 e SEO 100. A v2.0 não pode piorar a página de entrada: a biblioteca de PDF e as fontes do PDF só carregam quando o visitante pede o PDF.

| Métrica | Meta |
| --- | --- |
| Largest Contentful Paint, página de entrada (mobile, 4G simulado) | ≤ 2,5 s |
| Cumulative Layout Shift | ≤ 0,1 |
| Interaction to Next Paint | ≤ 200 ms |
| Lighthouse mobile, página de entrada | Performance ≥ 95; Accessibility, Best Practices e SEO = 100 |
| Violações críticas ou sérias em teste automático de acessibilidade, em todas as telas | 0 |
| Geração do PDF com 10 restaurantes, mobile médio | ≤ 3 s depois do clique |
| Restaurantes com dados conferidos contra a fonte oficial | 10 de 10 |

## Requisitos funcionais

**Must** é obrigatório para o lançamento; **Should** entra se não comprometer nenhum Must. Os IDs da v1.1 foram mantidos. Para a Rodada D, cada item do checklist diz se é `new`, `changed` ou `kept`; os itens `kept` precisam continuar passando.

### Página de entrada (v1.1, com ajustes)

| ID | Prioridade | Requisito | Critério de aceite |
| --- | --- | --- | --- |
| RF-01 | Must | O H1 é a frase que diz o que a página é, não o logotipo. | Um único `h1` por idioma, com o texto do copy deck. O logotipo “Restaurants” não é o `h1`. |
| RF-02 | Must | A expressão “Land of Drizzle” / “Terra da Garoa” recebe o traço de destaque vermelho. | Destaque só nessa expressão, como faixa na cor de acento, atrás da expressão inteira (na altura toda da expressão, decidido na Rodada D). |
| RF-04 | Must | A navegação por nível (3, 2 e 1 estrela) fica fixa no topo ao rolar e indica o nível visível. | Continua visível ao rolar, com desfoque de fundo de 4px. O nível visível usa o estado selected do frame `states`. Clicar ou ativar pelo teclado leva à seção. **Muda na v2.0:** a navegação também mostra o contador do roteiro (RF-19). |
| RF-05 | Must | O nível de 3 estrelas é um carrossel de cards na largura toda do conteúdo. | Um card por vez, com o seguinte aparecendo 48px na borda direita. Botão Próximo sobre o gradiente na borda direita. Funciona com 1 a 4 restaurantes sem mudar código. |
| RF-06 | Must | O nível de 2 estrelas mostra o card na largura toda do conteúdo. | Com 1 restaurante, sem carrossel e sem seta. Com 2 ou mais, vira carrossel como o RF-05. |
| RF-07 | Must | O nível de 1 estrela é um carrossel de cards. | Três cards visíveis no desktop e um no mobile, com 48px do seguinte visíveis. Avança por página: 1–3, 4–6 e 5–7 no desktop (a última página alinha à direita), de 1 em 1 no mobile. Anterior surge após o primeiro avanço. Setas do teclado e gesto de deslizar. Não avança sozinho. A posição (“1 de 3”) é anunciada para leitores de tela. |
| RF-08 | Must | Cada card mostra foto, nome e cozinha; preço, site, endereço e crédito aparecem aos poucos. | Os detalhes aparecem no hover, no foco do card e no foco do link Site. Ordem de tabulação: o botão de adicionar, o card, o link Site. Em telas de toque, o primeiro toque revela os detalhes. O link abre em nova aba, com `rel="noopener"` e rótulo acessível do copy deck. |
| RF-09 | Must | A página existe em inglês (padrão) e português. | `/` em inglês e `/pt/` em português. `lang` correto e `hreflang` cruzado. Todo texto vem de arquivos de tradução. |
| RF-10 | Must | A página tem temas escuro e claro. | Escuro por padrão. O seletor oferece System, Dark e Light, nessa ordem; System segue `prefers-color-scheme`. A escolha persiste. Sem flash do tema errado. |
| RF-11 | Must | O rodapé reúne seletor de idioma, seletor de tema, aviso de não afiliação e a linha de changelog. | Itens na ordem do Figma, nos dois idiomas. Cada opção é um botão próprio, sem pontos visíveis entre as opções. |
| RF-12 | Must | Restaurantes sem foto ou com dados incompletos não quebram o layout. | Sem foto, ou com erro ao carregar: card tipográfico com nome e cozinha, na mesma altura. Campo `null`: o item correspondente não aparece, inclusive no PDF. |
| RF-13 | Must | Os dados vêm de um único arquivo. | Mudar uma estrela em `content/restaurants.json` move o restaurante de nível e atualiza a versão para agentes, os dados estruturados, o roteiro e o PDF, sem tocar em componentes. |
| RF-16 | Must | O header tem um vídeo de efeito de garoa ao fundo. | Sem áudio, em loop, `muted` e `playsinline`, com nome acessível do copy deck (`video.label`). Botão de pausa conforme RD-14. Com `prefers-reduced-motion` ou `Save-Data`, só o quadro estático, e o botão não aparece. |
| RF-17 | Must | O rodapé tem uma linha de changelog. | Mostra a entrada mais recente de `content/changelog.json` (data e uma linha). A v2.0 acrescenta uma entrada. |
| RF-14 | Should | Uma versão em texto atende agentes de IA. | `/llms.txt` descreve a página, o roteiro e aponta para `/restaurants.json`. |
| RF-15 | Should | A página tem metadados de busca e compartilhamento. | Título e descrição por idioma, imagem Open Graph (`site/assets/images/og.jpg`) e dados estruturados schema.org `ItemList` de `Restaurant`. |

### Roteiro e PDF (novo na v2.0)

O fluxo e as telas estão na página `run-d` do Figma: [round-d-flow](https://www.figma.com/design/YYi7erNfKFEGI7jPCSJuXR/codex-sp-restaurants?node-id=8835-350).

| ID | Prioridade | Requisito | Critério de aceite |
| --- | --- | --- | --- |
| RF-18 | Must | Cada card tem um botão para adicionar o restaurante ao roteiro. | Componente `itinerary-toggle`, no canto superior esquerdo do card, alinhado ao texto (D6). Alterna entre adicionar e adicionado; `aria-pressed` reflete o estado. Rótulo acessível com o nome do restaurante. Não abre os detalhes do card nem conflita com as setas do carrossel. Área de toque ≥ 24×24px. |
| RF-19 | Must | Um contador mostra quantos restaurantes estão no roteiro e leva à tela do roteiro. | Componente `itinerary-counter`, na navegação fixa, à direita. Mostra 0 a 10. É um link para a tela do roteiro. Cada adição ou remoção é anunciada por uma região `aria-live="polite"`, com o texto do copy deck. |
| RF-20 | Must | O roteiro tem uma tela própria, “Seu roteiro”. | Rotas `/itinerary/` (en) e `/pt/itinerary/` (pt-BR), com o mesmo header, rodapé, idioma e tema da página de entrada. Um `h1` próprio. Link de volta para a seleção. |
| RF-21 | Must | Na tela do roteiro, o visitante reordena, remove e anota cada restaurante. | Componente `itinerary-row`. Reordenar por arrastar e também por botões “mover para cima” e “mover para baixo” (teclado e leitor de tela). Remover com um botão por linha, com o nome no rótulo acessível. Nota opcional por restaurante, até 200 caracteres, com contador. O foco não se perde depois de mover ou remover. |
| RF-22 | Must | O roteiro persiste no navegador. | Lista, ordem e notas ficam no `localStorage` (D4), na chave `sp-restaurants-itinerary`, junto com a versão do formato. Sobrevive a recarregar e a trocar de idioma. IDs que não existem mais em `restaurants.json` são descartados sem erro. Sem `localStorage` disponível, o roteiro funciona até fechar a aba, com o banner de aviso da RF-36. |
| RF-23 | Must | Roteiro vazio tem um estado próprio. | Como em `d-03-itinerary-empty`: título e texto do copy deck, link de volta para a seleção, botão de gerar desativado com o motivo visível e associado ao botão (`aria-describedby`). |
| RF-24 | Must | Um formulário curto personaliza o PDF. | Campos: título do roteiro (obrigatório, até 60 caracteres), seu nome (opcional, até 60), data da visita (obrigatória, hoje ou depois) e idioma do PDF (English ou Português, padrão = idioma da página). Validação ao enviar e ao sair de um campo já enviado uma vez. Com erro, um resumo no topo com links para cada campo, como em `d-04-form-errors`, e o foco vai para o resumo. Cada campo inválido tem `aria-invalid` e mensagem associada, na cor `danger`, com ícone. Os valores também persistem (RF-22). |
| RF-25 | Must | Gerar o PDF tem três estados visíveis. | Como em `d-05-generate-states`. **Gerando:** botão desativado, indicador de progresso, `aria-busy`, texto anunciado. **Pronto:** link “Baixar PDF” com o nome de arquivo do copy deck, e o foco vai para ele. **Erro:** mensagem, botão “Tentar de novo” e a alternativa de imprimir pelo navegador (D3). Se o navegador bloquear o download, o link continua disponível. |
| RF-26 | Must | O PDF é um documento A4 tipográfico, sem fotos. | Como em `d-06-pdf-a4` (D2). Contém: título, nome (se houver), data da visita, e cada restaurante na ordem escolhida, com nome, estrelas por extenso, cozinha, endereço, site e nota. Campos `null` são omitidos. Texto no idioma escolhido no formulário. Fontes Ubuntu e Figtree incorporadas. Rodapé em cada página com o aviso de não afiliação, a edição do Guia, a data de conferência dos dados e o número da página. Texto selecionável (não é imagem). |
| RF-27 | Must | A geração não depende de terceiros nem pesa na página de entrada. | A biblioteca de PDF (licença compatível com MIT) e as fontes do PDF ficam hospedadas junto com o site e só são baixadas no primeiro clique em Gerar PDF (D3). Nada disso aparece na rede ao abrir a página de entrada. |
| RF-28 | Should | O PDF tem metadados. | Título, autor (nome do formulário, ou “SP Restaurants”), idioma e data de criação preenchidos. |

### Filtros (novo na v2.1)

As telas `e-01` a `e-05` da página `run-e` do Figma são a referência. Os filtros só escondem cards: a ordem por estrelas, os carrosséis e o roteiro continuam como estão.

| ID | Prioridade | Requisito | Critério de aceite |
| --- | --- | --- | --- |
| RF-29 | Must | O visitante filtra os restaurantes por cozinha, preço e bairro. | Três grupos de chips: cozinha (Modern, Creative, Italian, Japanese), preço (`$$$`, `$$$$`) e bairro (Jardins, Pinheiros, Jardim Paulistano, Paraíso). Dentro de um grupo vale OU; entre grupos vale E. Cada chip é um botão com `aria-pressed`. Sem chip marcado, o grupo não filtra. |
| RF-30 | Must | Um botão abre e fecha os filtros e mostra quantos estão ativos. | Componente `filter-toggle`, com `aria-expanded` e contador de filtros ativos (oculto com 0). Nos estados open e focus, a faixa vermelha de acento como na aba selecionada (RD-01). Rótulo acessível do copy deck com o número de filtros. |
| RF-31 | Must | No desktop, os filtros aplicam na hora; no mobile, abrem numa folha inferior. | De 1024px para cima: painel abaixo da navegação, cada chip aplica ao ser marcado. Abaixo de 1024px: folha inferior com o fundo `scrim`, foco preso dentro dela, Esc fecha, e o botão “Mostrar N restaurantes” aplica e fecha. Fechar sem aplicar descarta as mudanças. Ao fechar, o foco volta para o `filter-toggle`. |
| RF-32 | Must | Limpar filtros é um link sublinhado. | Componente `clear-link`, igual em `e-02` e `e-03`: texto sublinhado, sem caixa de botão. Só aparece com ao menos um filtro ativo. Limpar mostra o toast de RF-35. |
| RF-33 | Must | Os filtros ficam na URL. | Parâmetros `cuisine`, `price` e `area`, com vários valores separados por vírgula (`?cuisine=japanese,italian&price=3`). Abrir a URL aplica os filtros. Cada mudança usa `history.replaceState`, sem criar entrada no histórico. Valores desconhecidos são ignorados sem erro. Trocar de idioma mantém os filtros. |
| RF-34 | Must | Níveis sem resultado e filtros sem nenhum resultado têm estados próprios. | Nível sem restaurante: o título do nível continua, com o componente `tier-empty` e o texto do copy deck; a navegação por nível continua com os três itens. Nenhum resultado em nenhum nível: estado vazio com título, texto e o `clear-link`. O total de resultados é anunciado por uma região `aria-live="polite"` a cada mudança. |

### Mensagens de sistema (novo na v2.1)

Todas usam o componente `status-message` do Figma (`components · feedback`, página `design-system`): tom info, success, warning ou danger; layout inline, banner ou toast. Cada mensagem tem ícone e texto; a cor nunca é o único sinal.

| ID | Prioridade | Requisito | Critério de aceite |
| --- | --- | --- | --- |
| RF-35 | Must | Limpar filtros mostra um toast de informação com Desfazer. | Toast info “Filters cleared” com o botão Desfazer, como em `e-06-messages-desktop`. Some em 6 s sem ação; o tempo pausa com hover ou foco no toast. Desfazer devolve os filtros anteriores e fecha o toast. `role="status"`. O foco não vai para o toast. |
| RF-36 | Must | Sem armazenamento, um banner de aviso explica que o roteiro não fica salvo. | **Muda a RF-22:** sem `localStorage`, o banner warning aparece na tela do roteiro e fica até ser fechado (botão fechar com rótulo do copy deck). Fechado, não volta na mesma aba. `role="status"`. O roteiro continua funcionando até fechar a aba. |
| RF-37 | Must | O PDF pronto mostra uma mensagem de sucesso. | **Muda a RF-25:** no estado Pronto, `status-message` success inline com `generate.ready`, acima do link Baixar PDF, como em `e-07-messages-pdf-panel`. `role="status"`. O foco continua indo para o link. |
| RF-38 | Must | O erro de geração usa a mensagem de erro do design system. | **Muda a RF-25:** no estado Erro, `status-message` danger inline com `generate.error` e as ações Tentar de novo e Imprimir pelo navegador. `role="alert"`, a única mensagem com esse papel. |

## Requisitos técnicos e de desempenho

| ID | Requisito | Critério de aceite |
| --- | --- | --- |
| RNF-01 | Desempenho | Metas da seção Resumo. Fotos em AVIF ou WebP com `srcset`, sem versões maiores que o original. Só a primeira foto visível carrega com prioridade; as demais, sob demanda. Dimensões reservadas. |
| RNF-01a | Vídeo do header | O vídeo não é o elemento de LCP: a capa estática aparece primeiro, e o vídeo carrega depois do `load`. Até 1,5 MB, sem áudio, MP4 com `moov` no início. |
| RNF-01b | Peso do PDF | A biblioteca e as fontes do PDF só carregam no clique (RF-27). O PDF de 10 restaurantes tem até 300 KB. |
| RNF-02 | Acessibilidade | Conforme a seção Acessibilidade, em todas as telas e estados. |
| RNF-03 | Compatibilidade | Duas últimas versões de Chrome, Edge, Firefox e Safari, e Safari no iOS 17 ou superior. Larguras de 360 a 1920px. O download do PDF funciona nos quatro navegadores e no iOS. |
| RNF-04 | Entrega | Site estático, sem backend, publicado no GitHub Pages por GitHub Actions a partir da pasta `site/`. HTML, CSS e JS sem framework. |
| RNF-05 | Sem terceiros | Nenhum script, fonte ou recurso carregado de outros domínios, inclusive a biblioteca de PDF. |
| RNF-06 | Privacidade | Nenhum cookie, dado pessoal enviado ou analytics. Tema, roteiro e formulário ficam só no `localStorage` do navegador. O nome digitado vai apenas para o PDF gerado no próprio navegador. |
| RNF-07 | Marca e direitos | Sem logotipo nem símbolo de estrela oficial do Guia MICHELIN, na página e no PDF; estrelas como número e texto. Aviso de não afiliação no rodapé e no PDF. Toda foto tem crédito. |
| RNF-08 | CSS válido | Nenhuma declaração CSS descartada pelo navegador como inválida (verificado com `css-check.js`). |

### Arquitetura do front-end

O site continua sem framework. A v2.0 usa duas APIs da plataforma, sempre como melhoria progressiva: o HTML gerado no build funciona sozinho, e o JavaScript só acrescenta.

| ID | Requisito | Critério de aceite |
| --- | --- | --- |
| RNF-09 | Web Components para a interface do roteiro (D11) | Os componentes novos são Custom Elements sem biblioteca, com prefixo `sp-`: `sp-itinerary-toggle`, `sp-itinerary-counter`, `sp-itinerary-list`, `sp-itinerary-row` e `sp-pdf-form`. Light DOM, sem Shadow DOM, para herdar os tokens e o CSS global e para o HTML do build ser o conteúdo real antes do JS carregar. O estado do roteiro fica em um único módulo, que avisa os componentes por eventos; nenhum componente lê o `localStorage` direto. Sem JavaScript, a seleção continua legível e navegável, e os controles do roteiro não aparecem. |
| RNF-10 | Navegação no mesmo documento: Navigation API, com History API como alternativa (D12) | Os links entre `/`, `/itinerary/` e as versões em `/pt/` são `<a href>` reais. Onde `window.navigation` existe, o site intercepta essas navegações internas e troca o conteúdo no mesmo documento: atualiza título, `lang` e metadados, move o foco para o novo `h1`, mantém voltar e avançar, e usa View Transitions quando o navegador tem e `prefers-reduced-motion` não está ativo. Onde window.navigation não existe, o mesmo roteador usa a History API: intercepta os cliques nesses links, chama history.pushState e trata o evento popstate, com o mesmo comportamento (conteúdo, título, idioma, foco, voltar e avançar, View Transitions quando houver). Só sem JavaScript a navegação é a de página inteira. Links externos e downloads nunca são interceptados. |

A Navigation API é Baseline desde janeiro de 2026 (Chrome e Edge 102, Firefox 147, Safari e iOS 26.2). O RNF-03 inclui iOS 17 a 26.1, que não a têm: nesses navegadores, a History API faz o mesmo papel. Uma única camada de roteamento escolhe a API no carregamento; o resto do código não sabe qual está em uso.

## Acessibilidade

Todas as telas atendem WCAG 2.2 AA, com zero violações críticas ou sérias em teste automático. Todas as cores dos tokens passam nos limites. Continua valendo a exceção aceita na v1.1 para texto sobre foto.

| Par | Contraste | Limite |
| --- | --- | --- |
| `text-primary` #EDEDED sobre preto | 17,9:1 | 4,5:1 |
| `text-secondary` #A1A1A1 sobre preto | 8,1:1 | 4,5:1 |
| #A1A1A1 sobre foto branca com 70% de preto (pior caso do card) | 3,3:1 (exceção aceita) | 4,5:1 |
| #EDEDED sobre o vermelho do destaque | 5,7:1 | 4,5:1 |
| `accent` #B02525 sobre preto (faixas) | 3,1:1 | 3:1 |
| `focus` #6677CC sobre preto | 5,1:1 | 3:1 |
| `focus` #6677CC sobre #FAFAFA | 4,0:1 | 3:1 |
| `text-primary` #171717 sobre #FAFAFA | 17,2:1 | 4,5:1 |
| `text-secondary` #4D4D4D sobre #FAFAFA | 8,1:1 | 4,5:1 |
| `danger` #F26B6B sobre preto | 7,1:1 | 4,5:1 |
| `danger` #F26B6B sobre `surface` #0A0A0A | 6,7:1 | 4,5:1 |
| `danger` claro #B02525 sobre #FAFAFA | 6,4:1 | 4,5:1 |
| PDF: #171717 sobre branco / #4D4D4D sobre branco | 17,9:1 / 8,5:1 | 4,5:1 |

**Exceção aceita: texto sobre foto.** O gradiente do card vai de 25% a 70% de preto, como no Figma. Em fotos claras, a cozinha em #A1A1A1 pode cair abaixo de 4,5:1. O autor aceitou esse risco na v1.1 em favor do design; a revisão registra o caso e não reprova por ele. O botão de adicionar (RF-18) fica sobre o mesmo gradiente e precisa de ao menos 3:1 para seu contorno e ícone.

### Requisitos

- Link “Skip to content” / “Pular para o conteúdo” como primeiro foco, em todas as telas.
- Títulos em ordem: na entrada, um `h1`, um `h2` por nível, um `h3` por restaurante; na tela do roteiro, um `h1`, um `h2` para a lista e um `h2` para o PDF.
- Navegação completa por teclado, na ordem da seção Estados, incluindo reordenar sem arrastar (RF-21).
- Estrelas anunciadas por extenso, preço como “Price: 4 of 4”.
- Área de toque de ao menos 24×24px em todo controle (critério 2.5.8).
- O vídeo do header pode ser pausado (critério 2.2.2).
- Detalhes que aparecem no hover também aparecem no foco e no toque (critério 1.4.13).
- Adições, remoções, mudanças de ordem e os estados de geração são anunciados por regiões `aria-live` (critério 4.1.3), sem mover o foco, exceto onde RF-24 e RF-25 mandam.
- Erros identificados por texto e ícone, nunca só pela cor (critérios 1.4.1 e 3.3.1), com sugestão de correção (3.3.3).
- Nenhuma ação perde dados sem aviso: remover um restaurante pode ser desfeito por 5 segundos, com o botão “Desfazer” anunciado.
- O PDF tem idioma, título e ordem de leitura definidos.

## Escopo e fontes da verdade

### Dentro

- Os 10 restaurantes da seção Conteúdo, em três níveis de estrela.
- O roteiro: adicionar, revisar, reordenar, anotar, personalizar e baixar em PDF.
- Inglês (padrão) e português; temas escuro (padrão) e claro.
- Vídeo de fundo no header com botão de pausa.
- Versão para agentes (`/llms.txt` e `/restaurants.json`), HTML semântico, SEO básico e dados estruturados.

### Fora

- Os outros estrelados de São Paulo (Kanoe, Kazuo, Kinoshita, Oizumi Sushi, Ryo Gastronomia, Tangará Jean-Georges e Huto), Rio de Janeiro, Bib Gourmand e recomendados sem estrela.
- Reservas, mapas, avaliações, contas de usuário, sincronização entre aparelhos ou backend.
- Filtros, link de compartilhamento do roteiro e PDF com fotos.
- Analytics, cookies e qualquer script de terceiros.
- Páginas individuais por restaurante.

### Fontes da verdade

| Fonte | Manda em | Onde |
| --- | --- | --- |
| Este PRD | Conteúdo, dados, comportamento, acessibilidade, desempenho | Este documento |
| `page-desktop-dark`, `page-desktop-light`, `page-mobile-dark`, `states` | Página de entrada: layout, aparência e estados | Figma, página `run-c`, nós 8794:11, 8875:2, 8812:2 e 8816:2 |
| `d-01-explore` a `d-06-pdf-a4` | Telas do roteiro, estados de formulário e de geração, PDF | Figma, página `run-d`, nós 8828:3, 8832:67, 8834:142, 8834:321, 8834:463 e 8834:638 |
| `d-components` | Componentes novos e suas variantes de estado | Figma, página `run-d`, nó 8829:2 |
| Referencial de design | Tudo o que nenhum dos anteriores define | Documento do projeto |

Não desenhados no Figma, e por isso definidos aqui ou no referencial: o tema claro no mobile e nas telas do roteiro (usam os tokens do desktop claro), as telas do roteiro no mobile (seguem RD-07, em uma coluna), o estado de arrastar na tela (o componente tem a variante `dragging`), o “Desfazer” da remoção e a versão em português (copy deck).

Na v2.1, as telas `e-01` a `e-07` da página `run-e` e os componentes da página `design-system` somam-se a essas fontes.

## Requisitos de design

### RD-01 · Tokens de cor

Tokens nomeados por função. Nenhuma cor escrita direto em componentes.

| Token | Escuro | Claro | Uso |
| --- | --- | --- | --- |
| `background` | #000000 | #FAFAFA | Fundo da página |
| `surface` | #0A0A0A | #FFFFFF | Card sem foto, linhas do roteiro, painel do PDF, campos |
| `text-primary` | #EDEDED | #171717 | Nomes, H1, números, opção atual, valores dos campos |
| `text-secondary` | #A1A1A1 | #4D4D4D | Cozinha, detalhes, rótulos, opções inativas, aviso, ajuda dos campos |
| `border` | #FFFFFF a 7% | #000000 a 7% | Borda de 1px de cards, linhas e campos |
| `accent` | #B02525 | #B02525 | Faixa de “Land of Drizzle”, da aba selecionada e do botão de filtros aberto ou em foco. Nada mais. |
| `danger` | #F26B6B | #B02525 | Só mensagens e contornos de erro (D1) |
| `focus` | #6677CC | #6677CC | Contorno de foco mais brilho `box-shadow: 0 0 8px 4px` na mesma cor a 25% |

Texto sobre foto usa #EDEDED e #A1A1A1 nos dois temas. Nenhum texto usa #FFFFFF puro. O brilho de foco é `box-shadow`, não `filter: drop-shadow()`: o `drop-shadow()` não aceita espalhamento, e o navegador descarta a regra inteira (encontrado na Rodada C).

**Tokens novos na v2.1**, já criados na coleção `sp · color` do Figma, com o mesmo nome em CSS. Valem só para o `status-message` e o fundo da folha de filtros; não entram em cards, texto corrido nem gráficos.

| Token | Escuro | Claro | Uso |
| --- | --- | --- | --- |
| `success` | #4CC38A | #1A7F4B | Ícone e borda da mensagem de sucesso |
| `warning` | #F5B94C | #8A5A00 | Ícone e borda da mensagem de aviso |
| `info` | #8A9BE6 | #3D4FA8 | Ícone e borda da mensagem de informação |
| `scrim` | #000000 a 60% | #000000 a 60% | Fundo atrás da folha de filtros no mobile |

O texto das mensagens usa `text-primary` e `text-secondary`, nunca a cor do tom; o erro continua com `danger` (D1).

### RD-02 · Tipografia

Duas famílias, hospedadas junto com o site: Ubuntu e Figtree. O PDF usa as mesmas, incorporadas.

| Uso | Fonte | Tamanho | Peso |
| --- | --- | --- | --- |
| Logotipo “Restaurants” | Ubuntu | 32px | Bold, gradiente de branco 100% a 5% |
| H1 da entrada | Ubuntu | 20px | Regular; destaque em Bold |
| H1 da tela do roteiro | Ubuntu | 32px | Bold |
| Navegação e contador | Figtree | 14px | Número Bold, rótulo Medium |
| Nome no card e na linha do roteiro | Ubuntu | 24px | Bold |
| Cozinha, detalhes, campos e mensagens | Figtree | 16px | Regular |
| Crédito da foto, contador de caracteres | Figtree | 12px | Regular |
| Botões | Figtree | 16px | Medium |
| Rodapé | Ubuntu | 16px | Regular; opção atual em Bold sublinhada |

### RD-07 · Grid e medidas

| Medida | Desktop (1440px) | Mobile (390px) |
| --- | --- | --- |
| Margem horizontal | 64px | 16px |
| Largura do conteúdo | 1312px | 358px |
| Altura do header | 328px, navegação de 49px na base | 328px, navegação de 49px na base |
| Altura dos cards | 328px | 328px |
| Largura dos cards de carrossel | 1312px (3 estrelas), 426,6px (1 estrela) | 310px |
| Espaço entre blocos e entre cards | 16px | 16px |
| Recuo do texto no card e no rodapé | 48px | 16px |
| Tela do roteiro | Lista à esquerda e painel do PDF à direita, como em `d-02-itinerary` | Uma coluna: lista, depois painel |

Entre 390 e 1440px: o conteúdo tem no máximo 1312px e fica centralizado; a margem cresce de 16 a 64px. O carrossel de 1 estrela mostra 1 card abaixo de 640px, 2 entre 640 e 1023px e 3 a partir de 1024px. A tela do roteiro passa a uma coluna abaixo de 1024px.

### Outros requisitos de design

| ID | Requisito | Critério de aceite |
| --- | --- | --- |
| RD-08 | O texto do card fica sobre um gradiente diagonal preto. | Gradientes exatamente como no Figma, por viewport. |
| RD-10 | Formas. | Cantos retos e bordas de 1px. Dois desfoques: 4px na navegação e 8px no botão de pausa (RD-14). Sem sombras além do brilho de foco e da sombra da seta. |
| RD-11 | O vídeo do header é decoração. | Não atrapalha a leitura do logotipo e do H1. |
| RD-12 | Movimento. | Só em mudanças de estado, de 150 a 300ms, como nos frames `states` e `d-components`. O indicador de geração gira; com `prefers-reduced-motion` ele para e o texto “Gerando” continua. Com `prefers-reduced-motion`, as transições somem e as mudanças ficam. |
| RD-13 | Rótulos que crescem. | Nenhum botão, aba, campo ou rótulo tem largura fixa. Funcionam em inglês e português, sem corte, de 360 a 1920px. |
| RD-14 | Botão de pausa do vídeo. | No canto inferior direito da área do vídeo, acima da navegação, nunca sobre ela. Desktop: borda direita alinhada ao recuo de 48px do header, 16px acima da navegação. Mobile: 16px dentro do header, 16px acima da navegação. 24×24px, que também é a área de toque. Superfície #000000 a 7% com desfoque de 8px, cantos retos, sem borda. Ícone SVG em grade de 24px, traço de 1,5px, pontas retas: pausa = duas linhas verticais em x 9 e x 15, de y 7 a y 17; play = triângulo 9,7 → 17,12 → 9,17. Cor #A1A1A1; no hover #EDEDED, 150ms. Foco de 2px com o brilho do token `focus`. Nome acessível `video.pause` ou `video.play`. |
| RD-15 | PDF. | A4 retrato, como em `d-06-pdf-a4`, na paleta de impressão: texto #171717 e #4D4D4D sobre branco, faixa #B02525 só onde o frame mostra. Margens de 20mm. Um restaurante nunca é dividido entre duas páginas. |

## Estados de interação

Os frames `states` e `d-components` são a referência visual. Todo foco usa o token `focus`.

| Elemento | Padrão | Hover | Selecionado ou ativo | Foco do teclado |
| --- | --- | --- | --- | --- |
| Aba da navegação | Número #EDEDED, rótulo #A1A1A1 | Rótulo #EDEDED, 150ms | Ambos #EDEDED, linha de 1px e faixa de 5px na cor de acento | Contorno de 4px |
| Card | Borda a 7%, detalhes ocultos | Borda a 25%, foto em escala 1,03, detalhes aparecem, 300ms | Toque: detalhes aparecem | Contorno de 4px, detalhes visíveis |
| Link Site | Sublinhado, #A1A1A1 | — | — | Contorno de 2px |
| Seta do carrossel | Gradiente preto, seta de 1,5px #EDEDED | Anda 4px, 200ms | Último card: Próximo some; Anterior surge | Contorno de 4px |
| Opção dos seletores | Atual Bold sublinhada; demais #A1A1A1 | Inativa vira #EDEDED, 150ms | — | Contorno de 2px |
| Botão de adicionar (`itinerary-toggle`) | Como em `d-components` | Como em `d-components`, 150ms | Adicionado: ícone de check e rótulo do copy deck | Contorno de 2px |
| Contador (`itinerary-counter`) | Número e rótulo | Rótulo #EDEDED | Na tela do roteiro: estado selected | Contorno de 4px |
| Linha do roteiro (`itinerary-row`) | Como em `d-components` | Alça de arrastar visível | Arrastando: variante `dragging` | Contorno de 2px em cada controle |
| Campo (`text-field`) | Como em `d-components` | Borda a 25% | Inválido: borda e mensagem `danger`, com ícone | Contorno de 2px |
| Botão (`button`) | Como em `d-components` | Como em `d-components` | Desativado e gerando, como em `d-05` | Contorno de 2px |

### Ordem de tabulação

Na entrada: “Skip to content”, botão de pausa, abas da navegação, contador do roteiro, em cada card o botão de adicionar, o card e o link Site, as setas de cada carrossel, idioma, tema.

Na tela do roteiro: “Skip to content”, contador, link de volta, em cada linha os controles na ordem do componente (mover, nota, remover), os campos do formulário, Gerar PDF, o resultado da geração, idioma, tema.

## Conteúdo

A página mostra 10 restaurantes da edição 2026 do Guia MICHELIN São Paulo, anunciada em 13/04/2026. Todos os dados foram conferidos em 18/12/2026, cada um na página do Guia indicada.

| Estrelas | Restaurante | Cozinha (en · pt-BR) | Preço | Site | Endereço | Crédito da foto | Fonte |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | Evvai | Modern · Moderna | `$$$$` | <https://www.evvai.com.br/> | Rua Joaquim Antunes 108, São Paulo, 05415-000, Brasil | Tadeu Brunelli | [Guia](https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/evvai) |
| 3 | Tuju | Creative · Criativa | `$$$$` | <https://www.tuju.com.br/> | Rua Frei Galvão, 135, São Paulo, 01454-060, Brasil | Rubens Kato | [Guia](https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/tuju) |
| 2 | D.O.M. | Creative · Criativa | `$$$$` | <https://domrestaurante.com.br/> | Rua Barão de Capanema 549, São Paulo, 01411-011, Brasil | Sergio Coimbra | [Guia](https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/d-o-m) |
| 1 | Fame Osteria | Italian · Italiana | `$$$$` | <https://www.instagram.com/fame_osteria/> | Rua Oscar Freire 216, São Paulo, 01426-001, Brasil | Tadeu Brunelli | [Guia](https://guide.michelin.com/br/pt_BR/sao-paulo-region/sao-paulo/restaurant/fame-osteria) |
| 1 | Jun Sakamoto | Japanese · Japonesa | `$$$$` | <https://www.junsakamoto.com.br/> | Rua Lisboa 55, São Paulo, 05413-000, Brasil | Rodrigo Sacramento | [Guia](https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/jun-sakamoto) |
| 1 | Kan Suke | Japanese · Japonesa | `$$$` | - | Rua Manoel da Nóbrega 76 - Loja 12, São Paulo, 01401-000, Brasil | Guia MICHELIN | [Guia](https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/kan-suke) |
| 1 | Kuro | Japanese · Japonesa | `$$$` | <https://kuroeshiro.com.br/> | Rua Padre João Manuel 712, São Paulo, 01411-000, Brasil | Nani Rodrigues | [Guia](https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/kuro) |
| 1 | Maní | Creative · Criativa | `$$$` | <https://www.restaurantemani.com.br/> | Rua Joaquim Antunes 210, São Paulo, 05415-000, Brasil | Juliana Primon | [Guia](https://guide.michelin.com/en/sao-paulo-region/sao-paulo/restaurant/mani) |
| 1 | Murakami | Japanese · Japonesa | `$$$$` | <https://www.murakamimu.com/> | Alameda Lorena 1186, São Paulo, 01424-004, Brasil | Estúdio Mió | [Guia](https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/murakami) |
| 1 | Picchi | Italian · Italiana | `$$$$` | <https://restaurantepicchi.com.br/> | Rua Oscar Freire 533, São Paulo, 01426-001, Brasil | Erika Mayumi | [Guia](https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/picchi) |

A ordem dentro de cada nível é alfabética, como no Figma. O nome oficial do D.O.M. tem ponto final. O endereço aparece igual nos dois idiomas. Os links da coluna Fonte são os `sourceUrl`: usados como estão, nunca derivados de um padrão.

**Bairro (novo na v2.1).** Cada restaurante ganha o campo `area` em `content/restaurants.json`, com um destes valores. O filtro de cozinha usa o campo de cozinha que já existe; o de preço, o campo de preço.

| `area` | en · pt-BR | Restaurantes |
| --- | --- | --- |
| `jardins` | Jardins · Jardins | D.O.M., Fame Osteria, Kuro, Murakami, Picchi |
| `pinheiros` | Pinheiros · Pinheiros | Evvai, Jun Sakamoto, Maní |
| `jardim-paulistano` | Jardim Paulistano · Jardim Paulistano | Tuju |
| `paraiso` | Paraíso · Paraíso | Kan Suke |

### Regras dos dados

- Os restaurantes ficam em `content/restaurants.json`, e o changelog em `content/changelog.json`. Nenhum componente tem nome, estrela ou texto de restaurante escrito no código.
- O preço aparece como símbolos, de `$` a `$$$$`, e é lido como “Price: 4 of 4” / “Preço: 4 de 4”.
- Cada foto tem texto alternativo em inglês e português, descrevendo o prato.
- Campos obrigatórios: `id`, `name`, `stars` e `order`. Os outros podem ser `null`, e a página, o roteiro e o PDF funcionam sem eles (RF-12).
- O roteiro guarda só `id`, ordem e nota de cada restaurante; nome, estrelas e endereço vêm sempre do arquivo de dados.
- A v2.0 acrescenta ao changelog: 2026-12-?? · en “v2.0: build your itinerary and download it as a PDF.” · pt-BR “v2.0: monte seu roteiro e baixe em PDF.” (data do lançamento).
- A v2.1 acrescenta ao changelog: 2026-12-?? · en “v2.1: filter by cuisine, price and neighborhood.” · pt-BR “v2.1: filtre por cozinha, preço e bairro.” (data do lançamento).

### Assets de produção

O humano fornece os arquivos e faz o commit em `site/assets/` antes da implementação. Nada vem do Figma: as imagens guardadas no arquivo de design têm 500 a 1000px, abaixo do que a página precisa. Os tamanhos mínimos saem do layout, no maior espaço que cada arquivo ocupa, vezes 2 para telas de alta densidade. A lista vira o manifesto `.lp/assets.md`, conferido pelo `lp-assets.mjs`.

| Arquivo | Tipo | Mínimo (px) | Por quê |
| --- | --- | --- | --- |
| `images/evvai.jpg`, `tuju.jpg`, `dom.jpg` | JPEG, original | 1312×656 (ideal 2624×656) | Card de 1312×328 no desktop; 310×328 no mobile, vezes 2 na altura |
| `images/fame-osteria.jpg` e as outras 6 de 1 estrela | JPEG, original | 854×656 | Card de 426,6×328 no desktop, vezes 2 |
| `images/pavement.png` | PNG | 1312×328 (ideal 2624×656) | Fundo do rodapé |
| `images/og.jpg` | JPEG | 1200×630 | Imagem Open Graph |
| `video/drizzle.mp4` | MP4, sem áudio, até 1,5 MB | 1312×328 | Header |
| `video/drizzle-poster.jpg` | JPEG | 1312×328 | Capa do vídeo |
| `svg/logomark.svg`, `svg/chevron.svg` | SVG com `viewBox`, sem scripts | — | Logotipo e seta |
| `fonts/ubuntu-400.woff2`, `ubuntu-700`, `figtree-400`, `figtree-500`, `figtree-700` | WOFF2, subconjunto latin, com licenças | — | Página |
| `fonts/pdf/ubuntu-400.ttf`, `ubuntu-700.ttf`, `figtree-400.ttf`, `figtree-700.ttf` | TTF, subconjunto latin, com licenças | — | Incorporadas no PDF (RF-26) |

Os ícones dos componentes novos (adicionar, check, remover, arrastar, download, alerta, voltar, progresso) são SVG em linha no código, desenhados em `d-components`.

## Copy deck

Todo texto de interface e do PDF vem desta tabela. O português da v1.1 foi revisado na Rodada C; o das chaves novas é proposta até a revisão. “MICHELIN” vai em maiúsculas em todo lugar, menos no H1 em português (“Guia Michelin”, por design). Listas com `·` são opções, não texto exibido com pontos.

### Página de entrada

| Chave | en | pt-BR |
| --- | --- | --- |
| `brand` | Restaurants | Restaurants |
| `hero.h1` | Top 10 Michelin-starred restaurants in the {highlight}Land of Drizzle{/highlight} | Os 10 restaurantes estrelados do Guia Michelin na {highlight}Terra da Garoa{/highlight} |
| `tiers.three` / `two` / `one` | 3 Stars / 2 Stars / 1 Star | 3 estrelas / 2 estrelas / 1 estrela |
| `card.website` | Site | Site |
| `card.website.sr` | {name} website, opens in a new tab | Site de {name}, abre em nova aba |
| `card.price.sr` | Price: {n} of 4 | Preço: {n} de 4 |
| `card.credit` | Photo: {credit} | Foto: {credit} |
| `card.stars.sr` | {n} MICHELIN stars / 1 MICHELIN star | {n} estrelas MICHELIN / 1 estrela MICHELIN |
| `carousel.prev` / `next` | Previous / Next | Anterior / Próximo |
| `carousel.position.sr` | {i} of {total} | {i} de {total} |
| `video.label` | Drizzle effect background video | Vídeo de efeito de garoa |
| `video.pause` / `video.play` | Pause background video / Play background video | Pausar vídeo de fundo / Reproduzir vídeo de fundo |
| `a11y.skip` | Skip to content | Pular para o conteúdo |
| `footer.language` | English · Português | English · Português |
| `footer.theme` | System · Dark · Light | Sistema · Escuro · Claro |
| `footer.disclaimer` | This is an independent project, with no affiliation to Michelin. MICHELIN is a trademark of its owners. | Este é um projeto independente, sem afiliação com a Michelin. MICHELIN é uma marca de seus titulares. |
| `footer.changelog` | Change log: {entry} | Change log: {entry} |
| `meta.title` | Top 10 Michelin-starred restaurants in São Paulo · Land of Drizzle | Os 10 restaurantes estrelados de São Paulo · Terra da Garoa |
| `meta.description` | A personal selection of 10 São Paulo restaurants with MICHELIN stars in the 2026 Guide. Build your itinerary and download it as a PDF. | Uma seleção pessoal de 10 restaurantes de São Paulo com estrelas no Guia MICHELIN 2026. Monte seu roteiro e baixe em PDF. |

### Roteiro (novo)

| Chave | en | pt-BR |
| --- | --- | --- |
| `itinerary.add` / `added` | Add to itinerary / Added | Adicionar ao roteiro / Adicionado |
| `itinerary.add.sr` | Add {name} to your itinerary | Adicionar {name} ao roteiro |
| `itinerary.counter` | Itinerary | Roteiro |
| `itinerary.counter.sr` | Your itinerary, {n} restaurants | Seu roteiro, {n} restaurantes |
| `itinerary.announce.added` | {name} added. {n} in your itinerary. | {name} adicionado. {n} no roteiro. |
| `itinerary.announce.removed` | {name} removed. {n} in your itinerary. | {name} removido. {n} no roteiro. |
| `itinerary.announce.moved` | {name} moved to position {i} of {total}. | {name} movido para a posição {i} de {total}. |
| `itinerary.title` | Your itinerary | Seu roteiro |
| `itinerary.back` | Back to the selection | Voltar para a seleção |
| `itinerary.empty.title` | Your itinerary is empty | Seu roteiro está vazio |
| `itinerary.empty.body` | Add restaurants from the selection to build it. | Adicione restaurantes da seleção para montá-lo. |
| `itinerary.move.up.sr` / `down.sr` | Move {name} up / Move {name} down | Mover {name} para cima / Mover {name} para baixo |
| `itinerary.drag.sr` | Drag to reorder {name} | Arraste para reordenar {name} |
| `itinerary.remove.sr` | Remove {name} from your itinerary | Remover {name} do roteiro |
| `itinerary.undo` | Undo | Desfazer |
| `itinerary.note.label` | Note for {name} | Nota sobre {name} |
| `itinerary.note.hint` | Optional, up to 200 characters | Opcional, até 200 caracteres |

### Formulário e PDF (novo)

| Chave | en | pt-BR |
| --- | --- | --- |
| `pdf.heading` | Your PDF | Seu PDF |
| `form.title.label` | Itinerary title | Título do roteiro |
| `form.name.label` | Your name (optional) | Seu nome (opcional) |
| `form.date.label` | Visit date | Data da visita |
| `form.lang.label` | PDF language | Idioma do PDF |
| `form.errors.summary` | Fix {n} fields to generate the PDF / Fix 1 field to generate the PDF | Corrija {n} campos para gerar o PDF / Corrija 1 campo para gerar o PDF |
| `form.title.required` | Enter a title for your itinerary | Escreva um título para o roteiro |
| `form.title.max` / `form.name.max` | Use up to 60 characters | Use até 60 caracteres |
| `form.date.required` | Choose the date of your visit | Escolha a data da visita |
| `form.date.past` | Choose today or a later date | Escolha hoje ou uma data futura |
| `generate.button` | Generate PDF | Gerar PDF |
| `generate.disabled` | Add at least one restaurant to generate the PDF | Adicione ao menos um restaurante para gerar o PDF |
| `generate.busy` | Generating your PDF… | Gerando seu PDF… |
| `generate.ready` | Your PDF is ready | Seu PDF está pronto |
| `generate.download` | Download PDF | Baixar PDF |
| `generate.error` | The PDF couldn’t be generated. | Não foi possível gerar o PDF. |
| `generate.retry` / `generate.print` | Try again / Print instead | Tentar de novo / Imprimir pelo navegador |
| `pdf.filename` | sp-restaurants-itinerary-{date}.pdf | sp-restaurants-roteiro-{date}.pdf |
| `pdf.visit` | Visit on {date} | Visita em {date} |
| `pdf.by` | Prepared by {name} | Preparado por {name} |
| `pdf.footer` | Independent project, no affiliation with Michelin. Stars from the MICHELIN Guide São Paulo 2026, checked on {verifiedAt}. Page {page} of {pages}. | Projeto independente, sem afiliação com a Michelin. Estrelas do Guia MICHELIN São Paulo 2026, conferidas em {verifiedAt}. Página {page} de {pages}. |
| `meta.itinerary.title` | Your itinerary · SP Restaurants | Seu roteiro · SP Restaurants |

Datas no formato do idioma: “December 21, 2026” e “21 de dezembro de 2026”. No nome do arquivo, `AAAA-MM-DD`.

### Filtros e mensagens (novo na v2.1)

Os estados Pronto e Erro do PDF usam as chaves `generate.ready` e `generate.error`, que já existem. Desfazer usa `itinerary.undo`.

| Chave | en | pt-BR |
| --- | --- | --- |
| `filters.toggle` | Filters | Filtros |
| `filters.toggle.sr` | Filters, {n} active / Filters, 1 active | Filtros, {n} ativos / Filtros, 1 ativo |
| `filters.cuisine` / `price` / `area` | Cuisine / Price / Neighborhood | Cozinha / Preço / Bairro |
| `filters.clear` | Clear filters | Limpar filtros |
| `filters.apply` | Show {n} restaurants / Show 1 restaurant | Mostrar {n} restaurantes / Mostrar 1 restaurante |
| `filters.close.sr` | Close filters | Fechar filtros |
| `filters.results.sr` | {n} restaurants match / 1 restaurant matches | {n} restaurantes encontrados / 1 restaurante encontrado |
| `filters.tierEmpty` | No restaurants in this tier match your filters. | Nenhum restaurante deste nível corresponde aos filtros. |
| `filters.none.title` | No restaurants match | Nenhum restaurante encontrado |
| `filters.none.body` | Remove a filter or clear them all. | Remova um filtro ou limpe todos. |
| `toast.filtersCleared` | Filters cleared | Filtros limpos |
| `banner.storage.title` | Your itinerary won’t be saved | Seu roteiro não será salvo |
| `banner.storage.body` | This browser blocks storage, so your itinerary lasts until you close this tab. | Este navegador bloqueia o armazenamento; o roteiro dura até você fechar esta aba. |
| `message.close.sr` | Close message | Fechar mensagem |

## Decisões registradas

### Da v1.1, atualizadas

| ID | Questão | Decisão |
| --- | --- | --- |
| Q1 | H1 em português | “Os 10 restaurantes estrelados do Guia Michelin na Terra da Garoa”, com a faixa atrás de “Terra da Garoa”. |
| Q2 | Botão de pausa do vídeo | Especificado em RD-14 (decisão da Rodada C, memória #002). |
| Q3 | Domínio e URL base | <https://romuloguimaraesz.github.io/sp-restaurants/>. O site fica em `site/` e é publicado por GitHub Actions. |
| Q4 | Assinatura do rodapé da v1.0 | Sai, seguindo o Figma. |
| Q5 | Linha de changelog | Mostra a entrada mais recente (data e uma linha). |
| Q6 | Autorização das fotos | Sem autorização registrada; o autor assume o risco; todo card tem o crédito do fotógrafo; `licensed: false`. O PDF não tem fotos (D2). |
| Q7 | Larguras entre 390 e 1440px | RD-07. |

### Da Rodada C (memória #002 e #005)

| ID | Decisão |
| --- | --- |
| C-1 | Desfoque da navegação: 4px, como no Figma. |
| C-2 | Brilho de foco igual em todo controle: 8px de desfoque, 4px de espalhamento, #6677CC a 25%, em `box-shadow`. A espessura do contorno segue o frame `states`. |
| C-3 | Gradientes dos cards exatamente como no Figma, por viewport. |
| C-4 | Sem pontos visíveis entre as opções dos seletores do rodapé. |
| C-5 | H1 de 20px e sem CTA no header, como no PRD e no Figma. |
| C-6 | Endereço igual nos dois idiomas. |
| C-7 | Superfície escura #0A0A0A. |
| C-8 | O vídeo tem nome acessível (`video.label`). |
| C-9 | Copy em português revisado: níveis em minúsculas, “uma marca”, MICHELIN em maiúsculas fora do H1, “Change log” nos dois idiomas. |
| C-10 | `sourceUrl` exatos, conferidos pelo autor em 18/12/2026. |

### Da Rodada D

| ID | Decisão | Status |
| --- | --- | --- |
| D1 | Token `danger`: #F26B6B no escuro, #B02525 no claro, só para erros. | Decidido |
| D2 | PDF sem fotos. | Decidido |
| D3 | Biblioteca de PDF hospedada no site, carregada no clique; impressão do navegador como alternativa no erro. | Decidido |
| D4 | Roteiro salvo no `localStorage`, sem conta e sem servidor. | Decidido |
| D5 | Dados do PDF vêm de `content/restaurants.json`; sem um campo, a linha some. | Decidido |
| D6 | Botão de adicionar no canto superior esquerdo do card. | Decidido |
| D7 | Rotas da tela do roteiro: `/itinerary/` e `/pt/itinerary/`. | Decidido |
| D8 | Remover um restaurante pode ser desfeito por 5 segundos (“Desfazer”). Não está desenhado. | Decidido |
| D9 | Metas mais rígidas que a v1.1 (LCP 2,5 s, CLS 0,1, INP 200 ms, Lighthouse ≥ 95), porque a v1.1 publicada já passa delas. | Decidido |
| D10 | Fontes do PDF em TTF, fornecidas junto com os assets. | Decidido |
| D11 | Componentes do roteiro como Web Components, em Light DOM (RNF-09). | Decidido |
| D12 | Navigation API entre a seleção e o roteiro, com History API onde ela não existe (RNF-10). | Decidido |

### Da Rodada E

| ID | Decisão | Status |
| --- | --- | --- |
| D13 | Filtros por cozinha, preço e bairro; OU dentro de um grupo, E entre grupos. | Decidido |
| D14 | Bairro em quatro chips (Jardins, Pinheiros, Jardim Paulistano, Paraíso), com o campo `area` novo nos dados. | Decidido |
| D15 | Desktop aplica na hora; mobile abre folha inferior com “Mostrar N restaurantes”. | Decidido |
| D16 | Filtros na URL, com `history.replaceState`. | Decidido |
| D17 | Quatro mensagens de sistema; `role="alert"` só no erro. | Decidido |
| D18 | Tokens `success`, `warning`, `info` e `scrim`, só para mensagens e a folha de filtros. | Decidido |
| D19 | Faixa da frase destacada na altura toda da expressão (conserto do portão 3 da Rodada D). | Decidido |
| D20 | O Desfazer da remoção do roteiro (D8) continua sem desenho e fica fora da Rodada E. | Decidido |
| D21 | O portão 3 revisa só o novo e o alterado, em até 4 lotes. | Decidido |

## Critérios de lançamento

A v2.1 pode ser publicada quando todos estes itens estiverem verificados, com evidência:

1. Todos os requisitos Must atendidos, e os da v2.0 continuam passando.
2. As metas da seção Resumo atingidas na página de entrada com os filtros.
3. As quatro combinações de tema e idioma revisadas em 1440×900 e 390×844 nas telas `e-01` a `e-07`.
4. Os estados dos frames `states`, `d-components` e `components · feedback` conferidos no navegador.
5. O fluxo de filtros executado: Japanese + `$$$` mostra Kan Suke e Kuro; somar Pinheiros leva ao estado sem resultado; Limpar mostra o toast; Desfazer volta aos 2; recarregar a URL mantém os filtros. Nos dois idiomas.
6. O fluxo do roteiro da v2.0 executado de novo, com a mensagem de sucesso no PDF pronto e a de erro forçando uma falha.
7. Com o armazenamento bloqueado no navegador, o banner de aviso aparece, fecha e não volta na mesma aba.
8. Todos os assets passando no `lp-assets.mjs check`, sem exceções aceitas.
9. O portão 3 cobre só o novo e o alterado: telas `e-01` a `e-07`, RF-29 a RF-38, os tokens novos e as linhas mudadas (RF-02, RF-22, RF-25), em até 4 lotes do `lp-capture`.
10. A versão “run-e” salva no Figma e citada no cabeçalho.

## Mudanças em relação à v1.1

| Item | v1.1 | v2.0 |
| --- | --- | --- |
| Produto | Landing page de curadoria | Curadoria com roteiro e PDF (OBJ-05, RF-18 a RF-28) |
| Fontes da verdade visual | Quatro frames da página `run-c` | Os mesmos, mais seis telas e os componentes da página `run-d` |
| Arquitetura | Scripts sem framework | Web Components em Light DOM (RNF-09) e Navigation API, com History API como alternativa (RNF-10) |
| Botão de pausa | Descrição curta (Q2) | Especificação completa (RD-14) |
| Brilho de foco | “drop-shadow” com espalhamento | `box-shadow`; o `drop-shadow()` não aceita espalhamento |
| Desfoques | “O único desfoque é o da navegação” | Navegação 4px e botão de pausa 8px |
| Superfície escura | “do referencial” | #0A0A0A |
| Cores | Sem cor de erro | Token `danger` (D1) |
| Dados | Fonte só no JSON de exemplo | `sourceUrl` de cada restaurante na tabela |
| Crédito do Picchi | Erica Mayumi | Erika Mayumi |
| Copy em português | Proposta | Revisado na Rodada C, mais as chaves do roteiro |
| Assets | Lista só na memória da rodada | Tabela com tamanhos mínimos; manifesto `.lp/assets.md` |
| Metas | LCP 3 s, CLS 0,25, INP 300 ms | LCP 2,5 s, CLS 0,1, INP 200 ms, Lighthouse ≥ 95 (D9) |
| Ordem de tabulação do card | Card, depois o link Site | Botão de adicionar, card, link Site |

### Da v2.0 para a v2.1

| Item | v2.0 | v2.1 |
| --- | --- | --- |
| Produto | Curadoria com roteiro e PDF | Mais filtros (RF-29 a RF-34) e mensagens de sistema (RF-35 a RF-38) |
| Fontes da verdade visual | Páginas `run-c` e `run-d` | Mais `run-e` e `design-system` |
| Cores | Token `danger` | Mais `success`, `warning`, `info` e `scrim` |
| Faixa de “Land of Drizzle” | Metade da altura | Altura toda (D19) |
| Sem `localStorage` | Sem mensagem | Banner de aviso (RF-36) |
| PDF pronto e erro | Texto solto | `status-message` success e danger (RF-37, RF-38) |
| Dados | Sem bairro | Campo `area` |
| Harness | 0.3.0 | 0.4.0 |
| Portão 3 | Todos os itens visuais | Só o novo e o alterado (D21) |

## Antes da Rodada E

- [ ] Aprovar a v2.1 e trocar o status no cabeçalho.
- [ ] Salvar a versão “run-e” no Figma e preencher o version-id no cabeçalho.
- [ ] Exportar este PRD para `docs/prd.md`, guardando o atual como `docs/prd-v2.0.md`.
- [ ] Conferir a tabela de `area` contra os endereços.
- [ ] Revisar o português das chaves novas.
- [ ] Instalar o harness 0.4.0 no projeto e passar o `lp-preflight` com saída 0.
- [ ] Definir a data da entrada de changelog da v2.1.
