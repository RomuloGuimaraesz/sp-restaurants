# PRD · SP Restaurants v1.1

| Campo | Valor |
| --- | --- |
| Produto | SP Restaurants: curadoria de 10 restaurantes estrelados de São Paulo |
| Versão do documento | 1.1 |
| Data | 2026-12-18 |
| Responsável | Rômulo Guimarães |
| Status | Aprovado para a Rodada C |
| Figma | [codex-sp-restaurants](https://www.figma.com/design/YYi7erNfKFEGI7jPCSJuXR/codex-sp-restaurants), página `run-c`, versão salva "run-c" (18/12/2026, [version-id 2434409196452920712](https://www.figma.com/design/YYi7erNfKFEGI7jPCSJuXR/codex-sp-restaurants?version-id=2434409196452920712&node-id=8794-9)) |
| Versão anterior | `prd-v1.0.md` (2026-12-13) |
| Leitores | Humanos do projeto, `lp-build` e `lp-review` |

---

## Divisão das fontes

Este PRD manda em conteúdo, dados e comportamento. O Figma manda em layout e aparência. O referencial de design vale onde nenhum dos dois define algo.

### Decisões registradas

| ID | Questão | Decisão |
| --- | --- | --- |
| Q1 | Qual é o H1 em português? O Figma só tem a versão em inglês. | “Os 10 restaurantes estrelados do Guia Michelin na Terra da Garoa”, com a faixa vermelha da marca atrás de “Terra da Garoa”. |
| Q2 | O vídeo do header precisa de um botão de pausa (WCAG 2.2.2), e ele não está desenhado. | Botão de 24×24px no canto inferior direito do header, ícone em #A1A1A1, foco #6677CC. Não está desenhado no Figma; segue esta descrição. |
| Q3 | Qual o domínio e a URL base? | https://romuloguimaraesz.github.io/sp-restaurants/ — o site fica na pasta site/ e é publicado por GitHub Actions |
| Q4 | A assinatura do rodapé da v1.0 (“Feito com muito carinho…”) continua? O Figma não tem. | Sai, seguindo o Figma. |
| Q5 | Como a linha de changelog do rodapé se comporta? O Figma mostra “Change log: \[\]”. | Mostra a entrada mais recente (data e uma linha). |
| Q6 | Há autorização de uso das 10 fotos? | Sem autorização registrada, o ônus foi assumido, todo card contém a foto com autoria/nome do fotógrafo. |
| Q7 | As larguras entre 390 e 1440px não estão desenhadas. | Seguir RD-07. |

## Resumo e objetivos

SP Restaurants é uma landing page de curadoria: os 10 restaurantes estrelados de São Paulo escolhidos pelo autor (Rômulo Guimarães), organizados por número de estrelas. “Top 10” é uma escolha pessoal, não um ranking nem a seleção completa do Guia Michelin.

A identidade geral do projeto é a de uma galeria high-end: fundo preto, fotografia como protagonista, vídeo de efeito de garoa no header, um único acento vermelho (Brand’s identity) e informação revelada aos poucos (progressive disclosure).

| ID | Objetivo |
| --- | --- |
| OBJ-01 | Apresentar os 10 restaurantes escolhidos, com o número de estrelas correto na edição 2026 do Guia MICHELIN. |
| OBJ-02 | Funcionar igualmente bem em inglês (padrão) e português. |
| OBJ-03 | Reproduzir o design do Figma com fidelidade, no padrão de produtos premium de tecnologia (Apple, Vercel, Neon etc). |
| OBJ-04 | Ser legível por agentes de IA, com uma versão em texto da seleção. |

### Metas de lançamento

A v1.1 não coleta dados de uso. O sucesso é medido por portões de qualidade no lançamento. Estas metas são o ponto de partida: cada melhoria de desempenho nas próximas versões entra no changelog.

| Métrica | Meta |
| --- | --- |
| Largest Contentful Paint (mobile, 4G simulado) | ≤ 3 s |
| Cumulative Layout Shift | ≤ 0,25 |
| Interaction to Next Paint | ≤ 300 ms |
| Violações críticas ou sérias em teste automático de acessibilidade | 0 |
| Combinações tema × idioma aprovadas na revisão visual | 4 de 4 |
| Restaurantes com dados conferidos contra a fonte oficial | 10 de 10 |

## Escopo e fontes da verdade

Uma página, em inglês e português, com temas escuro e claro, construída a partir de três frames do Figma como fontes da verdade dos requisitos visuais.

### Dentro

- Os 10 restaurantes da seção Conteúdo, em três níveis de estrela.
- Inglês (padrão) e português.
- Temas escuro (padrão) e claro, com seletor no rodapé da página.
- Vídeo de fundo no header com botão de pausa no canto inferior direito.
- Versão para agentes (`/llms.txt` e `/restaurants.json`).
- HTML semântico, SEO básico e dados estruturados.

### Fora

- Os outros estrelados de São Paulo: Kanoe, Kazuo, Kinoshita, Oizumi Sushi, Ryo Gastronomia, Tangará Jean-Georges e Huto.
- Restaurantes do Rio de Janeiro, Bib Gourmand e recomendados sem estrela.
- Reservas, mapas, avaliações, contas de usuário ou backend.
- Analytics, cookies e qualquer script de terceiros.
- Páginas individuais por restaurante.

### Fontes da verdade

| Fonte | Manda em | Onde |
| --- | --- | --- |
| Este PRD | Conteúdo, dados, comportamento, acessibilidade, desempenho | Este documento |
| `page-desktop-dark` | Layout e aparência no desktop (1440px), tema escuro | Figma `codex-sp-restaurants`, página `run-c`, nó 8794:11 |
| `page-desktop-light` | Layout e aparência no desktop (1440px), tema claro | Mesmo arquivo, nó 8875:2 |
| `page-mobile-dark` | Layout e aparência no mobile (390px), tema escuro | Mesmo arquivo, nó 8812:2 |
| `states` | Estados de interação e tokens de cor | Mesmo arquivo, nó 8816:2 |
| Referencial de design | Tudo o que nenhum dos anteriores define | Documento do projeto |

Versão do Figma usada nesta revisão: “run-c”, salva em 18/12/2026 (version-id 2434409196452920712).

Não desenhados no Figma, e por isso definidos aqui ou no referencial: o tema claro no mobile (usa os tokens do desktop claro), a versão em português (copy deck), as larguras entre 390 e 1440px (RD-07) e o botão de pausa do vídeo (Q2).

## Conteúdo

A página mostra 10 restaurantes da edição 2026 do Guia MICHELIN São Paulo, anunciada em 13/04/2026. As estrelas de cada um precisam ser conferidas em guide.michelin.com antes do lançamento.

Todos os dados foram conferidos em 18/12/2026.

| Estrelas | Restaurante | Cozinha (en · pt-BR) | Preço | Site | Endereço | Crédito da foto | Dados |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | Evvai | Modern · Moderna | `$$$$` | <https://www.evvai.com.br/> | Rua Joaquim Antunes 108, São Paulo, 05415-000, Brasil | Tadeu Brunelli | Conferido |
| 3 | Tuju | Creative · Criativa | `$$$$` | <https://www.tuju.com.br/> | Rua Frei Galvão, 135, São Paulo, 01454-060, Brasil | Rubens Kato | Conferido |
| 2 | D.O.M. | Creative · Criativa | `$$$$` | <https://domrestaurante.com.br/> | Rua Barão de Capanema 549, São Paulo, 01411-011, Brasil | Sergio Coimbra | Conferido |
| 1 | Fame Osteria | Italian · Italiana | `$$$$` | <https://www.instagram.com/fame_osteria/> | Rua Oscar Freire 216, São Paulo, 01426-001, Brasil | Tadeu Brunelli | Conferido |
| 1 | Jun Sakamoto | Japanese · Japonesa | `$$$$` | <https://www.junsakamoto.com.br/> | Rua Lisboa 55, São Paulo, 05413-000, Brasil | Rodrigo Sacramento | Conferido |
| 1 | Kan Suke | Japanese · Japonesa | `$$$` | - | Rua Manoel da Nóbrega 76 - Loja 12, São Paulo, 01401-000, Brasil | Guia MICHELIN | Conferido |
| 1 | Kuro | Japanese · Japonesa | `$$$` | <https://kuroeshiro.com.br/> | Rua Padre João Manuel 712, São Paulo, 01411-000, Brasil | Nani Rodrigues | Conferido |
| 1 | Maní | Creative · Criativa | `$$$` | <https://www.restaurantemani.com.br/> | Rua Joaquim Antunes 210, São Paulo, 05415-000, Brasil | Juliana Primon | Conferido |
| 1 | Murakami | Japanese · Japonesa | `$$$$` | <https://www.murakamimu.com/> | Alameda Lorena 1186, São Paulo, 01424-004, Brasil | Estúdio Mió | Conferido |
| 1 | Picchi | Italian · Italiana | `$$$$` | <https://restaurantepicchi.com.br/> | Rua Oscar Freire 533, São Paulo, 01426-001, Brasil | Erica Mayumi | Conferido |

A ordem dentro de cada nível é a do Figma (Ordem alfabética). O nome oficial do D.O.M. tem ponto final.

### Regras dos dados

- Todos os dados ficam em `content/restaurants.json`. Nenhum componente tem nome, estrela ou texto de restaurante escrito no código.
- O preço aparece como símbolos, de `$` a `$$$$`, e é lido por leitor de tela como “Price: 4 of 4” / “Preço: 4 de 4”.
- Cada foto tem texto alternativo em inglês e português, descrevendo o prato.
- A data da conferência fica registrada no arquivo.

```json
{
  "edition": "Guia MICHELIN São Paulo 2026",
  "editionDate": "2026-04-13",
  "verifiedAt": "2026-12-18",
  "restaurants": [
    {
      "id": "fame-osteria",
      "name": "Fame Osteria",
      "stars": 1,
      "order": 1,
      "cuisine": { "en": "Italian", "pt-BR": "Italiana" },
      "priceLevel": 4,
      "website": "https://www.instagram.com/fame_osteria/",
      "address": "Rua Oscar Freire 216, São Paulo, 01426-001, Brasil",
      "image": {
        "src": "images/fame-osteria.jpg",
        "alt": { "en": "…", "pt-BR": "…" },
        "credit": "Tadeu Brunelli",
        "licensed": false
      },
      "sourceUrl": "https://guide.michelin.com/br/pt_BR/sao-paulo-region/sao-paulo/restaurant/fame-osteria"
    }
  ]
}
```

Campos obrigatórios: `id`, `name`, `stars` e `order`. Os outros podem ser `null`, e a interface precisa funcionar sem eles (RF-12).

## Requisitos funcionais

**Must** é obrigatório para o lançamento; **Should** entra se não comprometer nenhum Must. Os IDs da v1.0 foram mantidos; RF-03 foi removido.

| ID | Prioridade | Requisito | Critério de aceite |
| --- | --- | --- | --- |
| RF-01 | Must | O H1 é a frase que diz o que a página é, não o logotipo. | Um único `h1` por idioma, com o texto do copy deck. O logotipo “Restaurants” não é o `h1`. |
| RF-02 | Must | A expressão “Land of Drizzle” / “Terra da Garoa” recebe o traço de destaque vermelho. | Destaque só nessa expressão, como faixa na cor de acento da marca, fundo atrás da expressão inteira (o traço tem metade da altura da expressão). |
| RF-04 | Must | A navegação por nível (3, 2 e 1 estrela) fica fixa no topo ao rolar e indica o nível visível. | Continua visível ao rolar, com o desfoque de fundo do Figma. O nível visível usa o estado selected do frame states. Clicar ou ativar pelo teclado leva à seção. |
| RF-05 | Must | O nível de 3 estrelas é um carrossel de cards na largura toda do conteúdo (1312px vs 328px). | Um card por vez na viewport, com o seguinte aparecendo 48px na borda direita. Botão Próximo sobre o gradiente colado na borda direita. Funciona com 1 a 4 restaurantes sem mudar código. |
| RF-06 | Must | O nível de 2 estrelas mostra o card na largura toda do conteúdo (1312px vs 328px). | Com 1 restaurante, sem carrossel e sem seta. Com 2 ou mais, vira carrossel como o RF-05. |
| RF-07 | Must | O nível de 1 estrela é um carrossel de cards (426.6px vs 328px). | Três cards sempre visíveis no desktop e um no mobile, com o seguinte aparecendo 48px na borda direita. Avança por página: de 3 em 3 no desktop (cards 1–3, 4–6 e 5–7; a última página alinha à direita) e de 1 em 1 no mobile. Botão Próximo sobre o gradiente colado na borda direita; Anterior surge após o primeiro avanço. Setas do teclado e gesto de deslizar. Não avança sozinho. A posição (“1 de 3” no desktop) é anunciada para leitores de tela. |
| RF-08 | Must | Cada card mostra foto, nome e cozinha; preço, site, endereço e crédito da foto aparecem como progressive disclosure. | Os detalhes aparecem no hover, no foco do card e no foco do link Site. Ordem de tabulação: o card, depois o link do Site. Em telas de toque, o primeiro toque revela os detalhes, e o link Site fica tocável a seguir. O link abre em nova aba, com `rel="noopener"` e rótulo acessível “Site de {nome}, abre em nova aba”. |
| RF-09 | Must | A página existe em inglês (padrão) e português. | `/` em inglês e `/pt/` em português. `lang` correto no `<html>` e `hreflang` cruzado. Todo texto vem de arquivos de tradução. |
| RF-10 | Must | A página tem temas escuro e claro. | Escuro por padrão. O seletor no rodapé oferece System, Dark e Light (nessa ordem); System segue `prefers-color-scheme`. Na primeira visita, Dark aparece como a opção atual. A escolha persiste entre visitas. Sem flash do tema errado ao carregar. |
| RF-11 | Must | O rodapé reúne seletor de idioma, seletor de tema, aviso de não afiliação e a linha de changelog. | Itens na ordem do Figma, nos dois idiomas. Cada opção dos seletores é um botão próprio. |
| RF-12 | Must | Restaurantes sem foto ou com dados incompletos não quebram o layout. | Sem foto, ou com erro ao carregar: card tipográfico com nome e cozinha, na mesma altura. Campo `null`: o item correspondente não aparece. |
| RF-13 | Must | Os dados vêm de um único arquivo. | Mudar uma estrela em `content/restaurants.json` move o restaurante de nível e atualiza a versão para agentes e os dados estruturados, sem tocar em componentes. |
| RF-16 | Must | O header tem um vídeo de efeito de garoa ao fundo. | Sem áudio, em loop, `muted` e `playsinline`. Decorativo é anunciado como “Vídeo de efeito de garoa” para leitores de tela. Tem botão de pausa (Q2). Com `prefers-reduced-motion` ou `Save-Data`, mostra só o quadro estático. |
| RF-17 | Must | O rodapé tem uma linha de changelog. | Comportamento conforme Q5. Os dados vêm de `content/changelog.json`. |
| RF-14 | Should | Uma versão em texto atende agentes de IA. | `/llms.txt` descreve a página e aponta para `/restaurants.json`, que segue o modelo da seção Conteúdo. |
| RF-15 | Should | A página tem metadados de busca e compartilhamento. | Título e descrição por idioma, imagem Open Graph e dados estruturados schema.org `ItemList` de `Restaurant`. |

## Requisitos de design

O Figma define a aparência. Esta seção registra os tokens, a tipografia e as medidas que o construtor deve usar, e define o que o Figma não desenha.

### RD-01 · Tokens de cor

Tokens nomeados por função. Nenhuma cor escrita direto em componentes.

| Token | Escuro | Claro | Uso |
| --- | --- | --- | --- |
| `background` | #000000 | #FAFAFA | Fundo da página |
| `surface` | do referencial | #FFFFFF | Card sem foto (RF-12) |
| `text-primary` | #EDEDED | #171717 | Nomes, H1, número da navegação, opção atual dos seletores |
| `text-secondary` | #A1A1A1 | #4D4D4D | Cozinha, detalhes, rótulos, opções inativas, aviso, changelog |
| `border` | #FFFFFF a 7% | #000000 a 7% | Borda de 1px dos cards |
| `accent` | #B02525 | #B02525 | Faixa de “Land of Drizzle” e da aba selecionada. Nada mais. |
| `focus` | #6677CC | #6677CC | Contorno de foco com drop-shadow com x:0, y:0, blur:8, spread:4 e a mesma cor 25% de opacidade |

Texto sobre foto usa #EDEDED e #A1A1A1 nos dois temas, porque o gradiente atrás dele é sempre escuro. Nenhum texto usa #FFFFFF puro. O tema claro do desktop está desenhado em `page-desktop-light`; o mobile claro usa os mesmos tokens.

### RD-02 · Tipografia

Duas famílias, hospedadas junto com o site: Ubuntu e Figtree.

| Uso | Fonte | Tamanho | Peso |
| --- | --- | --- | --- |
| Logotipo “Restaurants” | Ubuntu | 32px | Bold, gradiente de branco 100% a 5% |
| H1 | Ubuntu | 20px | Regular; “Land of Drizzle“ com destaque em Bold |
| Navegação | Figtree | 14px | Número Bold, rótulo Medium |
| Nome no card | Ubuntu | 24px | Bold |
| Cozinha e detalhes | Figtree | 16px | Regular |
| Crédito da foto | Figtree | 12px | Regular |
| Rodapé | Ubuntu | 16px | Regular; opção atual em Bold sublinhada |

### RD-07 · Grid e medidas

| Medida | Desktop (1440px) | Mobile (390px) |
| --- | --- | --- |
| Margem horizontal | 64px | 16px |
| Margem vertical | 16px | 16px |
| Largura do conteúdo | 1312px | 358px |
| Altura do header | 328px, navegação de 49px na base | 328px, navegação de 49px na base |
| Altura dos cards | 328px | 328px |
| Largura dos cards de carrossel | 1312px (3 estrelas), 426.6px (1 estrela) | 310px |
| Espaço entre blocos e entre cards | 16px | 16px |
| Recuo do texto dentro do card e do rodapé | 48px | 16px |
| Card seguinte visível no carrossel | 48px | 48px |

Entre 390 e 1440px (não desenhado): o conteúdo tem no máximo 1312px e fica centralizado; a margem horizontal cresce de 16 a 64px. O carrossel de 1 estrela mostra 1 card abaixo de 640px, 2 entre 640 e 1023px e 3 a partir de 1024px, sempre com 48px do seguinte visíveis.

### Outros requisitos de design

| ID | Requisito | Critério de aceite |
| --- | --- | --- |
| RD-08 | O texto do card fica sobre um gradiente diagonal preto. | Gradiente exatamente como no Figma. Paradas de 25%, 50% e 70% de preto. O contraste do texto segue a exceção da seção Acessibilidade. |
| RD-10 | Formas. | Cantos retos e bordas de 1px. O único desfoque é o da navegação. Sem outras sombras além do brilho de foco e da sombra da seta. |
| RD-11 | O vídeo do header é decoração. | Não atrapalha a leitura do logotipo e do H1. |
| RD-12 | Movimento. | Só em mudanças de estado, de 150 a 300ms, como no frame states. Com `prefers-reduced-motion`, as transições somem e as mudanças ficam. |
| RD-13 | Rótulos que crescem. | Nenhum botão, aba ou rótulo tem largura fixa. Os textos funcionam em inglês e português, sem corte, de 360 a 1920px. |

## Estados de interação

O frame `states` do Figma é a referência visual; a tabela resume o que muda em cada elemento. Todo foco usa o token `focus`: contorno de #6677CC e drop-shadow com as propriedades ja descritas de blur, spread e opacidade.

| Elemento | Padrão | Hover | Selecionado ou ativo | Foco do teclado |
| --- | --- | --- | --- | --- |
| Aba da navegação | Número #EDEDED, rótulo #A1A1A1 | Rótulo #EDEDED, 150ms | Ambos #EDEDED, linha inferior de 1px #EDEDED, faixa de 5px na cor de acento centralizada verticalmentesob a borda | Contorno de 4px |
| Card | Borda a 7%, detalhes e crédito ocultos | Borda a 25%, foto em escala 1,03, detalhes e crédito aparecem, 300ms | Toque: detalhes e crédito aparecem | Contorno de 4px no card, detalhes visíveis |
| Link Site no card | Sublinhado, #A1A1A1 | — | — | Contorno de 2px no link; o card mantém os detalhes (`:focus-within`) |
| Seta do carrossel | Gradiente preto 25% a 0%, seta de 1.5px #EDEDED | Seta #EDEDED, anda 4px para a direita, 200ms | Último card: Próximo some; Anterior aparece espelhado à esquerda após o primeiro avanço | Contorno de 4px |
| Opção dos seletores do rodapé | Atual #EDEDED, Bold e sublinhada; demais #A1A1A1 | Opção inativa vira #EDEDED, sem sublinhado, 150ms | — | Contorno de 2px na opção |

### Ordem de tabulação

1. Link “Skip to content” (visível só com foco)
2. Botão de pausa do vídeo (Q2)
3. Abas da navegação: 3, 2 e 1 estrela
4. Em cada card, na ordem da página: o card, depois o link Site
5. Setas de cada carrossel, depois dos cards dele
6. Opções de idioma, depois as de tema

No mobile não há hover. Tudo o que o hover revela aparece com um toque no card, e um toque fora fecha.

## Acessibilidade

A página atende WCAG 2.2 AA, com zero violações críticas ou sérias em teste automático. Todas as cores dos tokens passam nos limites, calculadas pela fórmula da WCAG. Exceção aceita pelo autor na v1.1: texto sobre foto, descrito abaixo da tabela.

| Par | Contraste | Limite |
| --- | --- | --- |
| `text-primary` #EDEDED sobre preto | 17,9:1 | 4,5:1 |
| `text-secondary` #A1A1A1 sobre preto | 8,1:1 | 4,5:1 |
| #A1A1A1 sobre foto branca com 70% de preto (pior caso do card) | 3,3:1 (exceção aceita) | 4,5:1 |
| #EDEDED sobre o vermelho do destaque | 5,7:1 | 4,5:1 |
| `accent` #B02525 sobre preto (sublinhados) | 3,1:1 | 3:1 |
| `focus` #6677CC sobre preto | 5,1:1 | 3:1 |
| `focus` #6677CC sobre #FAFAFA (tema claro) | 4,0:1 | 3:1 |
| `text-primary` #171717 sobre #FAFAFA | 17,2:1 | 4,5:1 |
| `text-secondary` #4D4D4D sobre #FAFAFA | 8,1:1 | 4,5:1 |

O sublinhado vermelho sobre preto fica perto do limite. Se a cor mudar, o novo valor precisa de ao menos 3:1 sobre o fundo.

**Exceção aceita: texto sobre foto.** O gradiente do card vai de 25% a 70% de preto, como no Figma, e atrás do texto fica entre 50% e 70%. Em fotos claras, a cozinha em #A1A1A1 pode cair abaixo de 4,5:1: cerca de 3,3:1 com 70% e 1,8:1 com 50%. O autor aceitou esse risco na v1.1 em favor do design. A revisão registra o caso, mas não reprova por ele; a correção fica para uma próxima versão e entra no changelog.

### Requisitos

- Link “Skip to content” / “Pular para o conteúdo” como primeiro foco.
- Títulos em ordem: um `h1`, um `h2` por nível de estrela, um `h3` por restaurante.
- Navegação completa por teclado, incluindo carrosséis, cards, links e seletores, na ordem da seção Estados.
- Estrelas anunciadas por extenso (“3 MICHELIN stars”), preço como “Price: 4 of 4”.
- Área de toque de ao menos 24×24px no link Site, nas opções do rodapé e nas setas, mesmo quando o texto é menor (critério 2.5.8).
- O vídeo do header pode ser pausado (critério 2.2.2, questão Q2).
- Detalhes que aparecem no hover também aparecem no foco e no toque, e não somem enquanto o ponteiro ou o foco estão sobre eles (critério 1.4.13).
- Fotos com texto alternativo em inglês e português. Os gradientes são ocultos para leitores de tela.

## Requisitos técnicos e de desempenho

| ID | Requisito | Critério de aceite |
| --- | --- | --- |
| RNF-01 | Desempenho | LCP ≤ 3 s, CLS ≤ 0,25 e INP ≤ 300 ms no mobile com 4G simulado. Fotos em AVIF ou WebP com `srcset`. Só a primeira foto visível carrega com prioridade; as demais, sob demanda. Dimensões reservadas para evitar deslocamento. |
| RNF-01a | Vídeo do header | O vídeo não é o elemento de LCP: uma capa estática (`poster`) aparece primeiro, e o vídeo carrega depois. Arquivo de até 1,5 MB, sem áudio, em MP4. |
| RNF-02 | Acessibilidade | Conforme a seção Acessibilidade. |
| RNF-03 | Compatibilidade | Duas últimas versões de Chrome, Edge, Firefox e Safari, e Safari no iOS 17 ou superior. Larguras de 360 a 1920px. |
| RNF-04 | Entrega | Site estático, sem backend, publicado no GitHub Pages (Q3). Tudo vanilla web standards (HTML, CSS e JS). |
| RNF-05 | Sem terceiros | Nenhum script, fonte ou recurso carregado de outros domínios. Ubuntu e Figtree hospedadas junto com o site, só com os pesos usados. |
| RNF-06 | Privacidade | Nenhum cookie, dado pessoal ou analytics. A preferência de tema fica no armazenamento local do navegador. |
| RNF-07 | Marca e direitos | Sem logotipo nem símbolo de estrela oficial do Guia MICHELIN; estrelas como número e texto. Aviso de não afiliação no rodapé. Toda foto tem crédito (Q6). |

### Copy deck

Todo texto de interface vem desta tabela. O inglês segue o Figma; o português é proposta até a revisão.

| Chave | en | pt-BR |
| --- | --- | --- |
| `brand` | Restaurants | Restaurants |
| `hero.h1` | Top 10 Michelin-starred restaurants in the {highlight}Land of Drizzle{/highlight} | Os 10 restaurantes estrelados do Guia Michelin na {highlight}Terra da Garoa{/highlight} |
| `tiers.three` | 3 Stars | 3 Estrelas |
| `tiers.two` | 2 Stars | 2 Estrelas |
| `tiers.one` | 1 Star | 1 Estrela |
| `card.website` | Site | Site |
| `card.website.sr` | {name} website, opens in a new tab | Site de {name}, abre em nova aba |
| `card.price.sr` | Price: {n} of 4 | Preço: {n} de 4 |
| `card.credit` | Photo: {credit} | Foto: {credit} |
| `card.stars.sr` | {n} MICHELIN stars / 1 MICHELIN star | {n} estrelas MICHELIN / 1 estrela MICHELIN |
| `carousel.prev` | Previous | Anterior |
| `carousel.next` | Next | Próximo |
| `carousel.position.sr` | {i} of {total} | {i} de {total} |
| `video.pause` / `video.play` | Pause background video / Play background video | Pausar vídeo de fundo / Reproduzir vídeo de fundo |
| `a11y.skip` | Skip to content | Pular para o conteúdo |
| `footer.language` | English · Português | English · Português |
| `footer.theme` | System · Dark · Light | Sistema · Escuro · Claro |
| `footer.disclaimer` | This is an independent project, with no affiliation to Michelin. MICHELIN is a trademark of its owners. | Este é um projeto independente, sem afiliação com a Michelin. MICHELIN é marca de seus titulares. |
| `footer.changelog` | Change log: {entry} | Change log: {entry} |
| `meta.title` | Top 10 Michelin-starred restaurants in São Paulo · Land of Drizzle | Os 10 restaurantes estrelados de São Paulo · Terra da Garoa |
| `meta.description` | A personal selection of 10 São Paulo restaurants with MICHELIN stars in the 2026 Guide. | Uma seleção pessoal de 10 restaurantes de São Paulo com estrelas no Guia MICHELIN 2026. |

## Critérios de lançamento

A v1.1 pode ser publicada quando todos estes itens estiverem verificados, com evidência:

1. Todos os requisitos Must atendidos.
2. As metas da seção Resumo e objetivos atingidas.
3. As quatro combinações de tema e idioma revisadas em 1440×900 e 390×844, contra os frames do Figma.
4. Os estados do frame `states` conferidos no navegador: hover, foco, toque e seleção.
5. Os 10 restaurantes com dados conferidos e data registrada em `content/restaurants.json`.
6. As questões Q1 a Q7 respondidas ou com decisão registrada.

## Mudanças em relação à v1.0

Todas as mudanças abaixo são decisões do autor, tomadas ao desenhar o Figma em dezembro de 2026.

| Item | v1.0 | v1.1 |
| --- | --- | --- |
| Fonte da verdade visual | Este PRD e o referencial (sem Figma) | Figma: `page-desktop-dark`, `page-desktop-light`, `page-mobile-dark` e `states` |
| Seleção | Todos os 16 estrelados (OBJ-01) | Curadoria de 10, chamada “Top 10” |
| Idioma padrão | Português em `/` (RF-09) | Inglês em `/`, português em `/pt/` |
| Fotos | Sem fotos até haver autorização (Q2 antiga) | Fotos em todos os cards; o autor assume o risco. |
| Header | Textura pontilhada estática (RD-11) | Vídeo de garoa, com botão de pausa (RF-16) |
| Tipografia | A definir (Q4 antiga) | Ubuntu e Figtree |
| H1 | 56 a 72px no desktop (RD-05) | 20px, como no Figma |
| Destaque vermelho | Fundo #DF1313 atrás da expressão | Faixa #B02525 5px, também usado na aba selecionada |
| Linha de fonte do Guia | Must, perto da navegação (RF-03) | Removida |
| Contagem nas abas | Cada aba mostra o número de restaurantes (RF-04) | Sem contagem |
| 3 estrelas | Lado a lado no desktop (RF-05) | Carrossel na largura toda |
| Detalhes do card | Sempre visíveis em telas de toque (RF-08) | Aparecem com um toque; no teclado, foco no card e depois no link |
| Créditos das fotos | No rodapé | No card, aparecendo aos poucos |
| Foco | Não especificado | #6677CC com brilho a 25% |
| Navegação | Sem vidro nem desfoque (RD-10) | Desfoque de 8px na navegação fixa |
| Rodapé | Inclui assinatura | Linha de changelog; assinatura em aberto (Q4) |
| Tema padrão | Segue o sistema (RF-10) | Escuro; System, Dark e Light no seletor |
| Tema claro | Definido só no PRD (RD-03) | Desenhado no desktop (`page-desktop-light`) |
| H1 em português | Os melhores restaurantes da Terra da Garoa | Os 10 restaurantes estrelados do Guia Michelin na Terra da Garoa |
| Contraste sobre foto | AA em todo texto | Exceção aceita pelo autor (seção Acessibilidade) |
| Metas de desempenho | LCP 2,5 s, CLS 0,1, INP 200 ms | LCP 3 s, CLS 0,25, INP 300 ms, como ponto de partida |
| Carrossel de 1 estrela | Posição em texto visível (“1 / 5”) | Avança por página de 3; posição só para leitores de tela |
