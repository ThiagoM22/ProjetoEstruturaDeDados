# Guia por estrutura — design

- **Data:** 2026-12-22
- **Status:** aguardando aprovação
- **Substitui:** o Guia de página única (`guia.html`) descrito em `2026-12-22-guia-estruturas-design.md` e implementado no working tree (ainda sem commit). A implementação anterior serve de base para textos, tokens/CSS e testes de conteúdo, mas a superfície e o fluxo mudam.

## Decisões do usuário

- **Uma página por estrutura** (mais um hub de entrada do Guia).
- **Explicação com imagens e bem interativa**, usando a **abordagem A**: laboratório real com o interpretador do projeto (sem simulação).
- **Todos os exemplos da estrutura acessíveis na própria página**, com **miniplayer** no card e **“abrir o card”** para um player completo.
- **O Visualizador não dá mais acesso a exemplos**: só estruturas de dados a partir do código do usuário, para ele usar livremente.
- Imagens no vocabulário do design system atual (ilustrações/diagramas vetoriais autorais em SVG/HTML/CSS, sem rasters novos).

## Intenção e por quê

O aluno deve entender a estrutura antes de rodar código: uma página própria por estrutura concentra a explicação ilustrada, um laboratório onde ele mexe na estrutura e vê o desenho real responder, e todos os exemplos daquela estrutura — sem precisar procurar exemplos dentro da ferramenta.

O Visualizador deixa de ter catálogo de exemplos: quando o usuário quer aprender/entender, ele está no Guia; quando quer escrever e visualizar o próprio código, ele está no Visualizador, sem exemplo carregado e sem seletor de exemplos. A verdade do desenho continua igual: todo laboratório, miniplayer e player de exemplo executa `DSV.interpret` e desenha com `DSV.renderStructure`.

```
Landing ──► Hub do Guia (guia/index.html) ──► página da estrutura
                                                ├─ explicação ilustrada
                                                ├─ Experimente (laboratório real)
                                                └─ Exemplos (N): card com miniplayer
                                                     └─ Abrir exemplo → player completo (diálogo)
Visualizador ◄── uso livre: o usuário escreve/cola o próprio código, sem exemplos
```

## Objetivos

- Hub `guia/index.html` com as 5 estruturas e suas contagens.
- Uma página por estrutura: `guia/array.html`, `guia/pilha.html`, `guia/fila.html`, `guia/lista-encadeada.html`, `guia/arvore-binaria.html`.
- Cada página com: hero ilustrado, “O que é”, “Experimente” (laboratório real), “Como funciona”, “Como ler no desenho” (figura anotada interativa), “Erros comuns” e “Exemplos (N)” com todos os exemplos da estrutura.
- Cada exemplo tem um card com miniplayer real e ação “Abrir exemplo” que abre o player completo em diálogo, com código, desenho, explicação do passo e transporte.
- Visualizador sem exemplos: remove seletor, abas, prévia de exemplo, buffers por exemplo e deep link `?exemplo=`; editor livre com um único código persistido.
- Coerência total com o design system da Landing (Guia = superfície de leitura; one Dark Pro só em molduras de player, escopado como `.demo-window`).

## Não-objetivos

- Novos exemplos, novas estruturas ou alterações no interpretador, `js/views.js`, `js/anim.js` ou `js/examples.js`.
- Editor de código dentro das páginas do Guia; código executável editável no laboratório ou nos players.
- Backend, CMS, busca, autenticação ou imagens raster.
- Renomear rótulos do Visualizador (`FRONT`, `REAR`, `HEAD`, `TAIL`, `VALUE`, `NEXT`, `PREV`, `∅`, `← topo`, `base`).
- Alterar a demonstração interativa da Landing além do necessário para o novo fluxo (link de destino e CTA).

## Anti-objetivos (seria falha se)

- O laboratório, miniplayer ou player desenhar algo que não venha de um trace real do `DSV`.
- O Visualizador continuar com `#exampleSelect`, abas de exemplo, prévia inicial de exemplo ou aceitar `?exemplo=` abrindo exemplo.
- Algum dos 16 exemplos ficar inacessível ou aparecer na página de estrutura errada.
- A página de estrutura esconder conteúdo atrás de animação, depender de JS para a explicação/lista de exemplos, ou ter só texto sem imagens autorais.
- Exemplos/contagens divergirem de `js/examples.js` ou links internos quebrarem.
- O laboratório/player usar paleta ou aparência fora do design system (One Dark sem escopo, cores avulsas, sombra/glow decorativo).

## Restrições

- HTML/CSS/JS puro; runtime sem dependências novas; Vite como build multi-page (`vite.config.mjs` precisa listar as 6 páginas do Guia; remover `guia.html` da raiz).
- CSP do `vercel.json`: sem script inline (`script-src 'self'`).
- Páginas dentro de `guia/` usam caminhos relativos `../css/...`, `../js/...`, `../favicon.*`, `../index.html#...`, `../visualizador.html`.
- `js/examples.js` continua a fonte da verdade dos exemplos (16 ids, nomes, `estrutura`).
- O motor (`util`, `tokenizer`, `parser`, `interpreter`, `examples`, `anim`, `rough`, `views`) só é carregado nas páginas que precisam de lab/player (as 5 de estrutura); o hub não precisa dele.
- Acessibilidade: um `h1` por página, headings hierárquicos, controles com nome acessível, foco visível, diálogo com foco preso/retorno e `Esc`, explicações em `aria-live`, `prefers-reduced-motion`, 360px sem rolagem horizontal, axe sem violações críticas/sérias. A interação nunca é só hover.
- O usuário não quer commits/push; entrega na branch ativa.
- O design system atual vale: Landing/Guia usam canvas `#09090D`, Ocean `#35B8C8` como sinal contido, Geist Sans/Geist Mono, hairlines de 1px; One Dark Pro só dentro de molduras de visualizador escopadas.

## Caminhos considerados

- **Onde os exemplos rodam:** cards que abrem o Visualizador via `?exemplo=` × **embutidos na página (escolhido)**. O usuário pediu miniplayer + abrir card e que o Visualizador não dê acesso a exemplos; então os exemplos rodam na página de estrutura, em card com miniplayer e player completo em diálogo. O Visualizador fica só para código próprio.
- **Interação da explicação:** **A — laboratório real com o interpretador (escolhido)** × B — mini-simuladores próprios (duplicaria lógica/desenho e poderia divergir do app) × C — passo a passo curado sem operações livres (menos interativo). A escolhida reutiliza o motor real e o mesmo desenho do produto.
- **Imagens:** ilustrações/diagramas vetoriais autorais + desenhos reais dos players (escolhido, dentro do design system, sem rasters) × arte raster/fotografia (mudaria peso, identidade e política atual do projeto).

## Decisões (o como)

### 1. Mapa de páginas e URLs

| Página | Arquivo | `estrutura` (filtro em `examples.js`) | Exemplos |
|---|---|---|---|
| Hub do Guia | `guia/index.html` | — | — (5 cards, contagens) |
| Array | `guia/array.html` | `array` | 1: `meu-array` |
| Pilha | `guia/pilha.html` | `pilha` | 2: `pilha-array`, `pilha-classe` |
| Fila | `guia/fila.html` | `fila` | 4: `fila-array`, `fila-classe`, `fila-privada`, `fila-indices` |
| Lista encadeada | `guia/lista-encadeada.html` | `lista` | 3: `lista-encadeada`, `lista-simples`, `lista-dupla` |
| Árvore binária | `guia/arvore-binaria.html` | `arvore` | 6: `arvore-em-ordem`, `arvore-busca`, `arvore-bst`, `arvore-bst-remocao`, `arvore-simples`, `arvore-simples-remocao` |

- Remover `guia.html` da raiz (e sua entrada no Vite); atualizar todos os links do projeto.
- Âncoras por página: as seções fixas (`#o-que-e`, `#experimente`, `#como-funciona`, `#como-ler`, `#erros-comuns`, `#exemplos`) e um id por card de exemplo (`#exemplo-<id>`), permitindo deep link do rodapé/landing para um card específico.
- Ordem das estruturas = ordem dos cartões da Landing: Array → Pilha → Fila → Lista encadeada → Árvore binária. Pilha leva a marca “comece aqui”.

### 2. Anatomia da página de estrutura

Cabeçalho e rodapé copiados da Landing (mesmas classes de `home.css`, markup estático, hrefs relativos). Conteúdo:

1. **Trilha** `Início / Guia / <Estrutura>`.
2. **Hero** em duas colunas no desktop (texto + ilustração autoral): kicker mono (`Estrutura 02 · LIFO`), `h1` com o nome, lead de 1 frase, metadados mono (`2 exemplos · push/pop no topo · acesso ao topo O(1)`) e âncoras visíveis para `Experimente` e `Exemplos`.
3. **“Nesta página”** sticky (mesma mecânica de 196px/720px da página única atual) com as seções: O que é, Experimente, Como funciona, Como ler no desenho, Erros comuns, Exemplos.
4. **O que é** — definição em linguagem simples + analogia cotidiana + ilustração explicativa (placa vetorial no vocabulário `ea-*` da Landing).
5. **Experimente** — laboratório real (detalhado em 3).
6. **Como funciona** — invariante/regra, operações principais no vocabulário da matéria, custo em uma linha; explicar as variantes que existem nos exemplos (Array por índice × tamanho manual; Pilha array × classe; Fila array × classe × campos privados × índices; Lista simples × dupla; Árvore BST × simples).
7. **Como ler no desenho** — figura técnica anotada e interativa (detalhada em 4).
8. **Erros comuns** — 2–4 bullets curtos e concretos.
9. **Exemplos (N)** — todos os exemplos da estrutura (detalhado em 5), com os cards completos na ordem de `js/examples.js`.
10. **Navegação entre estruturas** — anterior/próxima + voltar ao Guia.
11. **Rodapé** da Landing (hrefs relativos; links de estrutura apontam para as páginas).

Conteúdo textual obrigatório por estrutura (rótulos reais do app, verificados em `js/views.js`/ajuda):

- **Array:** `#items`, `#tamanho`, células `tracejada` fora do tamanho lógico, `buraco` do `delete`, índice fixo, célula ativa.
- **Pilha:** `← topo`, `base`, `push`/`pop`, LIFO.
- **Fila:** `FRONT`, `REAR`, `#inicio`, `#fim`, janela viva `[#inicio, #fim)`, FIFO.
- **Lista encadeada:** `HEAD`, `TAIL`, `VALUE`, `NEXT`, `PREV`, `∅`, nó tracejado “fora da lista”.
- **Árvore binária:** `nó ativo`, `visitados`, vaga pontilhada, seta contextual, BST × árvore binária simples, pilha de chamadas nos percursos.

### 3. Laboratório real (“Experimente”, abordagem A)

Componente compartilhado nas 5 páginas. O visitante opera a estrutura com controles; cada operação **acrescenta uma instrução real** ao programa do laboratório. A página executa `DSV.interpret(programa)` a cada mudança, desenha com `DSV.renderStructure` (o mesmo renderizador do app, com animação FLIP, respeitando `prefers-reduced-motion`) e mostra a explicação real do passo (`DSV.explainStep`).

Interface do laboratório:

- **Palco** do desenho (moldura de visualizador escopada, ver design), com mensagem de estado inicial quando aplicável.
- **Controles** de operação com inputs e botões rotulados; Enter no input dispara a operação principal quando fizer sentido. Entradas inválidas (vazio/não numérico/índice fora do intervalo) mostram mensagem clara no próprio laboratório e não executam.
- **Código gerado** visível em painel mono (o programa acumulado, com a última instrução destacada) para conectar o gesto à instrução real.
- **Legenda do passo** (`aria-live="polite"`) com operação + frase real do `DSV.explainStep` + contagem de passos.
- **Desfazer** (remove a última operação e reexecuta) e **Limpar** (volta ao estado inicial semeado).
- Sem autoplay: o laboratório desenha o passo mais significativo da última operação (ex.: último passo com destaque/nó ativo, ou o passo final) e não inicia reprodução sozinho.

Operações por estrutura (estado inicial semeado entre parênteses):

| Estrutura | Programa-base | Controles |
|---|---|---|
| Array | `MeuArray` próprio e mínimo do lab (`this.items`, `this.tamanho`; métodos `adicionar(v)`, `inserirEm(i, v)`, `removerPorIndice(i)`, `buscar(v)` → índice ou -1) | valor + `Adicionar`, índice + valor + `Inserir em`, índice + `Remover por índice`, valor + `Buscar` (semente `[10, 20, 30]`) |
| Pilha | array `pilha` (`push`/`pop`) | valor + `Empilhar`, `Desempilhar` (semente `[10, 20]`; botão de desempilhar desabilita vazia) |
| Fila | array `fila` (`push`/`shift`) | valor + `Enfileirar` (aceita texto ou número), `Desenfileirar` (semente `['Ana', 'Bruno']`; desenfileirar desabilita vazia) |
| Lista encadeada | `No` (`valor`, `proximo`) + `Lista` própria e mínima (`this.inicio`; `inserirNoInicio(v)`, `inserirNoFim(v)`, `removerValor(v)`, `buscar(v)`) | valor + `Inserir no início`, valor + `Inserir no fim`, valor + `Remover valor`, valor + `Buscar` (semente `10, 20, 30`) |
| Árvore binária | `No` (`valor`, `esquerda`, `direita`) + `ArvoreBinaria` própria e mínima de busca (`this.raiz`; `inserir(v)`, `buscar(v)`, `remover(v)`) | valor + `Inserir`, valor + `Buscar`, valor + `Remover` (semente `50, 30, 70, 20, 40`) |

- Cada lab usa um **prelúdio autoral mínimo próprio** (não extraído literalmente de `js/examples.js`), simples o bastante para ser lido e didático; o programa real enviado ao `DSV.interpret` é `prelúdio + programa de uso`.
- O painel **“Código gerado”** mostra apenas o **programa de uso**: a declaração da estrutura (`const arr = new MeuArray();`, `const pilha = [];`…), as operações da semente e cada operação acrescentada, com a última instrução destacada. O prelúdio (classes `No`/`Lista`/`ArvoreBinaria`/`MeuArray`) fica fora do painel, prefixado apenas na chamada ao interpretador.
- O laboratório não expõe editor livre; ele é uma demonstração guiada por operações reais.
- Cada prelúdio/sequência do laboratório é JavaScript real interpretado por `DSV.interpret` e detectado por `DSV.chooseStructure` como a estrutura esperada; os testes verificam isso para a semente e para uma operação de cada botão.
- Implementação recomendada: um módulo `js/guia-lab.js` (ou equivalente no plano) com configuração por estrutura (prelúdio, wrapper de operação, semente, validação) e um controlador comum; reutilizar `DSV.interpret`, `DSV.renderStructure`, `DSV.explainStep`, `DSV.chooseStructure`, `DSV.buildOpsMap`, `DSV.computeVisitOrder` como em `js/home.js`.

### 4. Imagens e figuras interativas

- Cada página tem **duas placas ilustradas autorais**: (1) a **placa de analogia** fica no hero (coluna direita no desktop; no mobile, logo após o lead) e é a imagem de referência de “O que é” — não há uma terceira placa; (2) a **figura técnica interativa** de “Como ler no desenho”. O hub usa uma ilustração por card (pode reaproveitar ou adaptar as artes dos cartões da Landing).
- **Figura “Como ler no desenho” interativa:** SVG/HTML autoral com marcadores; uma lista de rótulos/termos reais (`← topo`, `base`, `FRONT`, `REAR`, `HEAD`…). Passar o mouse ou focar/selecionar um termo destaca a região equivalente na figura e mostra a explicação; funciona por clique/teclado (não depende de hover). Pode ser um grupo de botões (`aria-pressed`/estado) + figura com partes destacáveis; a legenda textual continua legível sem JS.
- Ilustrações editoriais seguem o vocabulário da Landing (placas escuras, malha técnica, Ocean contido, rótulos em Geist Mono, `aria-hidden` no que for decorativo); os **players reais** usam uma moldura escopada em One Dark Pro (mesmo mapeamento de tokens de `.demo-window`), com `css/estruturas.css` carregado nas páginas de estrutura.
- Nenhum raster novo; nada de fotografia/ilustração externa.

### 5. Exemplos: cards, miniplayer e “abrir o card”

Cada estrutura lista todos os seus exemplos como cards (grade de 1–2 colunas; em até 900px, uma coluna).

**Card (estado fechado):**
- Nome exato do exemplo (`js/examples.js`), metadados mono (ex.: `fila-indices.js`, com o id do exemplo) e a frase “o que observar”.
- **Miniplayer real**: palco compacto com o desenho do exemplo no passo de prévia (pausado, sem autoplay) e transporte mínimo: play/pause, passo anterior, próximo, contagem `N / M`. Inicializa sob demanda (IntersectionObserver) para não calcular todos os traces de uma vez; pausa ao sair da viewport/aba como a demo da Landing.
- Botão **“Abrir exemplo”** (alvo ≥ 44px) — única ação que abre o player completo. O restante do card (título, ilustração, texto) não é clicável, para não aninhar interativos com os botões do miniplayer. `id="exemplo-<id>"` no card para deep links.

**Player completo (“card aberto”):**
- Abre em `<dialog>` modal (padrão já usado no Visualizador), com título do exemplo, frase “o que observar” e botão fechar; `Esc` e clique no backdrop fecham; foco preso e devolvido ao botão que abriu; rolagem interna em telas baixas.
- Conteúdo: painel de código do exemplo (syntax highlighting e linha atual destacada, como na demo da Landing), palco do desenho (mesmo renderizador, animações FLIP), legenda do passo (operação + frase real), transporte completo: primeiro, anterior, play/pause, próximo, último, trilha de progresso, contagem e velocidade (0,5×–4×), mais o botão primário **“Executar”**.
- **Semântica de reprodução (diálogo):** abre **pausado** num passo de prévia com conteúdo (sem autoplay). **Executar** para e reinicia do passo 1, tocando. **Play/pause** do transporte continua do passo atual (se estiver no último passo, reinicia do passo 1). Primeiro/anterior/próximo/último e a trilha param a reprodução e vão ao passo escolhido. A velocidade (0,5×–4×) vale para a reprodução em andamento. Pausa ao sair da aba; `prefers-reduced-motion` respeitado.
- **Miniplayer:** abre pausado no passo de prévia; tem apenas anterior, play/pause, próximo e contagem `N / M`. Play/pause continua do passo atual (reinicia do passo 1 se estiver no último); não tem Executar, trilha nem velocidade. Pausa quando um diálogo abre e, ao fechar, continua do próprio passo.
- Um diálogo por vez; os miniplayers pausam quando um diálogo abre; ao fechar, o miniplayer permanece no passo em que estava (ou no passo atual do card).
- Reaproveitar padrões visuais/JS da demo da Landing (`js/home.js` como referência), em módulo próprio do Guia para não acoplar ao app; não modificar o comportamento da demo da Landing.

### 6. Visualizador sem exemplos

- Remover de `visualizador.html`: `#exampleSelect` e `#tabs` (e estilos/atalhos ligados a eles). O cabeçalho do Roteiro mantém as ações (Executar, Depurar, ampliar, recolher) e um rótulo simples de código.
- Remover de `js/app.js`: população de exemplos, `orderedExamples`, `loadExample`, `openTab`, `closeTab`, `renderTabs`, `applyDeepLink`, `previewFirstStructure`, buffers por exemplo (`edviz.buffers`), `edviz.example`, abas/`activeTab`; `main.js` deixa de importar `js/examples.js` (e o que só servia a exemplos).
- **Estado inicial e persistência:** editor único; o código do usuário é persistido em `edviz.code` (um buffer só). Na primeira carga após a mudança, se `edviz.code` não existir e houver `edviz.buffers`, migrar o buffer do último exemplo aberto (`edviz.example`) — ou o primeiro buffer disponível — para `edviz.code`; depois ignorar/limpar as chaves antigas. Sem código salvo: editor vazio com `placeholder` claro (“Escreva seu JavaScript aqui — Ctrl+Enter executa”) e estado vazio do palco orientando a escrever o código ou conhecer as estruturas no Guia (com link para `guia/index.html`).
- **`?exemplo=<id>`:** não abre exemplo. Se o id existir em `js/examples.js`, redirecionar (substituindo a URL) para a página da estrutura correspondente no Guia (`guia/<pagina>.html`); ids desconhecidos caem no editor normal. Mapa estático id→página em `js/app.js` (sem importar `examples.js` no Visualizador).
- **Guia no Visualizador:** o item do menu “Guia de estruturas” passa a apontar para `guia/index.html` (sem `GUIA` por exemplo/estrutura detectada); `updateGuiaLink`/`GUIA` saem. Título/aria coerentes.
- **Ajuda:** remover “Escolha um exemplo…” e referências a abas de exemplo; explicar que o Guia reúne explicações e exemplos, e que aqui o usuário escreve/cola o próprio código.
- **Landing:** ver 7.
- Sem mudanças no contrato de execução, inspetor, margem, workspace, pan/zoom, debug, etc.

### 7. Mudanças na Landing

- Header: “Guia” → `guia/index.html`; cartões do índice → páginas das 5 estruturas; texto do lead do índice ajustado.
- Hero: CTA “Começar pela pilha” → `guia/pilha.html`.
- Fecho: “Abrir o Visualizador” → `visualizador.html` (editor livre); “Ver os 16 exemplos” → `guia/index.html`.
- Demo interativa: o link `#demoOpen` (“Abrir no Visualizador”/`?exemplo=&passo=`) vira **“Ler sobre esta estrutura”** (ou “Entender no Guia”) apontando para a página da estrutura atual da demo; `js/home.js` atualiza href/rótulo conforme a estrutura selecionada e o `aria-label`. A demo em si continua como está.
- Rodapé: Produto → `visualizador.html`, `#como-funciona`, `guia/index.html` (“Guia de estruturas”); Estruturas → 5 páginas; Aprender → “Para a sala de aula” (`#sala`), “Busca em árvore” → `guia/arvore-binaria.html#exemplo-arvore-busca`, “Fila com índices” → `guia/fila.html#exemplo-fila-indices`.
- Cabeçalho/rodapé das páginas do Guia usam o mesmo CSS de `home.css`; hrefs relativos.

### 8. Design system e componentes

- **Guia (Read)** continua no sistema da Landing: canvas `#09090D`, Ocean para ação/foco/seleção/link ativo, Geist Sans na prosa, Geist Mono em código/índices/rótulos técnicos, hairlines, sem gradientes/glow/sombras decorativas.
- **Molduras de visualizador** (`.guia-viz` ou equivalente) em One Dark Pro com o mesmo bloco de tokens de `.demo-window`, carregando `css/estruturas.css`; usadas no laboratório, miniplayers e player em diálogo. Nada de One Dark fora dessas molduras.
- **Diálogo do player**: superfície `--viz-chrome` ou a definição escopada, raio 10px, borda, sombra de camada (mesma família do diálogo de ajuda do Visualizador), fundo escurecido; no celular vira folha de largura total com rolagem interna.
- **Botões/inputs**: reutilizar estilos de `.btn`/selects do Guia no sistema Ocean; alvos ≥ 36–44px; foco visível 2px; sem pílulas decorativas.
- **Movimento**: apenas animações reais do desenho (FLIP do renderizador), transições de estado de 140ms e a entrada sem esconder conteúdo; `prefers-reduced-motion` desliga transições/animações.

### 9. Arquitetura de arquivos (proposta)

Novos:
- `guia/index.html`, `guia/array.html`, `guia/pilha.html`, `guia/fila.html`, `guia/lista-encadeada.html`, `guia/arvore-binaria.html`
- `js/guia-lab.js` (laboratório real; configuração por estrutura + controlador)
- `js/guia-player.js` (player compartilhado: miniplayer + diálogo, trace sob demanda, transporte, code highlight)
- `css/guia.css` (estende a leitura atual; estilos do hub/páginas, lab, cards/miniplayer, diálogo, figura anotada; moldura `.guia-viz` com tokens One Dark escopados)
- `tests/e2e/guia.spec.js` (reescrito para as 6 páginas + lab/miniplayer/diálogo) e testes de conteúdo ampliados

Alterados:
- Remover `guia.html` (raiz) e `js/guia.js` atuais (ou dividir/renomear: `js/guia.js` vira entrada das páginas de estrutura, importando motor + chrome de índice/navegação; hub pode ter só o chrome).
- `vite.config.mjs` (6 entradas do Guia no lugar de `guia.html`).
- `visualizador.html`, `js/app.js`, `js/main.js` (remoção do acesso a exemplos, novo estado vazio, redirect, link do Guia, ajuda).
- `index.html`, `js/home.js` (links/fluxo; demo “Ler sobre esta estrutura”).
- `tests/run-content.js` (novas páginas, cobertura por estrutura e links), `tests/e2e/home.spec.js`, `tests/e2e/edviz.spec.js`, `tests/e2e/stress.spec.js`, `tests/e2e/a11y.spec.js`, `tests/run-ui-smoke.js` (reescrever helpers que usavam `#exampleSelect` para injetar código no editor e remover testes de exemplos/abas do Visualizador).
- `DESIGN.md`, `README.md`, `PRODUCT.md` (Guia por estrutura, lab/miniplayer/diálogo, Visualizador sem exemplos, fluxo).
- `docs/superpowers/specs/2026-12-22-guia-estruturas-design.md` e o plano anterior ficam como histórico superado (não apagar).

### 10. Dados, testes e verificação

- **Conteúdo (`tests/run-content.js`):** `paginas()` inclui as 6 páginas do Guia; toda página tem template/metadados/um `h1`; hub linka as 5 páginas; cada página tem as 6 seções-âncora e o montador do lab; cada exemplo de `js/examples.js` aparece uma única vez, na página da sua `estrutura`, com nome exato, contagem correta e card com miniplayer + botão de abrir; links internos/relativos resolvem (`../...`); `index.html` sem links para exemplos no Visualizador; `visualizador.html` sem `#exampleSelect`/`#tabs`.
- **E2E Guia:** abrir hub e as 5 páginas; cada card abre o diálogo e o player mostra o exemplo certo (desenho real, contagem, transporte); miniplayer executa passo/play sem abrir o diálogo; laboratório executa operação real (desenho muda, legenda mostra explicação, desfazer/limpar funcionam; entradas inválidas mostram erro); figura “Como ler” responde por teclado; links Landing → Guia → exemplos; `href` do demo na Landing; 360px sem overflow; axe em páginas, lab e diálogo; sem JS a explicação/lista/cards continuam legíveis (players mostram fallback); `prefers-reduced-motion`.
- **E2E Visualizador:** não existe `#exampleSelect`/`#tabs`; primeira visita abre editor vazio com orientação; digitar/executar funciona e persiste em `edviz.code`; `?exemplo=pilha-array` redireciona a `guia/pilha.html`; link do Guia vai ao hub; ajuda sem menção a exemplos; testes existentes reescritos para carregar código pelo editor (helper de teste) em vez de `#exampleSelect`.
- **`npm test`, `npm run build`, `npm run test:e2e`** devem passar com exit code 0 real; sem commits.

## O que fica para o builder

- Redigir/adaptar os textos finais das 5 páginas (o que é, analogias, como funciona, erros comuns) e as linhas “o que observar” dos 16 exemplos.
- Desenhar as ilustrações vetoriais autorais (hero e figura anotada) por estrutura e os cards do hub.
- Definir o detalhe do módulo de player (helpers de trace/transporte/código) e do laboratório (validação, escolha do passo representativo, animação), reutilizando o motor real.
- Ajustar CSS responsivo e tokens escopados `.guia-viz`; implementar o diálogo acessível do player.
- Atualizar helpers/testes de UI/E2E que hoje dependem de `#exampleSelect`; migrar o teste de persistência para buffer único; remover testes de recursos extintos e cobrir os novos.
- Atualizar documentação; verificar `git status` sem commitar.
