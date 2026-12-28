# Guia por estrutura Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir o Guia de página única por um hub (`guia/index.html`) + uma página por estrutura, com explicação ilustrada e interativa (laboratório real + figura anotada), todos os exemplos da estrutura em cards com miniplayer e player completo em diálogo — e transformar o Visualizador em um editor livre, sem nenhum acesso a exemplos.

**Architecture:** Páginas estáticas em `guia/` usando o CSS da Landing + `css/guia.css`; as páginas de estrutura carregam o motor real (`util`→`views`) e três módulos novos: `guia-chrome.js` (header/índice/menu/figura), `guia-lab.js` + `guia-lab-data.js` (laboratório por estrutura) e `guia-player.js` (trace/cache, miniplayer e diálogo do player). O Visualizador perde todo o plumbing de exemplos (`#exampleSelect`, `#tabs`, buffers, prévia, `?exemplo=`), ganha estado vazio/placeholder e redireciona `?exemplo=` legado para a página da estrutura.

**Tech Stack:** HTML/CSS/JS puro (IIFEs + `window.DSV`, sem dependências novas), Vite multi-page, Playwright + axe (Chromium + Firefox), testes Node `run-tests`/`run-ui-smoke`/`run-content`.

**Spec:** `docs/superpowers/specs/2026-12-22-guia-por-estrutura-design.md`

**Estado inicial:** o working tree contém a implementação não commitada do Guia de página única (`guia.html`, `js/guia.js`, `tests/e2e/guia.spec.js`, etc.). Este plano a substitui; não commitar.

## Global Constraints

- Nunca commitar, dar push, abrir PR, fazer merge/rebase/checkout/stash; o usuário commita. Nenhuma etapa executa `git commit`.
- Zero dependências novas; JS runtime em IIFE publicando em `window.DSV`; entradas ESM só importam os módulos por efeito colateral. Sem script inline (CSP `script-src 'self'`); sem handlers inline.
- Não alterar `js/util.js`, `js/tokenizer.js`, `js/parser.js`, `js/interpreter.js`, `js/examples.js`, `js/anim.js`, `js/rough.js`, `js/views.js` nem `css/tokens.css`, `css/home.css`, `css/estruturas.css`, `vercel.json`.
- `js/examples.js` é a fonte da verdade dos 16 exemplos (ids, nomes, `estrutura`). Nenhum exemplo novo; nenhuma mudança no interpretador/renderizador.
- Mapa canônico de páginas (pasta `guia/`, caminhos relativos `../`):
  - `array` → `guia/array.html` (1 exemplo: `meu-array`)
  - `pilha` → `guia/pilha.html` (2: `pilha-array`, `pilha-classe`)
  - `fila` → `guia/fila.html` (4: `fila-array`, `fila-classe`, `fila-privada`, `fila-indices`)
  - `lista` → `guia/lista-encadeada.html` (3: `lista-encadeada`, `lista-simples`, `lista-dupla`)
  - `arvore` → `guia/arvore-binaria.html` (6: `arvore-em-ordem`, `arvore-busca`, `arvore-bst`, `arvore-bst-remocao`, `arvore-simples`, `arvore-simples-remocao`)
  - Hub: `guia/index.html`. Remover `guia.html` da raiz e do Vite.
- Ordem das estruturas: Array → Pilha → Fila → Lista encadeada → Árvore binária; Pilha marcada “comece aqui”.
- Páginas de estrutura: `<body class="site guia-page guia-estrutura" data-estrutura="<id>">`; seções com ids `o-que-e`, `experimente`, `como-funciona`, `como-ler`, `erros-comuns`, `exemplos`; um único `h1` por página.
- Rótulos reais do app (nunca `FRENTE`, `FIM`, `INÍCIO`, `VALOR`, `PRÓXIMO`, `RAIZ`, `ALVO`, `null` em SVG): Array `#items`, `#tamanho`, `tracejada`, `buraco`; Pilha `← topo`, `base`; Fila `FRONT`, `REAR`, `#inicio`, `#fim`; Lista `HEAD`, `TAIL`, `VALUE`, `NEXT`, `PREV`, `∅`; Árvore `nó ativo`, `visitados`, `vaga`, `seta contextual`.
- Design: Guia no sistema da Landing (canvas `#09090D`, Ocean contido, Geist Sans/Mono, hairlines); One Dark Pro só dentro de `.guia-viz` (players/lab), com o mesmo mapeamento de tokens de `.demo-window`; sem rasters novos; sem animação de revelação/autoplay; `prefers-reduced-motion` respeitado.
- Acessibilidade: foco visível, controles nomeados, figura operável por teclado, diálogo com foco/Esc/retorno, `aria-live` nas legendas, 360px sem rolagem horizontal, axe sem violações críticas/sérias.
- Visualizador só com código próprio: sem `#exampleSelect`, sem `#tabs`, sem exemplos, sem `?exemplo=` abrindo exemplo (ids conhecidos redirecionam para `guia/<pagina>.html`); persistência única em `edviz.code`.
- Toda tarefa termina com o comando de verificação indicado e exit code real 0; nunca `|| true`.

## Review Focus

1. **Caminhos relativos no subdiretório `guia/` e no build:** CSS/JS/fontes/favicons/links do header, rodapé, cards e players precisam resolver tanto no `vite preview` quanto no build estático; 6 novas entradas no Vite — coberto em Task 1 (`tests/run-content.js` resolve links/imagens/scripts por página + `npm run build` + `tests/e2e/guia.spec.js`).
2. **Motor real em todos os labs e players:** cada prelúdio/operação de lab e cada exemplo precisa ser interpretado por `DSV.interpret`, detectado por `DSV.chooseStructure`, desenhado por `DSV.renderStructure` e explicado por `DSV.explainStep` — sem fallback silencioso/desenho vazio. Coberto por teste Node de detecção em Task 3, e2e dos labs (Task 3), miniplayers (Task 4) e diálogo (Task 5).
3. **Semântica e foco do diálogo/player:** prévia pausada, Executar vs play/pause, passo/trilha pausam, velocidade, Esc/backdrop fecham, foco volta ao botão, timers param ao fechar e miniplayers pausam quando o diálogo abre — coberto em Task 5 (`tests/e2e/guia.spec.js`).
4. **Migração/redirect/estado vazio do Visualizador:** `?exemplo=` conhecido redireciona e id desconhecido não; `edviz.buffers` migra para `edviz.code` sem sobrescrever código novo; editor vazio tem placeholder + orientação com link do Guia e persiste um único buffer — coberto em Task 8 (`run-ui-smoke.js`, `tests/e2e/visualizador-livre.spec.js`, `run-content.js`).
5. **Nenhum resquício de exemplos no Visualizador nem link direto a exemplo na Landing:** sem `#exampleSelect`/`#tabs`/texto “Escolha um exemplo”, sem `visualizador.html?exemplo=` em Landing/rodapé/demo; demo aponta para a página da estrutura e o hover `Aprender` cai num card existente — coberto em Task 6 e Task 8 (conteúdo + e2e).

---

### Task 1: Hub, casca das 6 páginas, chrome, build e links base

**Files:**
- Create: `guia/index.html`, `guia/array.html`, `guia/pilha.html`, `guia/fila.html`, `guia/lista-encadeada.html`, `guia/arvore-binaria.html`
- Create: `js/guia-chrome.js`
- Modify (substituir): `js/guia.js` (vira entrada ESM das páginas de estrutura), `css/guia.css` (reescrito para a nova estrutura; base visual)
- Delete: `guia.html`
- Modify: `vite.config.mjs`, `index.html`, `visualizador.html`, `js/app.js` (só mapa `GUIA`/fallback), `tests/run-content.js`, `tests/e2e/guia.spec.js`, `tests/e2e/home.spec.js`, `tests/e2e/edviz.spec.js`

**Interfaces:**
- Consumes: classes/tokens de `css/home.css` (`site-header`, `site-wrap`, `site-nav`, `site-menu`, `site-footer`, `footer-grid`, `footer-base`, `estrutura-art`, `ea-*`, `icon`, `skip`, `sprite`) e `css/tokens.css`; motor e CSS carregados nas páginas de estrutura (`../css/estruturas.css`).
- Produces:
  - Estrutura de `<head>`: guia hub carrega `../css/fonts.css`, `../css/tokens.css`, `../css/home.css`, `../css/guia.css` e `<script type="module" src="../js/guia-chrome.js"></script>`; páginas de estrutura carregam na mesma ordem com `../css/estruturas.css` antes de `guia.css` e `<script type="module" src="../js/guia.js"></script>`; preload das fontes, favicons `../favicon.svg`/`../favicon.png`, `theme-color #09090D`, OG/description; títulos `Guia de estruturas de dados — ED Viz` (hub) e `<Nome> — Guia de estruturas de dados — ED Viz` (estrutura).
  - `js/guia.js` (entrada ESM): importa em ordem `./util.js`, `./tokenizer.js`, `./parser.js`, `./interpreter.js`, `./examples.js`, `./anim.js`, `./rough.js`, `./views.js`, `./guia-chrome.js` (Tasks 3–5 acrescentam os imports dos módulos novos).
  - `js/guia-chrome.js` (IIFE, DOM já parseado): estado `.is-scrolled` no `.site-header` (8px liga / 4px desliga, `scroll` passivo + chamada inicial); índice ativo `.guia-toc a[href^="#"]` com última seção de topo `<= 96px`, aplicando `.is-active` + `aria-current="location"` só no link atual; menu móvel `.site-menu` fecha em clique de link, clique fora e `Esc` (devolvendo foco ao `summary`), atualizando `aria-label` “Abrir menu”/“Fechar menu”.
  - Header de todas as 6 páginas: copiar o da Landing com caminhos relativos: marca `../index.html`; nav `Guia` → `index.html` (`aria-current="page"`), `Como funciona` → `../index.html#como-funciona`, `Sala de aula` → `../index.html#sala`; botão `Abrir o Visualizador` → `../visualizador.html`; mesmo conteúdo no painel móvel (4 links, último `Abrir o Visualizador`); sprite copiado de `index.html`; skip link `#conteudo`.
  - Rodapé de todas as 6 páginas (sem `data-reveal`): colunas Produto (`../visualizador.html`, `../index.html#como-funciona`, `index.html` “Guia de estruturas”), Estruturas (`array.html`, `pilha.html`, `fila.html`, `lista-encadeada.html`, `arvore-binaria.html`), Aprender (`../index.html#sala`, `arvore-binaria.html#exemplo-arvore-busca`, `fila.html#exemplo-fila-indices`), Projeto (links externos); base igual à da Landing.
  - Hub `guia/index.html`: `<main id="conteudo"><div class="site-wrap">` com `header.guia-hub-head` (`<h1>Guia de estruturas de dados</h1>`, lead, meta `5 estruturas · 16 exemplos executáveis · em português`) e `<ul class="guia-hub-list" role="list">` com 5 `<li><a class="guia-hub-card" href="<pagina>.html">` contendo `.estrutura-art.guia-hub-art` (SVG), `.guia-hub-info` (número `01`…`05`, `<h2>` com o nome, descrição e meta com contagem: `1 exemplo · …`, `2 exemplos · LIFO` + `.guia-start` “comece aqui”, `4 exemplos · FIFO`, `3 exemplos · nós e ponteiros`, `6 exemplos · BST e simples`).
  - Página de estrutura (casca): `<main id="conteudo"><div class="site-wrap">`, `<nav class="crumbs" aria-label="Trilha">` (`../index.html`, `index.html`, estrutura com `aria-current="page"`), `<header class="guia-hero">` com `.guia-hero-copy` (kicker `.guia-kicker` `Estrutura 0N · <regra>`, `<h1><Nome></h1>`, `.guia-lead`, `.guia-hero-meta`, `.guia-hero-actions` com links `#experimente` e `#exemplos`) e `<div class="estrutura-art guia-hero-art" aria-hidden="true"></div>` (SVG entra na Task 2); `<div class="guia-layout">` com `<nav class="guia-toc" aria-labelledby="guia-toc-titulo">` (`Nesta página` + links `#o-que-e`, `#experimente`, `#como-funciona`, `#como-ler`, `#erros-comuns`, `#exemplos`) e `<article class="guia-article">` com as 6 `<section class="guia-section" id="…">` na ordem, cada uma com `<h2>` próprio (`O que é`, `Experimente`, `Como funciona`, `Como ler no desenho`, `Erros comuns`, `Exemplos`), placeholders que as Tasks 2–5 preenchem; `<nav class="guia-prevnext" aria-label="Outras estruturas">` com anterior/próxima e “Voltar ao Guia”; rodapé.
  - `css/guia.css` base (reescrito): `.guia-hub-head`, `.guia-hub-list`, `.guia-hub-card` (grid com arte + info, hover/foco nos tokens da Landing), `.crumbs`, `.guia-hero` (grid 2 colunas com arte; coluna de leitura ~720px + TOC 196px sticky a 104px como no guia atual; abaixo de 1023px vira bloco), `.guia-article`, `.guia-section` (hairlines, `padding: 56px 0 64px`, tipografia `h2` 28–40px/500), `.guia-prevnext`; preservar estilos úteis da leitura atual (lead/meta/prosa/código inline) adaptados aos novos seletores.
  - Landing/links: `index.html` com nav/menu `guia/index.html`, cartões `guia/array.html`…`guia/arvore-binaria.html`, hero CTA `Começar pela pilha` → `guia/pilha.html`, fecho `Ver os 16 exemplos` → `guia/index.html`, rodapé Produto `Guia de estruturas` → `guia/index.html`, Estruturas → páginas, Aprender `Busca em árvore` → `guia/arvore-binaria.html#exemplo-arvore-busca` e `Fila com índices` → `guia/fila.html#exemplo-fila-indices`; nenhum `href="#estruturas"`. `visualizador.html` `#linkGuia` → `guia/index.html`; `js/app.js` `GUIA` → `guia/array.html`… e fallback `guia/index.html`.
  - `vite.config.mjs` `input`: `index.html`, `visualizador.html`, `guia/index.html`, `guia/array.html`, `guia/pilha.html`, `guia/fila.html`, `guia/lista-encadeada.html`, `guia/arvore-binaria.html` (sem `guia.html`).
  - `tests/run-content.js`: `paginas()` retorna as 8 páginas; trocar o antigo `PAGINAS` por `GUIA_PAGINAS` (inclusive no teste existente `todo exemplo declara uma estrutura conhecida`); remover testes do guia de página única (`[guia: estrutura e índice]`, `[guia: exemplos]`, `conferirSecaoExplicada` e afins); manter template/links/imagens/scripts/`?exemplo=`; novos helpers/constantes:
    ```js
    const GUIA_PAGINAS = {
      array: 'guia/array.html',
      pilha: 'guia/pilha.html',
      fila: 'guia/fila.html',
      lista: 'guia/lista-encadeada.html',
      arvore: 'guia/arvore-binaria.html'
    };
    function secaoDaPagina(html, id) { /* regex <section[^>]*id="id"[^>]*>...</section> */ }
    function textoDe(html) { /* remove tags e normaliza espaços */ }
    ```

- [x] **Step 1: Atualizar `tests/run-content.js` com os testes da nova arquitetura (devem falhar)**

Substituir o mapa antigo e adicionar:

```js
const GUIA_PAGINAS = {
  array: 'guia/array.html',
  pilha: 'guia/pilha.html',
  fila: 'guia/fila.html',
  lista: 'guia/lista-encadeada.html',
  arvore: 'guia/arvore-binaria.html'
};

function paginas() {
  return ['index.html', 'guia/index.html', ...Object.values(GUIA_PAGINAS), 'visualizador.html'];
}

function secaoDaPagina(html, id) {
  const m = new RegExp('<section[^>]*\\bid="' + id + '"[^>]*>([\\s\\S]*?)</section>').exec(html);
  assert(m, 'seção ausente: #' + id);
  return m[1];
}

function textoDe(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

test('cada estrutura tem página própria com as seis seções e o índice', () => {
  Object.keys(GUIA_PAGINAS).forEach((id) => {
    const html = read(GUIA_PAGINAS[id]);
    assert(html.indexOf('<body class="site guia-page guia-estrutura" data-estrutura="' + id + '">') >= 0, 'corpo da página divergente: ' + id);
    const secoes = ['o-que-e', 'experimente', 'como-funciona', 'como-ler', 'erros-comuns', 'exemplos'];
    const pos = secoes.map((s) => secaoDaPagina(html, s) && html.indexOf('id="' + s + '"'));
    assert(pos.every((p, i) => p > 0 && (i === 0 || p > pos[i - 1])), 'ordem das seções divergente em ' + id);
    const toc = /<nav class="guia-toc" aria-labelledby="guia-toc-titulo">[\s\S]*?<\/nav>/.exec(html);
    assert(toc, 'índice "Nesta página" ausente em ' + id);
    secoes.forEach((s) => assert(toc[0].indexOf('href="#' + s + '"') >= 0, 'âncora ausente no índice de ' + id + ': ' + s));
  });
});

test('o hub lista as cinco páginas de estrutura', () => {
  const html = read('guia/index.html');
  assert(/<h1>Guia de estruturas de dados<\/h1>/.test(html), 'h1 do hub');
  ['array.html', 'pilha.html', 'fila.html', 'lista-encadeada.html', 'arvore-binaria.html'].forEach((pagina) => {
    assert(html.indexOf('<a class="guia-hub-card" href="' + pagina + '">') >= 0, 'card ausente no hub: ' + pagina);
  });
});

test('Landing e Visualizador apontam para as páginas novas do Guia', () => {
  const index = read('index.html');
  assert(index.indexOf('href="#estruturas"') < 0, 'Landing não deve manter #estruturas');
  assert(index.indexOf('<a class="estrutura-link" href="guia/array.html">') >= 0, 'cartão Array');
  assert(index.indexOf('<a class="estrutura-link" href="guia/pilha.html">') >= 0, 'cartão Pilha');
  assert(index.indexOf('<a class="estrutura-link" href="guia/fila.html">') >= 0, 'cartão Fila');
  assert(index.indexOf('<a class="estrutura-link" href="guia/lista-encadeada.html">') >= 0, 'cartão Lista');
  assert(index.indexOf('<a class="estrutura-link" href="guia/arvore-binaria.html">') >= 0, 'cartão Árvore');
  assert(index.indexOf('class="hero-cta" href="guia/pilha.html"') >= 0, 'CTA do hero');
  assert(index.indexOf('class="pill pill-outline" href="guia/index.html">Ver os 16 exemplos</a>') >= 0, 'CTA do fecho');
  assert((index.match(/href="guia\/index\.html"/g) || []).length >= 3, 'nav/rodapé apontam ao hub');
  assert(index.indexOf('href="guia/arvore-binaria.html#exemplo-arvore-busca"') >= 0, 'rodapé Busca em árvore');
  assert(index.indexOf('href="guia/fila.html#exemplo-fila-indices"') >= 0, 'rodapé Fila com índices');
  const vis = read('visualizador.html');
  assert(/<a id="linkGuia"[^>]*href="guia\/index\.html"/.test(vis), 'linkGuia do Visualizador deve apontar ao hub');
});
```

- [x] **Step 2: Reescrever `tests/e2e/guia.spec.js` para hub + 5 páginas e ajustar os testes de links**

```js
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test.afterEach(async ({ page }) => {
  await page.close().catch(() => {});
});

const PAGINAS = [
  ['/guia/index.html', 'Guia de estruturas de dados'],
  ['/guia/array.html', 'Array'],
  ['/guia/pilha.html', 'Pilha'],
  ['/guia/fila.html', 'Fila'],
  ['/guia/lista-encadeada.html', 'Lista encadeada'],
  ['/guia/arvore-binaria.html', 'Árvore binária']
];

test('guia: as seis páginas abrem com template, título e navegação', async ({ page }) => {
  for (const [url, titulo] of PAGINAS) {
    await page.goto(url);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo);
    await expect(page.locator('.site-nav a[href="index.html"]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.site-header')).toBeVisible();
    await expect(page.locator('.site-footer')).toBeVisible();
  }
});

test('guia: em 360px não há rolagem horizontal nas seis páginas', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const [url] of PAGINAS) {
    await page.goto(url);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, url).toBe(0);
  }
});

test('guia: acessibilidade sem violações críticas ou sérias nas seis páginas', async ({ page }) => {
  for (const [url] of PAGINAS) {
    await page.goto(url);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const graves = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(graves.map((v) => v.id), url).toEqual([]);
  }
});
```

- Atualizar `tests/e2e/home.spec.js`: no teste `'home: menu Guia e cartões de estrutura levam ao Guia'`, esperar `/guia/index.html` com `h1` “Guia de estruturas de dados” e os 5 cartões apontando `guia/<pagina>.html`, fazendo `h1` = nome da estrutura. Manter os testes da demo (`#demoOpen` antigo) até a Task 6.
- Atualizar `tests/e2e/edviz.spec.js`: no teste do menu Mais, `#linkGuia` → `'guia/index.html'`; no teste contextual, esperar `guia/pilha.html`, `guia/arvore-binaria.html`, navegação para `/guia/arvore-binaria.html` e `h1` “Árvore binária” (esses testes serão removidos/reescritos na Task 8).

Run: `node tests/run-content.js`
Expected: FAIL por arquivos `guia/...` inexistentes.

Run: `npx playwright test tests/e2e/guia.spec.js`
Expected: FAIL (404 nas páginas).

- [x] **Step 3: Implementar as páginas, CSS base, chrome e links**

Criar `guia/index.html` e as 5 páginas seguindo as Interfaces (conteúdo das seções como placeholders com `<h2>` nesta tarefa; o conteúdo real vem nas Tasks 2–5). Copiar o sprite de `index.html` (símbolos `hp-mark`, `hp-menu`, `hp-close`, `hp-play`, `hp-pause`, `hp-first`, `hp-prev`, `hp-next`, `hp-last`, `hp-arrow-up-right`, etc.) em cada página.

Criar `js/guia-chrome.js` com a lógica descrita; substituir `js/guia.js` pela entrada ESM. Reescrever `css/guia.css` com os estilos base (hub, crumbs, hero, layout/TOC, seções, prevnext; reaproveitar as regras de leitura atuais que ainda valem). Atualizar `vite.config.mjs` com as 6 entradas do Guia e remover `guia.html`.

Alterar `index.html` (nav, menu móvel, cartões, hero CTA, CTA do fecho, rodapé) e `visualizador.html` (`#linkGuia`) e o mapa `GUIA`/fallback em `js/app.js` conforme Interfaces. Remover `guia.html` da raiz.

- [x] **Step 4: Rodar os testes da tarefa**

Run: `node tests/run-content.js`
Expected: `0 falharam`.

Run: `npm run build`
Expected: exit 0; `dist/guia/index.html` e `dist/guia/{array,pilha,fila,lista-encadeada,arvore-binaria}.html` presentes; `dist/guia.html` ausente.

Run: `npx playwright test tests/e2e/guia.spec.js tests/e2e/home.spec.js tests/e2e/edviz.spec.js`
Expected: todos passam.

- [x] **Step 5: Verificação da tarefa**

Run: `npm test`
Expected: exit code 0; não commitar.

---

### Task 2: Explicação, ilustrações e figura interativa “Como ler no desenho”

**Files:**
- Modify: `guia/index.html` (artes dos cards do hub), `guia/array.html`, `guia/pilha.html`, `guia/fila.html`, `guia/lista-encadeada.html`, `guia/arvore-binaria.html` (conteúdo das seções `o-que-e`, `como-funciona`, `como-ler`, `erros-comuns`, SVG do hero e figura)
- Modify: `js/guia-chrome.js` (comportamento da figura), `css/guia.css` (estilos de hero art, figura, prosa)
- Modify: `tests/run-content.js`, `tests/e2e/guia.spec.js`

**Interfaces:**
- Consumes: classes `ea-*` e `.estrutura-art` de `home.css`; `data-figura-*` novos.
- Produces:
  - Conteúdo mínimo por página: `#o-que-e` (definição + analogia; texto ≥ 200 chars), `#como-funciona` (invariante/operações/variantes; texto ≥ 300 chars), `#erros-comuns` (≥ 2 `<li>`), títulos `h2` exatos `O que é`, `Como funciona`, `Como ler no desenho`, `Erros comuns`; `#como-ler` contém a figura e o texto de legenda com os rótulos reais.
  - `.guia-hero-art` recebe `<svg viewBox="0 0 360 170" focusable="false">` autoral (placa de analogia) em cada página; hub `.guia-hub-art` com um SVG por card (5).
  - Figura em `#como-ler`:
    ```html
    <div class="guia-figura" data-guia-figura>
      <div class="estrutura-art guia-figura-art" aria-hidden="true">
        <svg viewBox="0 0 360 170" focusable="false">…<g data-figura-part="topo">…</g>…</svg>
      </div>
      <ul class="guia-figura-legenda" role="list">
        <li>
          <button type="button" class="guia-figura-item" data-figura-item="topo" aria-pressed="false" aria-describedby="fig-topo-desc">← topo</button>
          <span id="fig-topo-desc">marca a célula do topo…</span>
        </li>
      </ul>
      <p class="guia-figura-status" data-figura-status aria-live="polite">Selecione um rótulo para destacar no desenho.</p>
    </div>
    ```
  - Itens/partes obrigatórios por estrutura (`data-figura-item="<chave>"`, `data-figura-part="<chave>"`, texto com o rótulo e `<span id="fig-<chave>-desc">`):
    - `array`: `items` (`#items`), `tamanho` (`#tamanho`), `tracejada` (`tracejada`), `buraco` (`buraco`)
    - `pilha`: `topo` (`← topo`), `base` (`base`)
    - `fila`: `front` (`FRONT`), `rear` (`REAR`), `inicio` (`#inicio`), `fim` (`#fim`)
    - `lista`: `head` (`HEAD`), `tail` (`TAIL`), `value` (`VALUE`), `next` (`NEXT`), `prev` (`PREV`), `vazio` (`∅`)
    - `arvore`: `ativo` (`nó ativo`), `visitados` (`visitados`), `vaga` (`vaga`), `seta` (`seta contextual`)
  - Comportamento em `js/guia-chrome.js`: para cada `[data-guia-figura]`, guarda o texto inicial de `[data-figura-status]`; ao clicar num `[data-figura-item]` (teclado usa o clique nativo do botão): se era o ativo, desmarca tudo; senão marca só ele. Estado ativo: `aria-pressed="true"` no botão, classe `.is-destaque` em todos os `[data-figura-part="<chave>"]` do wrapper e `textContent` do `[data-figura-status]` = texto do `aria-describedby`; inativo: `aria-pressed="false"`, remove `.is-destaque` dos outros e devolve o texto inicial.
  - SVGs das páginas não podem conter `>FRENTE<`, `>FIM<`, `>INÍCIO<`, `>VALOR<`, `>PRÓXIMO<`, `>RAIZ<`, `>ALVO<` nem `>null<`.

- [x] **Step 1: Escrever os testes de conteúdo e e2e (devem falhar)**

Acrescentar em `tests/run-content.js`:

```js
const FIGURAS = {
  array: { items: '#items', tamanho: '#tamanho', tracejada: 'tracejada', buraco: 'buraco' },
  pilha: { topo: '← topo', base: 'base' },
  fila: { front: 'FRONT', rear: 'REAR', inicio: '#inicio', fim: '#fim' },
  lista: { head: 'HEAD', tail: 'TAIL', value: 'VALUE', next: 'NEXT', prev: 'PREV', vazio: '∅' },
  arvore: { ativo: 'nó ativo', visitados: 'visitados', vaga: 'vaga', seta: 'seta contextual' }
};

test('cada estrutura explica, ilustra e termina com erros comuns', () => {
  Object.keys(GUIA_PAGINAS).forEach((id) => {
    const html = read(GUIA_PAGINAS[id]);
    const oQue = secaoDaPagina(html, 'o-que-e');
    assert(/<h2[^>]*>O que é<\/h2>/.test(oQue) && textoDe(oQue).length >= 200, id + ': O que é curto/ausente');
    const como = secaoDaPagina(html, 'como-funciona');
    assert(/<h2[^>]*>Como funciona<\/h2>/.test(como) && textoDe(como).length >= 300, id + ': Como funciona curto/ausente');
    const erros = secaoDaPagina(html, 'erros-comuns');
    assert(/<h2[^>]*>Erros comuns<\/h2>/.test(erros), id + ': título de erros');
    assert((erros.match(/<li[\s>]/g) || []).length >= 2, id + ': erros comuns precisa de 2+ itens');
    assert(/<div class="estrutura-art guia-hero-art" aria-hidden="true">[\s\S]*?<svg viewBox="0 0 360 170"/.test(html), id + ': arte do hero');
  });
  const hub = read('guia/index.html');
  assert((hub.match(/<div class="estrutura-art guia-hub-art" aria-hidden="true">[\s\S]*?<svg viewBox="0 0 360 170"/g) || []).length === 5, 'artes do hub');
});

test('a figura "Como ler no desenho" usa os rótulos reais do app', () => {
  Object.keys(GUIA_PAGINAS).forEach((id) => {
    const html = read(GUIA_PAGINAS[id]);
    const ler = secaoDaPagina(html, 'como-ler');
    assert(ler.indexOf('data-guia-figura') >= 0 && ler.indexOf('data-figura-status') >= 0, id + ': figura ausente');
    Object.keys(FIGURAS[id]).forEach((chave) => {
      const rotulo = FIGURAS[id][chave];
      assert(ler.indexOf('data-figura-item="' + chave + '"') >= 0, id + ': item ausente ' + chave);
      assert(ler.indexOf('aria-describedby="fig-' + chave + '-desc"') >= 0, id + ': describedby ausente ' + chave);
      assert(ler.indexOf('id="fig-' + chave + '-desc"') >= 0, id + ': descrição ausente ' + chave);
      assert(ler.indexOf('data-figura-part="' + chave + '"') >= 0, id + ': parte SVG ausente ' + chave);
      assert(ler.indexOf(rotulo) >= 0, id + ': rótulo ausente ' + rotulo);
    });
  });
});

test('ilustrações do Guia não usam rótulos antigos do desenho', () => {
  const proibidos = ['FRENTE', 'FIM', 'INÍCIO', 'VALOR', 'PRÓXIMO', 'RAIZ', 'ALVO', 'null'];
  Object.values(GUIA_PAGINAS).forEach((arquivo) => {
    const html = read(arquivo);
    const svgs = html.match(/<svg[\s\S]*?<\/svg>/g) || [];
    svgs.forEach((svg) => proibidos.forEach((p) => assert(svg.indexOf('>' + p + '<') < 0, arquivo + ': rótulo antigo ' + p + ' em SVG')));
  });
});
```

Adicionar em `tests/e2e/guia.spec.js`:

```js
test('guia: figura "Como ler no desenho" destaca partes por teclado', async ({ page }) => {
  await page.goto('/guia/pilha.html');
  const item = page.locator('[data-figura-item="topo"]');
  const status = page.locator('[data-figura-status]');
  const inicial = (await status.textContent()) || '';
  await expect(item).toHaveAttribute('aria-pressed', 'false');
  await item.focus();
  await page.keyboard.press('Enter');
  await expect(item).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-figura-part="topo"]').first()).toHaveClass(/is-destaque/);
  await expect(status).not.toHaveText(inicial);
  await page.keyboard.press('Enter');
  await expect(item).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-figura-part].is-destaque')).toHaveCount(0);
  expect(await status.textContent()).toBe(inicial);
});

test('guia: âncoras do índice pousam abaixo do cabeçalho fixo', async ({ page }) => {
  await page.goto('/guia/pilha.html');
  await page.click('.guia-toc a[href="#como-funciona"]');
  await expect.poll(async () => page.evaluate(() => Math.round(document.getElementById('como-funciona').getBoundingClientRect().top))).toBe(72);
});

test('guia: cabeçalho acompanha a rolagem e o índice destaca a seção atual', async ({ page }) => {
  await page.goto('/guia/pilha.html');
  await expect(page.locator('.site-header')).not.toHaveClass(/is-scrolled/);
  await page.evaluate(() => window.scrollTo(0, 700));
  await expect(page.locator('.site-header')).toHaveClass(/is-scrolled/);
  await expect(page.locator('.guia-toc a[aria-current="location"]')).toHaveCount(1);
  await page.evaluate(() => document.getElementById('como-funciona').scrollIntoView());
  await expect(page.locator('.guia-toc a[href="#como-funciona"]')).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('.guia-toc a[href="#como-funciona"]')).toHaveClass(/is-active/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator('.site-header')).not.toHaveClass(/is-scrolled/);
});
```

- [x] **Step 2: Rodar e ver falhar**

Run: `node tests/run-content.js` → FAIL nos novos testes de conteúdo.
Run: `npx playwright test tests/e2e/guia.spec.js -g "figura|âncoras|cabeçalho"` → FAIL.

- [x] **Step 3: Escrever conteúdo, ilustrações, figura e comportamento**

Preencher `#o-que-e`, `#como-funciona`, `#como-ler` e `#erros-comuns` das 5 páginas; criar os SVGs autorais do hero, do hub e das figuras com `data-figura-part`; seguir o mapa `FIGURAS` e as exigências de rótulos/conteúdo da spec; implementar o toggle da figura em `js/guia-chrome.js`; adicionar CSS de `.guia-hero-art`, `.guia-figura*`, prosa e ilustrações em `css/guia.css`.

- [x] **Step 4: Rodar os testes e ver passar**

Run: `node tests/run-content.js` → `0 falharam`.
Run: `npx playwright test tests/e2e/guia.spec.js` → todos passam (inclui 360px e axe).

- [x] **Step 5: Verificação da tarefa**

Run: `npm test` → exit 0; não commitar.

---

### Task 3: Laboratório real “Experimente”

**Files:**
- Create: `js/guia-lab-data.js`, `js/guia-lab.js`
- Modify: `js/guia.js` (imports `./guia-lab-data.js`, `./guia-lab.js` depois do motor e antes/after chrome), `guia/*.html` (seção `#experimente` das 5 páginas), `css/guia.css` (`.guia-viz` com tokens One Dark escopados + estilos do lab), `tests/run-content.js`, `tests/e2e/guia.spec.js`

**Interfaces:**
- Consumes: `DSV.interpret`, `DSV.buildOpsMap`, `DSV.computeVisitOrder`, `DSV.traceCandidates`, `DSV.chooseStructure`, `DSV.renderStructure`, `DSV.explainStep`, `DSV.candidateHasContent` (mesmo padrão de `js/home.js`); `css/estruturas.css`.
- Produces:
  - `js/guia-lab-data.js` (IIFE puro, sem DOM) define:
    ```js
    DSV.GUIA_LABS = {
      array: {
        prelude: 'class MeuArray { … }',
        seed: ['const arr = new MeuArray();', 'arr.adicionar(10);', 'arr.adicionar(20);', 'arr.adicionar(30);'],
        expectedType: 'array',
        ops: {
          adicionar: { inputs: ['valor'], sample: { valor: 40 }, code: function (v) { return 'arr.adicionar(' + v.valor + ');'; } },
          inserirEm: { inputs: ['indice', 'valor'], sample: { indice: 1, valor: 15 }, code: function (v) { return 'arr.inserirEm(' + v.indice + ', ' + v.valor + ');'; } },
          removerPorIndice: { inputs: ['indice'], sample: { indice: 1 }, code: function (v) { return 'arr.removerPorIndice(' + v.indice + ');'; } },
          buscar: { inputs: ['valor'], sample: { valor: 20 }, code: function (v) { return 'arr.buscar(' + v.valor + ');'; } }
        }
      },
      pilha: { prelude: '', seed: ['const pilha = [];', 'pilha.push(10);', 'pilha.push(20);'], expectedType: 'stack',
        ops: { push: { inputs: ['valor'], sample: { valor: 30 }, code: function (v) { return 'pilha.push(' + v.valor + ');'; } },
               pop: { inputs: [], sample: {}, code: function () { return 'pilha.pop();'; } } } },
      fila: { prelude: '', seed: ['const fila = [];', 'fila.push("Ana");', 'fila.push("Bruno");'], expectedType: 'queue',
        ops: { enfileirar: { inputs: ['valor'], sample: { valor: 'Carla' }, code: function (v) { return 'fila.push(' + JSON.stringify(v.valor) + ');'; } },
               desenfileirar: { inputs: [], sample: {}, code: function () { return 'fila.shift();'; } } } },
      lista: { prelude: 'class No { … } class Lista { … }', seed: ['const lista = new Lista();', 'lista.inserirNoInicio(30);', 'lista.inserirNoInicio(20);', 'lista.inserirNoInicio(10);'], expectedType: 'list',
        ops: { inserirNoInicio: …, inserirNoFim: …, removerValor: …, buscar: … } },
      arvore: { prelude: 'class No { … } class ArvoreBinaria { … }', seed: ['const arvore = new ArvoreBinaria();', 'arvore.inserir(50);', 'arvore.inserir(30);', 'arvore.inserir(70);', 'arvore.inserir(20);', 'arvore.inserir(40);'], expectedType: 'tree',
        ops: { inserir: …, buscar: …, remover: … } }
    };
    ```
    Métodos dos prelúdios: Array `MeuArray` com `this.items`/`this.tamanho`, métodos `adicionar(v)`, `inserirEm(i, v)`, `removerPorIndice(i)`, `buscar(v)` (retorna índice ou -1); Lista `No(valor, proximo)` + `Lista` com `this.inicio`, métodos `inserirNoInicio(v)`, `inserirNoFim(v)`, `removerValor(v)`, `buscar(v)`; Árvore `No(valor, esquerda, direita)` + `ArvoreBinaria` BST com `this.raiz`, métodos `inserir(v)`, `buscar(v)`, `remover(v)`. Tudo no subconjunto suportado (sem default params, getters, `static` etc.).
  - HTML de `#experimente` em cada página:
    ```html
    <section class="guia-section guia-lab" id="experimente" aria-labelledby="experimente-titulo" data-guia-lab="<id>">
      <h2 id="experimente-titulo">Experimente</h2>
      <p>…</p>
      <div class="guia-lab-app">
        <div class="guia-viz guia-lab-stage" data-lab-stage aria-label="Desenho da estrutura do laboratório"></div>
        <div class="guia-lab-panel">
          <form class="guia-lab-controls" data-lab-form>
            <!-- inputs name="valor"/name="indice" com labels e ids `lab-<id>-valor`/`lab-<id>-indice` quando usados -->
            <!-- botões type="button" data-lab-op="<op>" com rótulos: Array Adicionar/Inserir em/Remover por índice/Buscar; Pilha Empilhar/Desempilhar; Fila Enfileirar/Desenfileirar; Lista Inserir no início/Inserir no fim/Remover valor/Buscar; Árvore Inserir/Buscar/Remover -->
          </form>
          <div class="guia-lab-actions">
            <button type="button" data-lab-undo>Desfazer</button>
            <button type="button" data-lab-reset>Limpar</button>
          </div>
          <p class="guia-lab-error" data-lab-error role="alert" hidden></p>
          <pre class="guia-lab-code" aria-label="Código gerado"><code data-lab-code></code></pre>
          <p class="guia-lab-explain" data-lab-explain aria-live="polite"></p>
        </div>
      </div>
    </section>
    ```
    Inputs pré-preenchidos: Array `valor=40`, `indice=1`; Pilha `valor=30`; Fila `valor=Carla`; Lista `valor=40`; Árvore `valor=60`.
  - `js/guia-lab.js` (IIFE): para cada `[data-guia-lab]` (se `DSV.GUIA_LABS[id]` existir): estado `ops = []` (códigos de operação); `programa = prelude + '\n' + seed.join('\n') + (ops.length ? '\n' + ops.join('\n') : '')`; `DSV.interpret(programa)`; escolher seleção/estrutura do último passo com `DSV.chooseStructure` + `opsMap` + `sticky` (mesmo padrão de `js/home.js`), renderizar com `DSV.renderStructure(stage, sel, lastStep, ctx)` no último passo; `[data-lab-explain]` = operação + frase de `DSV.explainStep(step, sel, { prevStep, nextStep: null, lineText })` (fallback se texto vazio: `'Estado inicial do laboratório.'` na semente / `'Operação aplicada.'`); `[data-lab-code]` mostra **só** `seed + ops` como linhas `<span class="guia-lab-line">` (última com `.is-current`), escapadas; `Desfazer` pode estado; `Limpar` restaura `ops=[]`; botões `undo`/`reset` desabilitados quando não há operações; `pop`/`desenfileirar` desabilitados quando contagem (semente + pushes − pops) é 0.
  - Validação por operação conforme `def.inputs`: campo vazio → erro “Preencha o campo …”; para todas as estruturas exceto Fila, `valor`/`indice` precisam ser números finitos (índice inteiro ≥ 0) e a mensagem de erro deve conter “número” (ex.: “Informe um número válido.” / “Informe um índice inteiro (número) maior ou igual a 0.”); erro escrito em `[data-lab-error]` (remover `hidden`), nada muda; operação válida limpa o erro, adiciona `def.code(valores)` a `ops`, re-renderiza.
  - `css/guia.css`: bloco `.guia-viz` com o mesmo mapeamento de tokens One Dark de `.demo-window` (linhas 370–423 de `css/home.css`: `--od-*` e `--ds-*` equivalentes) e estilos do `.guia-lab-stage` (altura ~320px, fundo de palco/grade, borda/raio), painel/controles/código/erro.
  - `tests/run-content.js` carrega `js/guia-lab-data.js` com `vm.runInThisContext` depois de `examples.js`.

- [x] **Step 1: Escrever os testes (devem falhar)**

Em `tests/run-content.js` (depois de carregar o motor, acrescentar `js/guia-lab-data.js` na lista):

```js
test('cada laboratório roda código real e detecta a estrutura certa', () => {
  const ESPERADO = { array: 'array', pilha: 'stack', fila: 'queue', lista: 'list', arvore: 'tree' };
  Object.keys(GUIA_PAGINAS).forEach((id) => {
    const lab = DSV.GUIA_LABS && DSV.GUIA_LABS[id];
    assert(lab && lab.prelude != null && lab.seed && lab.ops, 'config ausente: ' + id);
    const base = (lab.prelude ? lab.prelude + '\n' : '') + lab.seed.join('\n');
    function checar(programa, rotulo) {
      const trace = DSV.interpret(programa);
      assert(!trace.error, rotulo + ': ' + (trace.error && trace.error.message));
      const opsMap = DSV.buildOpsMap(trace.steps);
      const sel = DSV.chooseStructure(trace.steps[trace.steps.length - 1], { opsMap, forced: null, sticky: null }).selection;
      assert(sel && sel.type === ESPERADO[id], rotulo + ': detectou ' + (sel && sel.type));
    }
    checar(base, id + ' semente');
    Object.keys(lab.ops).forEach((op) => {
      const def = lab.ops[op];
      const valores = {};
      def.inputs.forEach((campo) => { valores[campo] = def.sample[campo]; });
      checar(base + '\n' + def.code(valores), id + '.' + op);
    });
  });
});

test('cada página monta o laboratório com os controles da configuração', () => {
  Object.keys(GUIA_PAGINAS).forEach((id) => {
    const secao = secaoDaPagina(read(GUIA_PAGINAS[id]), 'experimente');
    assert(secao.indexOf('data-guia-lab="' + id + '"') >= 0, id + ': seção do lab');
    ['data-lab-stage', 'data-lab-code', 'data-lab-explain', 'data-lab-undo', 'data-lab-reset'].forEach((attr) => {
      assert(secao.indexOf(attr) >= 0, id + ': falta ' + attr);
    });
    Object.keys(DSV.GUIA_LABS[id].ops).forEach((op) => {
      assert(secao.indexOf('data-lab-op="' + op + '"') >= 0, id + ': botão ausente ' + op);
    });
  });
});
```

Em `tests/e2e/guia.spec.js`:

```js
test('guia: laboratório real funciona nas cinco estruturas', async ({ page }) => {
  const casos = [
    ['/guia/array.html', 'array', 'adicionar', 'arr.adicionar(40);', '.array-cell'],
    ['/guia/pilha.html', 'pilha', 'push', 'pilha.push(30);', '.stack-cell'],
    ['/guia/fila.html', 'fila', 'enfileirar', 'fila.push("Carla");', '.queue-cell'],
    ['/guia/lista-encadeada.html', 'lista', 'inserirNoFim', 'lista.inserirNoFim(40);', '.list-node'],
    ['/guia/arvore-binaria.html', 'arvore', 'inserir', 'arvore.inserir(60);', '.tree-node']
  ];
  for (const [url, id, op, linha, seletor] of casos) {
    await page.goto(url);
    const lab = page.locator('[data-guia-lab="' + id + '"]');
    await expect(lab.locator('[data-lab-stage] .canvas-viewport')).toHaveCount(1);
    await expect(lab.locator(seletor).first()).toBeVisible();
    const antes = await lab.locator('[data-lab-code]').textContent();
    const desenhoAntes = await lab.locator('[data-lab-stage]').innerHTML();
    await lab.locator('[data-lab-op="' + op + '"]').click();
    await expect(lab.locator('[data-lab-code]')).toContainText(linha);
    await expect(lab.locator('[data-lab-code]')).not.toContainText('class ');
    await expect(lab.locator('[data-lab-explain]')).toHaveText(/\S/);
    expect(await lab.locator('[data-lab-stage]').innerHTML()).not.toBe(desenhoAntes);
    await lab.locator('[data-lab-undo]').click();
    await expect(lab.locator('[data-lab-code]')).not.toContainText(linha);
    expect(await lab.locator('[data-lab-code]').textContent()).toBe(antes);
    await lab.locator('[data-lab-reset]').click();
    expect(await lab.locator('[data-lab-code]').textContent()).toBe(antes);
  }
});

test('guia: laboratório valida entrada inválida sem alterar o desenho', async ({ page }) => {
  await page.goto('/guia/array.html');
  const lab = page.locator('[data-guia-lab="array"]');
  const antes = await lab.locator('[data-lab-code]').textContent();
  await lab.locator('input[name="indice"]').fill('x');
  await lab.locator('[data-lab-op="removerPorIndice"]').click();
  await expect(lab.locator('[data-lab-error]')).toBeVisible();
  await expect(lab.locator('[data-lab-error]')).toContainText('número');
  expect(await lab.locator('[data-lab-code]').textContent()).toBe(antes);
});
```

- [x] **Step 2: Rodar e ver falhar**

Run: `node tests/run-content.js` → FAIL (lab/config ausentes).

- [x] **Step 3: Implementar dados, markup, lógica e CSS do laboratório**

Seguir as Interfaces; importar `guia-lab-data.js` e `guia-lab.js` em `js/guia.js` (depois do motor e de `guia-lab-data.js`). Garantir `DSV.guia-lab-data.js` carregável no Node sem DOM. Adicionar os estilos `.guia-viz`/lab em `css/guia.css`.

- [x] **Step 4: Rodar os testes e ver passar**

Run: `node tests/run-content.js` → `0 falharam`.
Run: `npx playwright test tests/e2e/guia.spec.js` → todos passam.

- [x] **Step 5: Verificação da tarefa**

Run: `npm test` → exit 0; não commitar.

---

### Task 4: Cards de exemplo com miniplayers reais

**Files:**
- Create: `js/guia-player.js`
- Modify: `js/guia.js` (importar `./guia-player.js`), `guia/*.html` (seção `#exemplos` das 5 páginas), `css/guia.css` (cards/miniplayer), `tests/run-content.js`, `tests/e2e/guia.spec.js`

**Interfaces:**
- Consumes: `DSV.interpret`, `buildOpsMap`, `computeVisitOrder`, `traceCandidates`, `chooseStructure`, `candidateHasContent`, `renderStructure`, `explainStep`; `DSV.EXAMPLES`; `.guia-viz` da Task 3.
- Produces:
  - Markup da seção de exemplos (por página, `N` = exemplos da estrutura):
    ```html
    <section class="guia-section guia-exemplos-secao" id="exemplos" aria-labelledby="exemplos-titulo">
      <h2 id="exemplos-titulo">Exemplos (N)</h2>
      <p>…</p>
      <ul class="guia-exemplos" role="list">
        <li>
          <article class="guia-exemplo-card" id="exemplo-<id>" data-exemplo="<id>">
            <header class="guia-exemplo-head">
              <h3 class="guia-exemplo-nome"><nome exato></h3>
              <p class="guia-exemplo-meta"><code><id>.js</code></p>
            </header>
            <p class="guia-exemplo-obs">…</p>
            <div class="guia-mini" data-guia-mini="<id>">
              <div class="guia-viz guia-mini-viz" data-mini-stage></div>
              <div class="guia-player-transport guia-mini-transport" role="group" aria-label="Reprodução do exemplo">
                <button type="button" data-player-action="prev" aria-label="Passo anterior">…</button>
                <button type="button" data-player-action="play" aria-label="Reproduzir" aria-pressed="false">…</button>
                <button type="button" data-player-action="next" aria-label="Próximo passo">…</button>
                <span class="guia-player-step" data-player-step>0 / 0</span>
              </div>
            </div>
          </article>
        </li>
      </ul>
    </section>
    ```
    (O botão “Abrir exemplo” e o `<dialog>` entram na Task 5.)
  - `js/guia-player.js` (IIFE): cache de trace por id (`{example, trace, opsMap, visit, candidates, lines}` como `loadDemo` de `js/home.js`); `previewIndex(data)` = terceiro passo com conteúdo (mesma lógica de `previewFirstStructure` de `js/app.js`: percorre passos, `DSV.chooseStructure`, `DSV.candidateHasContent`, coleta até 3, usa `withContent[Math.min(2, withContent.length - 1)]`; fallback 0); fit do palco (adaptar `fitCanvas`/`canvasAfterRender` de `js/home.js`: `--canvas-zoom`, `--canvas-x`, `--canvas-y` via `data-content` ou `.canvas-stage`); `highlightLine` adaptado de `js/home.js` (usado na Task 5); `createPlayer(root, opts)` para mini: cacheia seleção sticky, renderiza no índice com `DSV.renderStructure(stage, sel, step, ctx)` (ctx igual ao de `js/home.js`: `opsMap`, `pointers`, `events`, `visit`, `prevStep`, `nextStep`, `lineText`, `steps`, `stepIndex`, `expectedStructure`, `traceError`, `animMs: 240`), atualiza botões (`prev`/`next` desabilitados nos limites; `play` `aria-label` “Reproduzir”/“Pausar” e `aria-pressed`), `[data-player-step]` = `(i+1) + ' / ' + total`, marca `root.setAttribute('data-player-ready', 'true')` após o primeiro render.
  - Comportamento do miniplayer: inicia pausado no passo de prévia; `play` continua do passo atual e se estiver no último volta ao 0; `prev`/`next` param e navegam; timer base 760ms com `setTimeout`; pausa ao sair da viewport (`IntersectionObserver` no root, threshold 0) e em `visibilitychange` oculto; inicialização lazy por `IntersectionObserver` (sem IO, inicializa na hora); um `ResizeObserver`/`resize` refaz o fit; `DSV.guiaPlayer = { getTrace, previewIndex, pauseAll }` (pausa todos os minis registrados).
  - `tests/run-content.js`: cobertura dos 16 exemplos nas páginas certas.

- [x] **Step 1: Escrever os testes (devem falhar)**

Em `tests/run-content.js`:

```js
test('cada exemplo aparece uma vez na página da sua estrutura, com miniplayer', () => {
  const todos = [];
  Object.keys(GUIA_PAGINAS).forEach((id) => {
    const html = read(GUIA_PAGINAS[id]);
    const esperados = DSV.EXAMPLES.filter((ex) => ex.estrutura === id);
    const cards = [...html.matchAll(/<article class="guia-exemplo-card" id="exemplo-([a-z-]+)" data-exemplo="([a-z-]+)">/g)];
    assert(cards.length === esperados.length, id + ': esperava ' + esperados.length + ' cards, achei ' + cards.length);
    assert(cards.every((m) => m[1] === m[2] && esperados.some((ex) => ex.id === m[1])), id + ': card fora da estrutura/duplicado');
    const secao = secaoDaPagina(html, 'exemplos');
    assert(secao.indexOf('<h2 id="exemplos-titulo">Exemplos (' + esperados.length + ')</h2>') >= 0, id + ': título Exemplos (N)');
    esperados.forEach((ex) => {
      todos.push(ex.id);
      assert(secao.indexOf('<h3 class="guia-exemplo-nome">' + ex.name + '</h3>') >= 0, id + ': nome divergente ' + ex.id);
      const i = html.indexOf('id="exemplo-' + ex.id + '"');
      const bloco = html.slice(i, html.indexOf('</article>', i));
      assert(/<p class="guia-exemplo-obs">[^<]{20,}<\/p>/.test(bloco), ex.id + ': o que observar ausente/curto');
      assert(bloco.indexOf('<div class="guia-mini" data-guia-mini="' + ex.id + '">') >= 0, ex.id + ': miniplayer ausente');
      assert(bloco.indexOf('data-mini-stage') >= 0 && bloco.indexOf('data-player-action="prev"') >= 0 && bloco.indexOf('data-player-action="play"') >= 0 && bloco.indexOf('data-player-action="next"') >= 0, ex.id + ': controles do miniplayer');
      assert(bloco.indexOf('<span class="guia-player-step" data-player-step>0 / 0</span>') >= 0, ex.id + ': contador do miniplayer');
    });
  });
  assert(todos.length === DSV.EXAMPLES.length && new Set(todos).size === todos.length, 'os 16 exemplos devem aparecer exatamente uma vez');
});
```

Em `tests/e2e/guia.spec.js`:

```js
test('guia: cards têm miniplayers reais que inicializam e navegam passos', async ({ page }) => {
  const casos = [
    ['/guia/array.html', 'array', 'meu-array', '.array-cell'],
    ['/guia/pilha.html', 'pilha', 'pilha-array', '.stack-cell'],
    ['/guia/fila.html', 'fila', 'fila-array', '.queue-cell'],
    ['/guia/lista-encadeada.html', 'lista', 'lista-encadeada', '.list-node'],
    ['/guia/arvore-binaria.html', 'arvore', 'arvore-em-ordem', '.tree-node']
  ];
  for (const [url, id, exemplo, seletor] of casos) {
    await page.goto(url);
    const card = page.locator('#exemplo-' + exemplo);
    await card.scrollIntoViewIfNeeded();
    const mini = card.locator('[data-guia-mini="' + exemplo + '"]');
    await expect(mini).toHaveAttribute('data-player-ready', 'true');
    await expect(mini.locator(seletor).first()).toBeVisible();
    const passo = mini.locator('[data-player-step]');
    await expect(passo).toHaveText(/^\d+ \/ \d+$/);
    const inicial = (await passo.textContent()) || '';
    await mini.locator('[data-player-action="next"]').click();
    await expect(passo).not.toHaveText(inicial);
    await mini.locator('[data-player-action="prev"]').click();
    await expect(passo).toHaveText(inicial);
    await mini.locator('[data-player-action="play"]').click();
    await expect(mini.locator('[data-player-action="play"]')).toHaveAttribute('aria-pressed', 'true');
    await mini.locator('[data-player-action="play"]').click();
    await expect(mini.locator('[data-player-action="play"]')).toHaveAttribute('aria-pressed', 'false');
  }
});

test('guia: todos os cards da página inicializam o miniplayer ao rolar', async ({ page }) => {
  await page.goto('/guia/arvore-binaria.html');
  const cards = page.locator('.guia-exemplo-card');
  await expect(cards).toHaveCount(6);
  for (let i = 0; i < 6; i++) {
    await cards.nth(i).scrollIntoViewIfNeeded();
    await expect(cards.nth(i).locator('[data-guia-mini]')).toHaveAttribute('data-player-ready', 'true');
  }
});
```

- [x] **Step 2: Rodar e ver falhar**

Run: `node tests/run-content.js` → FAIL (cards ausentes).

- [x] **Step 3: Implementar cards, miniplayers, CSS e cobertura**

Adicionar os cards nas 5 páginas (id, nome, observação, mini); implementar `js/guia-player.js` e importar em `js/guia.js`; adicionar CSS de cards/mini (`.guia-exemplos`, `.guia-exemplo-card`, `.guia-mini`, `.guia-player-transport`, `.guia-tbtn`, `.guia-player-step`, `.guia-mini-viz` com altura ~220–260px e `.guia-viz` tokens).

- [x] **Step 4: Rodar os testes e ver passar**

Run: `node tests/run-content.js` → `0 falharam`.
Run: `npx playwright test tests/e2e/guia.spec.js` → todos passam.

- [x] **Step 5: Verificação da tarefa**

Run: `npm test` → exit 0; não commitar.

---

### Task 5: “Abrir exemplo” — diálogo com player completo

**Files:**
- Modify: `js/guia-player.js` (player completo + diálogo), `guia/*.html` (botão abrir em cada card + `<dialog>` uma vez por página), `css/guia.css` (estilos do diálogo/player), `tests/run-content.js`, `tests/e2e/guia.spec.js`

**Interfaces:**
- Consumes: core da Task 4 (`getTrace`, `previewIndex`, `highlightLine`, `pauseAll`, criação de player); `<dialog>` nativo.
- Produces:
  - Em cada card, após o mini: `<button type="button" class="btn guia-exemplo-open" data-exemplo-open="<id>" aria-haspopup="dialog" aria-controls="guiaPlayerDialog">Abrir exemplo</button>`.
  - Uma vez por página, antes do rodapé (ou no fim do main):
    ```html
    <dialog id="guiaPlayerDialog" class="guia-player-dialog" aria-labelledby="guiaPlayerTitle">
      <div class="guia-player-shell">
        <header class="guia-player-head">
          <div><p class="guia-player-kicker">Exemplo</p><h2 id="guiaPlayerTitle" tabindex="-1"></h2></div>
          <button type="button" class="guia-player-close" data-player-close aria-label="Fechar exemplo">×</button>
        </header>
        <p class="guia-player-obs" data-player-obs></p>
        <div class="guia-player-body">
          <section class="guia-player-code" aria-label="Código do exemplo">
            <div class="guia-player-code-head"><span>JavaScript</span><span data-player-line></span></div>
            <pre class="guia-player-code-view" tabindex="0"><code data-player-code></code></pre>
          </section>
          <section class="guia-player-viz" aria-label="Desenho do exemplo">
            <div class="guia-viz guia-player-stage" data-player-stage></div>
            <div class="guia-player-explain" aria-live="polite">
              <span class="guia-player-op" data-player-op></span>
              <span class="guia-player-text" data-player-text></span>
            </div>
            <div class="guia-player-transport" role="group" aria-label="Reprodução do exemplo">
              <button type="button" data-player-action="first" aria-label="Primeiro passo">…</button>
              <button type="button" data-player-action="prev" aria-label="Passo anterior">…</button>
              <button type="button" data-player-action="play" aria-label="Reproduzir" aria-pressed="false">…</button>
              <button type="button" data-player-action="next" aria-label="Próximo passo">…</button>
              <button type="button" data-player-action="last" aria-label="Último passo">…</button>
              <input type="range" data-player-action="slider" aria-label="Progresso da execução" min="0" max="0" value="0">
              <span class="guia-player-step" data-player-step>0 / 0</span>
              <select data-player-action="speed" aria-label="Velocidade de reprodução">
                <option value="0.5">0,5×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option>
              </select>
            </div>
          </section>
        </div>
        <footer class="guia-player-foot">
          <button type="button" class="btn primary" data-player-action="run">Executar</button>
          <span class="guia-player-state" data-player-state>prévia</span>
        </footer>
      </div>
    </dialog>
    ```
  - Comportamento (em `js/guia-player.js`):
    - Clique em `[data-exemplo-open]`: guarda o botão opener, chama `DSV.guiaPlayer.pauseAll()`, abre `dialog.showModal()`, preenche `#guiaPlayerTitle` = nome do exemplo, `[data-player-obs]` = texto `.guia-exemplo-obs` do card, código do exemplo em `[data-player-code]` com linhas `<span class="guia-cline" data-line="N">` (número + linha destacada por `highlightLine`, classe `.is-current` na linha atual), foco em `#guiaPlayerTitle`; inicializa o player completo pausado no `previewIndex`, `[data-player-state]` = `prévia`, `[data-player-step]` = `N / M`, `[data-player-line]` = `linha N`, `[data-player-op]`/`[data-player-text]` da explicação real (`DSV.explainStep` + fallback de `js/home.js`).
    - `run` (Executar): para timer, índice 0, render, se `steps.length > 1` toca (`data-player-state="executando"`); senão estado `fim`.
    - `play`: se estiver no último passo volta a 0; toca; alterna com pausa; atualiza `aria-label` (`Reproduzir`/`Pausar`) e `aria-pressed`; `prev`/`next`/`first`/`last`/`slider` param, vão ao índice, estado `fim` no último passo ou `pausado`; slider atualiza max/valor/`aria-valuetext`; `speed` ajusta intervalo `Math.round(760 / speed)` e reprograma se tocando; timers param no `close`/Esc; botões desabilitados nos limites; pausa em `visibilitychange` oculto.
    - `close`: botão `[data-player-close]`, `Esc` (evento `cancel`/`close` nativo) e clique no backdrop (`ev.target === dialog`) fecham; no evento `close`, para timer, devolve foco ao opener salvo.
    - `js/guia-player.js` expõe/usa `pauseAll()` dos minis; abrir o diálogo pausa qualquer mini que esteja tocando.
  - CSS do diálogo: backdrop escuro, `.guia-player-dialog` centralizado com largura `min(1100px, calc(100vw - 32px))`, altura máxima `calc(100vh - 32px)` com rolagem interna, fundo/cores escopados no design do app (ou chrome + viz), raio 10px, borda, sombra de camada; `::backdrop { background: var(--ds-backdrop) }`; no mobile, folha quase full-width; código/diagrama em duas colunas no desktop, empilhados abaixo de ~900px.

- [x] **Step 1: Escrever os testes (devem falhar)**

Em `tests/run-content.js`:

```js
test('cada card tem "Abrir exemplo" e cada página tem o diálogo do player', () => {
  Object.keys(GUIA_PAGINAS).forEach((id) => {
    const html = read(GUIA_PAGINAS[id]);
    assert((html.match(/<dialog id="guiaPlayerDialog"/g) || []).length === 1, id + ': diálogo único');
    assert(html.indexOf('aria-labelledby="guiaPlayerTitle"') >= 0, id + ': título do diálogo');
    ['data-player-code', 'data-player-stage', 'data-player-op', 'data-player-text', 'data-player-step', 'data-player-state',
     'data-player-action="first"', 'data-player-action="last"', 'data-player-action="slider"', 'data-player-action="speed"', 'data-player-action="run"', 'data-player-close']
      .forEach((attr) => assert(html.indexOf(attr) >= 0, id + ': falta ' + attr));
    DSV.EXAMPLES.filter((ex) => ex.estrutura === id).forEach((ex) => {
      assert(html.indexOf('data-exemplo-open="' + ex.id + '"') >= 0, id + ': botão abrir ausente ' + ex.id);
    });
  });
});
```

Em `tests/e2e/guia.spec.js`:

```js
test('guia: abrir exemplo mostra o player completo no diálogo e fecha com Esc', async ({ page }) => {
  await page.goto('/guia/pilha.html');
  const abrir = page.locator('[data-exemplo-open="pilha-array"]');
  await abrir.click();
  const dialog = page.locator('#guiaPlayerDialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#guiaPlayerTitle')).toHaveText('Pilha com array (push/pop)');
  await expect(dialog.locator('[data-player-code]')).toContainText('pilha.push');
  await expect(dialog.locator('[data-player-stage] .stack-cell').first()).toBeVisible();
  await expect(dialog.locator('[data-player-step]')).toHaveText(/^\d+ \/ \d+$/);
  await expect(dialog.locator('[data-player-state]')).toHaveText('prévia');
  await expect(dialog.locator('[data-player-code] .is-current')).toHaveCount(1);
  await expect(dialog.locator('[data-player-text]')).toHaveText(/\S/);
  await expect(dialog.locator('[data-player-action="speed"]')).toHaveValue('1');
  await dialog.locator('[data-player-action="speed"]').selectOption('4');
  await expect(dialog.locator('[data-player-action="speed"]')).toHaveValue('4');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(abrir).toBeFocused();
});

test('guia: Executar reinicia do passo 1 e play/pause e passo funcionam', async ({ page }) => {
  await page.goto('/guia/fila.html');
  await page.locator('[data-exemplo-open="fila-indices"]').click();
  const dialog = page.locator('#guiaPlayerDialog');
  const passo = dialog.locator('[data-player-step]');
  await dialog.locator('[data-player-action="run"]').click();
  await expect(passo).toHaveText(/^1 \/ \d+$/);
  await expect(dialog.locator('[data-player-state]')).toHaveText('executando');
  await dialog.locator('[data-player-action="play"]').click();
  await expect(dialog.locator('[data-player-state]')).toHaveText('pausado');
  await expect(dialog.locator('[data-player-action="play"]')).toHaveAttribute('aria-pressed', 'false');
  const texto = (await passo.textContent()) || '';
  await dialog.locator('[data-player-action="next"]').click();
  await expect(passo).not.toHaveText(texto);
  await dialog.locator('[data-player-action="prev"]').click();
  await expect(passo).toHaveText(texto);
  await dialog.locator('[data-player-action="last"]').click();
  await expect(dialog.locator('[data-player-state]')).toHaveText('fim');
  await dialog.locator('[data-player-action="play"]').click();
  await expect(dialog.locator('[data-player-state]')).toHaveText('executando');
  await dialog.locator('[data-player-action="run"]').click();
  await dialog.locator('[data-player-action="play"]').click();
  await dialog.locator('[data-player-action="slider"]').evaluate((el) => {
    el.value = '0';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(passo).toHaveText(/^1 \/ \d+$/);
  await dialog.locator('[data-player-close]').click();
  await expect(dialog).not.toBeVisible();
});

test('guia: abrir o diálogo pausa o miniplayer que estava tocando', async ({ page }) => {
  await page.goto('/guia/fila.html');
  const card = page.locator('#exemplo-fila-array');
  await card.scrollIntoViewIfNeeded();
  const mini = card.locator('[data-guia-mini="fila-array"]');
  await expect(mini).toHaveAttribute('data-player-ready', 'true');
  await mini.locator('[data-player-action="play"]').click();
  await expect(mini.locator('[data-player-action="play"]')).toHaveAttribute('aria-pressed', 'true');
  await card.locator('[data-exemplo-open="fila-array"]').click();
  await expect(mini.locator('[data-player-action="play"]')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('[data-player-close]').click();
  await expect(mini.locator('[data-player-action="play"]')).toHaveAttribute('aria-pressed', 'false');
});
```

- [x] **Step 2: Rodar e ver falhar**

Run: `node tests/run-content.js` → FAIL (diálogo/botões ausentes).

- [x] **Step 3: Implementar botão, diálogo, lógica completa e CSS**

Seguir as Interfaces; garantir que `dialog.close()`/`Esc` disparam o evento `close` e devolvem foco; `aria-modal` nativo do `<dialog>`; pausar timer em close; pausar minis ao abrir.

- [x] **Step 4: Rodar os testes e ver passar**

Run: `node tests/run-content.js` → `0 falharam`.
Run: `npx playwright test tests/e2e/guia.spec.js` → todos passam (inclui axe/360 depois de adicionar diálogo e cards ao estado normal).

- [x] **Step 5: Verificação da tarefa**

Run: `npm test` → exit 0; não commitar.

---

### Task 6: Landing — demo e fluxo para o Guia

**Files:**
- Modify: `index.html` (link da demo), `js/home.js` (DEMOS com página/nome; `updateTransport` sem `visualizador.html?exemplo`), `tests/e2e/home.spec.js`, `tests/run-content.js`

**Interfaces:**
- Consumes: páginas `guia/*.html` e ids `exemplo-<id>` dos cards (Task 4).
- Produces:
  - `index.html`:
    ```html
    <a class="demo-open" id="demoOpen" href="guia/arvore-binaria.html" aria-label="Ler sobre a estrutura no Guia" title="Ler sobre a estrutura no Guia">
      <span class="demo-open-long">Ler sobre esta estrutura</span>
      <span class="demo-open-short">Guia</span>
      …
    </a>
    ```
  - `js/home.js`: `DEMOS` ganha `pagina` e `nome` (`arvore-busca` → `guia/arvore-binaria.html`/`Árvore binária`; `pilha-array` → `guia/pilha.html`/`Pilha`; `fila-array` → `guia/fila.html`/`Fila`; `lista-encadeada` → `guia/lista-encadeada.html`/`Lista encadeada`; `meu-array` → `guia/array.html`/`Array`). Em `updateTransport(d)`: `els.open.href = DEMOS[d.id].pagina; els.open.title = 'Ler sobre ' + nome + ' no Guia'; els.open.setAttribute('aria-label', nome ? 'Ler sobre ' + nome + ' no Guia' : 'Ler sobre a estrutura no Guia');` (sem `&passo`/`?exemplo`).
  - `tests/e2e/home.spec.js`: expectativas de `#demoOpen` viram `guia/arvore-binaria.html` (inicial e após passos) e `guia/pilha.html` (após escolher Pilha); `aria-label` coerente; novo teste dos CTAs/rodapé: hero `guia/pilha.html`; `#demoOpen` muda com a estrutura (ex.: `meu-array` → `guia/array.html`); links `guia/arvore-binaria.html#exemplo-arvore-busca` e `guia/fila.html#exemplo-fila-indices` abrem as páginas com o card visível (`#exemplo-arvore-busca`, `#exemplo-fila-indices`).
  - `tests/run-content.js`:
    ```js
    test('Landing não expõe mais exemplos pelo Visualizador', () => {
      const html = read('index.html');
      assert(html.indexOf('visualizador.html?exemplo=') < 0, 'Landing não pode linkar exemplo no Visualizador');
      assert(/id="demoOpen" href="guia\/arvore-binaria\.html"/.test(html), 'demo aponta para a página da árvore');
      assert(html.indexOf('class="pill pill-outline" href="guia/index.html">Ver os 16 exemplos</a>') >= 0, 'fecho → hub');
      assert(read('guia/arvore-binaria.html').indexOf('id="exemplo-arvore-busca"') >= 0, 'âncora do rodapé (árvore)');
      assert(read('guia/fila.html').indexOf('id="exemplo-fila-indices"') >= 0, 'âncora do rodapé (fila)');
    });
    ```

- [x] **Step 1: Atualizar os testes (devem falhar)**

Aplicar as mudanças em `tests/e2e/home.spec.js` e acrescentar o teste acima em `tests/run-content.js`; rodar `npx playwright test tests/e2e/home.spec.js` (falha) e `node tests/run-content.js` (falha).

- [x] **Step 2: Implementar HTML/JS da demo**

Alterar `index.html` e `js/home.js` conforme Interfaces; manter a demo e seus data-attributes (o `id="demoOpen"` permanece para os testes e CSS).

- [x] **Step 3: Rodar os testes e ver passar**

Run: `node tests/run-content.js` → `0 falharam`.
Run: `npx playwright test tests/e2e/home.spec.js` → todos passam.

- [x] **Step 4: Verificação da tarefa**

Run: `npm test` → exit 0; não commitar.

---

### Task 7: Preparar os testes do Visualizador para carregar código pelo editor

**Files:**
- Create: `tests/e2e/_exemplos.js`
- Modify: `tests/run-ui-smoke.js`, `tests/e2e/edviz.spec.js`, `tests/e2e/stress.spec.js`

**Interfaces:**
- Consumes: app atual (ainda com exemplos) e `js/examples.js`.
- Produces:
  - `tests/e2e/_exemplos.js` (helper Node, não é spec):
    ```js
    const fs = require('fs');
    const path = require('path');
    const vm = require('vm');
    const context = { window: {} };
    vm.createContext(context);
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'examples.js'), 'utf8'), context);
    const EXEMPLOS = context.window.DSV.EXAMPLES;
    function exemplo(id) {
      const ex = EXEMPLOS.find((e) => e.id === id);
      if (!ex) throw new Error('exemplo desconhecido: ' + id);
      return ex;
    }
    async function carregarExemplo(page, id) {
      const ex = exemplo(id);
      await page.evaluate((codigo) => {
        const el = document.getElementById('code');
        el.value = codigo;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }, ex.code);
      await page.evaluate(() => {
        document.getElementById('btnRun').click();
        const play = document.getElementById('btnPlay');
        if (play.textContent === '❚❚') play.click();
        const first = document.getElementById('btnFirst');
        if (!first.disabled) first.click();
      });
    }
    module.exports = { EXEMPLOS, exemplo, carregarExemplo };
    ```
  - `tests/e2e/edviz.spec.js`: importar `carregarExemplo`; `executarPausado(page, id)` passa a chamar `carregarExemplo(page, id)` (a assinatura dos call sites não muda). `trocarExemplo` continua apenas para testes que ainda exercitam abas/persistência por aba até a Task 8.
  - `tests/e2e/stress.spec.js`: `preparar(page, exemplo)` = `goto('/visualizador.html')` + `carregarExemplo(page, exemplo)`.
  - `tests/run-ui-smoke.js`: helper `loadExample(id)`:
    ```js
    function loadExample(id) {
      const ex = DSV.EXAMPLES.filter((e) => e.id === id)[0];
      assert(ex, 'exemplo conhecido: ' + id);
      $('code').value = ex.code;
      fire('code', 'input');
      fire('btnRun', 'click');
      if ($('btnPlay').textContent === '❚❚') fire('btnPlay', 'click');
      if (!$('btnFirst').disabled) fire('btnFirst', 'click');
    }
    ```
    Usar `loadExample(exId)` no início de `snapshotExample` e substituir todos os blocos `$('exampleSelect').value = 'x'; fire('exampleSelect', 'change');` fora dos testes de seletor/abas por `loadExample('x');`; ajustar `snapshotExample` para não depender de `exampleSelect` (o passo inicial já é 0). Manter temporariamente os testes específicos do seletor/abas intactos.

- [x] **Step 1: Criar helper e migrar harnesses de setup**

Implementar conforme Interfaces; ajustar os testes que falharem por causa da diferença de estado inicial (o código carrega direto no passo 0 em vez de preview), sem remover ainda recursos do app.

- [x] **Step 2: Rodar os testes e ver passar**

Run: `npm test`
Expected: exit 0 (214 núcleo, UI smoke com os novos helpers, conteúdo).
Run: `npx playwright test tests/e2e/edviz.spec.js tests/e2e/stress.spec.js`
Expected: todos passam.

- [x] **Step 3: Verificação da tarefa**

Run: `git status --short` → alterações restritas aos testes; não commitar.

---

### Task 8: Visualizador livre — remover exemplos (código + testes)

**Files:**
- Modify: `visualizador.html`, `js/app.js`, `js/main.js`, `css/visualizador.css`
- Modify: `tests/run-ui-smoke.js`, `tests/e2e/edviz.spec.js`, `tests/e2e/a11y.spec.js`, `tests/run-content.js`
- Create: `tests/e2e/visualizador-livre.spec.js`

**Interfaces:**
- Consumes: app atual; helper `carregarExemplo` (Task 7).
- Produces:
  - `visualizador.html`:
    - Remover `<select id="exampleSelect">` e `<div class="tabs" id="tabs">`; em `.code-head-top`, deixar `<span class="code-label">JavaScript</span>` e `.code-actions`.
    - `<textarea id="code" … placeholder="Escreva seu JavaScript aqui — Ctrl+Enter executa">`.
    - `<a id="linkGuia" class="menu-item" href="guia/index.html" title="Estruturas de dados">` (mantém texto “Guia de estruturas”).
    - Dentro de `#vizPanel`, depois de `#structure`: `<div id="vizEmptyHint" class="viz-empty-hint" hidden><span>Escreva seu JavaScript no <b>Código</b> e clique em <b>Executar</b> — ou conheça as estruturas e os exemplos no <a href="guia/index.html">Guia de estruturas</a>.</span></div>`.
    - Ajuda (`#helpDialog`): `<li>Abra o <b>Código</b> — no topo ou na aba lateral do desenho — e escreva seu JavaScript. No desktop, o código fica ao lado do desenho; em telas estreitas, abre como uma folha sobre ele e fecha pelo mesmo botão. Para conhecer as estruturas e ver exemplos, use o <a href="guia/index.html">Guia de estruturas</a> no menu.</li>`; no item 2 remover a frase “Na primeira visita, o portal abre em prévia no terceiro passo com conteúdo; Executar reinicia do começo.”; nenhum texto “Escolha um exemplo”.
  - `js/app.js`:
    - Remover `els.tabs`, `els.exampleSelect`, `els.linkGuia`, `GUIA`/`updateGuiaLink`, `state.tabs`, `state.activeTab`, `state.buffers`, `state.preview` (e referências), `previewFirstStructure`, `loadExample`, `openTab`, `closeTab`, `renderTabs`, `orderedExamples`, `applyDeepLink`, `saveBuffers`, `STORAGE_EX`/`STORAGE_BUFFERS` como conceito ativo, listeners de `exampleSelect`/`tabs`. Adicionar `els.vizEmptyHint = $('vizEmptyHint')`.
    - Persistência única: `STORAGE_CODE = 'edviz.code'`; `onEdit()` grava `els.code.value` em `edviz.code` (sem `state.buffers`).
    - Carga inicial (`loadSavedCode()`): se `localStorage['edviz.buffers']` existir, migrar o buffer de `localStorage['edviz.example']` (ou o primeiro buffer string) para `edviz.code`, apagar `edviz.buffers` e `edviz.example`; senão usar `edviz.code`, senão `''`. Definir `els.code.value`; chamar `onEdit()`; `fitCodeColumn()`; `run()` (código vazio → 0 passos → palco vazio + `#vizEmptyHint` visível; código salvo → executa e mostra primeiro passo).
    - `goto()` (e/ou `updateViz`): alternar `els.vizEmptyHint.hidden = !( !steps().length && !(state.trace && state.trace.error) )`; ajustar também na inicialização/erro.
    - Redirect legado no topo do IIFE (antes de `checkDomContract` e de qualquer binding): mapa `EXEMPLO_PAGINA` com os 16 ids → `guia/<pagina>.html`; se `window.location.search` tiver `exemplo` conhecido e `window.location.replace` existir, chamar `replace('guia/' + pagina)` e `return` do IIFE; id desconhecido ou sem `location` não redireciona.
    - `visualizador.css`: adicionar `.code-label` e `.viz-empty-hint` (posicionado dentro de `#vizPanel` com `position: relative`, sem cobrir o desenho útil), ajustar alinhamento de `.code-head-top`; remover regras mortas específicas de `#exampleSelect`/`.tabs`/`.tab-name`/`.tab-close`/`.is-multiple-tabs`.
  - `js/main.js`: remover `import './examples.js';`.
  - `tests/run-ui-smoke.js`: substituir `'init executou: exemplo padrão renderiza a pilha'` por `'init executou: editor vazio e palco orientam o primeiro uso'` (assert `code.value === ''`, `stepLabel === '0 / 0'`, `structure.innerHTML` contém `empty`, `vizEmptyHint.hidden === false`); remover testes `abas de código: clique do meio fecha a aba`, `abas de código: botão do meio não dispara rolagem automática`, `seletor de exemplos: ordem da disciplina (array → árvores binárias)`, `abas: cada exemplo guarda o próprio código`; ajustar o bloco `[edição, debug e buffer por aba]` para edição/debug com persas em `edviz.code` (ex.: editar libera, debug bloqueia edição e não altera `storage['edviz.code']`, salvar código persiste em `edviz.code`); remover asserts restantes de `exampleSelect`/`tabs`/`edviz.buffers`.
  - `tests/e2e/edviz.spec.js`: remover `trocarExemplo` e os testes extintos (`primeiro contato mostra a estrutura…`, `trocar de exemplo abre em prévia…`, `persistência: código por aba…`, `migração: edviz.code antigo vira o buffer…`, `abas do editor: navegação por teclado…`, `cabeçalho do roteiro comporta várias abas…`, `topbar: Guia acompanha a estrutura ativa…`); adaptar `abas e divisória não avançam a execução` para cobrir só a divisória (renomear); nos demais, `executarPausado` continua via `carregarExemplo` (Task 7). No teste do menu Mais, `#linkGuia` deve ser `'guia/index.html'`.
  - `tests/e2e/a11y.spec.js`: em `conferirEstruturaA11y`, remover `#exampleSelect`; manter `#structureSelect`.
  - `tests/e2e/visualizador-livre.spec.js` (novo):
    - `'visualizador: sem seletor/abas de exemplo e com estado vazio orientando'`: goto `/visualizador.html`; não existem `#exampleSelect`, `#tabs`; `#code` vazio com placeholder contendo “Escreva”; `#vizEmptyHint` visível com link `guia/index.html`; `#stepLabel` = `0 / 0`; `#linkGuia` href `guia/index.html`; sem erros de página.
    - `'visualizador: ?exemplo legado redireciona para a página da estrutura'`: `/visualizador.html?exemplo=pilha-array` → URL `/guia/pilha.html`, `h1` Pilha; `/visualizador.html?exemplo=arvore-bst-remocao` → `/guia/arvore-binaria.html`; `/visualizador.html?exemplo=nao-existe` permanece em `/visualizador.html?exemplo=nao-existe` com editor vazio e sem redirect.
    - `'visualizador: código próprio executa e persiste em um único buffer'`: preencher `#code` com `const pilha = []; pilha.push(10); pilha.push(20);`; `#btnRun`; pausar; `#btnFirst`; verificar `#canvasTitle` contém Pilha e `.stack-cell` > 0; recarregar e conferir `#code` com o valor; `localStorage.getItem('edviz.code')` contém o código.
    - `'visualizador: migração de edviz.buffers para edviz.code'`: `addInitScript` definindo `edviz.buffers` JSON com `pilha-array` e `fila-array` e `edviz.example = 'pilha-array'`; goto → `#code` = código do buffer de `pilha-array`; `edviz.code` salvo; `edviz.buffers` e `edviz.example` removidos; segundo caso com `edviz.code` já existente + buffers antigos → `edviz.code` preservado.
    - `'visualizador: ajuda e menu citam o Guia e não mencionam escolher exemplo'`: abrir menu Mais e ajuda; `#linkGuia` href `guia/index.html`; `#helpDialog` contém link `guia/index.html` e não contém “Escolha um exemplo”.
  - `tests/run-content.js`: adicionar teste:
    ```js
    test('o Visualizador não oferece exemplos e aponta para o Guia', () => {
      const vis = read('visualizador.html');
      assert(vis.indexOf('id="exampleSelect"') < 0 && vis.indexOf('id="tabs"') < 0, 'sem seletor/abas de exemplo');
      assert(/<textarea(?=[^>]*id="code")(?=[^>]*placeholder="[^"]*Escreva)[^>]*>/.test(vis), 'placeholder do editor');
      assert(vis.indexOf('id="vizEmptyHint"') >= 0 && vis.indexOf('<a href="guia/index.html">Guia de estruturas</a>') >= 0, 'hint com link do Guia');
      assert(vis.indexOf('Escolha um exemplo') < 0, 'ajuda sem "Escolha um exemplo"');
      const app = read('js/app.js');
      ['exampleSelect', 'previewFirstStructure', 'openTab', 'closeTab', 'renderTabs', 'DSV.EXAMPLES'].forEach((termo) => {
        assert(app.indexOf(termo) < 0, 'app.js ainda contém ' + termo);
      });
      assert(read('js/main.js').indexOf('examples.js') < 0, 'main.js não importa exemplos');
      ['index.html', 'guia/index.html', ...Object.values(GUIA_PAGINAS)].forEach((arquivo) => {
        assert(read(arquivo).indexOf('visualizador.html?exemplo=') < 0, arquivo + ': link a exemplo no Visualizador');
      });
    });
    ```
    (o `placeholder` pode ficar em qualquer posição no `<textarea>`; o teste usa lookaheads).

- [x] **Step 1: Escrever/atualizar os testes primeiro**

Adicionar `visualizador-livre.spec.js` e o teste de conteúdo; atualizar `run-ui-smoke.js`, `edviz.spec.js`, `a11y.spec.js` conforme Interfaces (os testes devem falhar: `#exampleSelect`/`#tabs` ainda existem, redirect/placeholder/migração ainda não).

Run: `npm test` → FAIL.
Run: `npx playwright test tests/e2e/visualizador-livre.spec.js` → FAIL.

- [x] **Step 2: Implementar o Visualizador livre**

Aplicar as mudanças em `visualizador.html`, `js/app.js`, `js/main.js`, `css/visualizador.css` conforme Interfaces; garantir `checkDomContract` sem ids removidos e com `vizEmptyHint`; garantir que `run()` com código vazio não gera erro e mostra o hint; timers/estado do app continuam funcionando no código do usuário.

- [x] **Step 3: Rodar os testes e ver passar**

Run: `npm test` → exit 0.
Run: `npx playwright test tests/e2e/edviz.spec.js tests/e2e/visualizador-livre.spec.js tests/e2e/a11y.spec.js tests/e2e/stress.spec.js tests/e2e/guia.spec.js tests/e2e/home.spec.js` → todos passam.

- [x] **Step 4: Verificação da tarefa**

Run: `npm run build` → exit 0; não commitar.

---

### Task 9: Documentação do projeto

**Files:**
- Modify: `DESIGN.md`, `README.md`, `PRODUCT.md`

**Interfaces:**
- Consumes: comportamento entregue nas Tasks 1–8.
- Produces:

- [x] **Step 1: Atualizar `DESIGN.md`**

- Na seção de superfícies: `Guia (Read)` agora é hub + 5 páginas de estrutura; manter a tabela de notas de implementação com `guia/index.html` + `guia/{array,pilha,fila,lista-encadeada,arvore-binaria}.html`, `css/guia.css`, `js/guia.js` (entrada), `guia-chrome.js`, `guia-lab-data.js`, `guia-lab.js`, `guia-player.js`.
- Documentar: hero com placa de analogia + figura técnica interativa; laboratório real (preview/passo final, código gerado só com uso, desfazer/limpar/validação); cards com miniplayer real; diálogo do player (prévia, Executar, play/pause, velocidade, Esc/foco); moldura `.guia-viz` One Dark escopada; sem revelações de rolagem.
- Documentar o Visualizador sem exemplos: editor único vazio com placeholder + dica com link ao Guia, persistência `edviz.code`, redirect `?exemplo=` legado, `js/main.js` sem `examples.js`; remover menções a abas/seletor/prévia de exemplos.
- Atualizar a nota de testes/fluxo para citar `tests/e2e/guia.spec.js`, `visualizador-livre.spec.js`, cobertura do `run-content.js`.

- [x] **Step 2: Atualizar `README.md`**

- Fluxo: Landing → hub do Guia → página da estrutura (explicação + laboratório + figura + exemplos com miniplayer/player) → Visualizador para código próprio.
- Seção “Guia de estruturas”: descrever as 6 páginas, o laboratório real, a figura anotada e os players; deixar claro que o Visualizador não tem mais exemplos (e que `?exemplo=` legado redireciona).
- “Estrutura do projeto”: atualizar árvore (`guia/...`, `css/guia.css`, `js/guia*.js`, `tests/e2e/_exemplos.js`, `tests/e2e/visualizador-livre.spec.js`) e contagem de HTMLs do Vite (8).
- “Testes”: descrever a cobertura nova (labs, miniplayers, diálogo, redirect/migração, hub).

- [x] **Step 3: Atualizar `PRODUCT.md`**

- `Operating Context`: fluxo Landing → Guia → Visualizador; Visualizador para código livre do usuário, sem catálogo de exemplos.
- `Capabilities and Constraints → Capacidades confirmadas`: atualizar o bullet do Guia (hub + 5 páginas, laboratório real, figura interativa, cards com miniplayer/player completo) e registrar o Visualizador sem exemplos; manter a direção futura sem inventar métricas/depoimentos.

- [x] **Step 4: Verificar**

Run: `git diff --stat -- DESIGN.md README.md PRODUCT.md` → três arquivos modificados.
Run: `npm test` → exit 0; não commitar.

---

### Task 10: Verificação final

**Files:** nenhum; apenas verificação (se algo falhar, corrigir na task dona).

**Interfaces:**
- Consumes: tudo das Tasks 1–9.
- Produces: evidência de aceite.

- [x] **Step 1: Suíte Node completa**

Run: `npm test`
Expected: exit 0; `Testes de conteúdo` sem falhas; UI smoke e núcleo sem falhas.

- [x] **Step 2: Build de produção**

Run: `npm run build`
Expected: exit 0; `dist/guia/index.html` e as 5 páginas em `dist/guia/` presentes; `dist/guia.html` ausente; `dist/visualizador.html` sem `exampleSelect`/`tabs`.

- [x] **Step 3: Suíte e2e completa (Chromium + Firefox)**

Run: `npm run test:e2e`
Expected: exit 0; todos os specs passam (`home`, `edviz`, `guia`, `visualizador-livre`, `a11y`, `stress`), incluindo axe, 360px, reduced motion, teclado e diálogo.

- [x] **Step 4: Conferência final sem commit**

Run: `git status --short` e `git diff --stat`
Expected: apenas os arquivos previstos no spec/plano; nenhuma mudança em módulos do núcleo; não executar commit/push.
