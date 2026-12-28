# Guia de Estruturas de Dados Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Entregar o `guia.html`, terceira superfície do ED Viz entre a Landing e o Visualizador, com explicação simples das 5 estruturas, como ler o desenho real do Visualizador e todos os 16 exemplos agrupados por estrutura, seguindo o design system da Landing.

**Architecture:** Página estática MPV de HTML puro (`guia.html`) que carrega `css/fonts.css`, `css/tokens.css`, `css/home.css` e `css/guia.css`; header/rodapé têm o markup copiado da Landing com os links ajustados. O conteúdo e as listas de exemplos são HTML estático (funcionam sem JS); `js/guia.js` só faz melhorias progressivas (estado `.is-scrolled` do header e destaque da seção atual no índice "Nesta página"). A Landing e o Visualizador passam a apontar para `guia.html#<estrutura>`, e `js/examples.js` continua a fonte da verdade, protegida por testes de conteúdo.

**Tech Stack:** HTML/CSS/JS puro (IIFE, sem dependências novas), Vite multi-page, Playwright + axe (Chromium + Firefox), testes Node sem navegador.

**Spec:** `docs/superpowers/specs/2026-12-22-guia-estruturas-design.md`

## Global Constraints

- Nada de commit, push, PR, merge, rebase, checkout ou stash: as mudanças ficam na branch ativa e o usuário commita. Nenhuma etapa do plano executa `git commit`.
- Zero dependências novas de runtime; HTML/CSS/JS puro; JS em IIFE; sem script inline (CSP `script-src 'self'`).
- Conteúdo e links de exemplo do Guia são HTML estático e precisam funcionar sem JavaScript; nenhum `data-reveal` ou animação de revelação no Guia.
- `js/examples.js` é a fonte da verdade dos exemplos (ids, nomes e `estrutura`); não alterar `js/examples.js`, interpretador, `js/views.js`, `js/anim.js`, `css/tokens.css`, `css/home.css`, `css/visualizador.css` nem `vercel.json`.
- Ordem fixa das seções e âncoras: `array` → `pilha` → `fila` → `lista` → `arvore`. Títulos: `Array`, `Pilha`, `Fila`, `Lista encadeada`, `Árvore binária`; Pilha leva a tag `comece aqui`.
- Rótulos reais do Visualizador no bloco "Como ler no desenho": Array `#items`, `#tamanho`, `tracejada`, `buraco`; Pilha `← topo`, `base`; Fila `FRONT`, `REAR`; Lista `HEAD`, `TAIL`, `NEXT`, `PREV`, `∅`; Árvore `nó ativo`, `visitados`. Ilustrações do Guia não podem usar `FRENTE`, `FIM`, `INÍCIO`, `VALOR`, `PRÓXIMO`, `RAIZ`, `ALVO` nem `null` como texto de SVG.
- Home e Guia (superfícies editoriais) usam o sistema da Landing: canvas `#09090D`, Ocean `#35B8C8` só em ação/foco/seleção, Geist Sans para leitura, Geist Mono para código/índices/rótulos técnicos, hairlines de 1px; sem âmbar, sem One Dark fora de escopo, sem sombra decorativa.
- Acessibilidade: `lang="pt-BR"`, um único `h1`, skip link, foco visível, texto funcional ≥ 11px, contraste ≥ 4,5:1, 360px sem rolagem horizontal, axe sem violações críticas/sérias, `prefers-reduced-motion` respeitado.
- Links de exemplo do Guia usam `visualizador.html?exemplo=<id>` sem `&passo=`; header/rodapé do Guia copiam o markup da Landing (MPA sem includes; não criar plugin de build nem injeção via JS).
- Toda etapa termina com o comando de verificação indicado e exit code 0 real; nunca usar `|| true`.

## Review Focus

1. **Links da Landing depois da troca de navegação:** nenhum `href="#estruturas"` residual na Landing; cartões vão para `guia.html#<estrutura>`, CTA do fecho e rodapé apontam para `guia.html` — coberto em Task 5 (`tests/run-content.js` + `tests/e2e/home.spec.js`).
2. **Âncora escondida atrás do header fixo:** clicar em "Nesta página" precisa pousar a seção a exatamente 72px do topo — coberto em Task 2 (`tests/e2e/guia.spec.js`, quando a página já tem altura para rolar até `#fila`).
3. **Rolagem horizontal em 360px com o conteúdo real:** texto, blocos, SVG e linhas de exemplo não podem estourar a largura — coberto em Task 1 e reexecutado em Tasks 2, 3, 4 e 6.
4. **Ordem e anel de foco por teclado:** os links novos do índice e de exemplo são alcançáveis por Tab com `:focus-visible` visível — coberto em Task 2 (`tests/e2e/guia.spec.js`).
5. **Melhoria progressiva do JS:** Guia continua legível e navegável sem JavaScript, e o índice ativo/estado do header não fica preso nem some ao rolar — coberto em Task 6 (`tests/e2e/guia.spec.js`).

---

### Task 1: Página do Guia, estilos e entrada no build

**Files:**
- Create: `guia.html` (casca completa: head/meta, sprite, header, intro, layout, índice, 5 seções com cabeçalho, rodapé — ainda sem blocos de conteúdo)
- Create: `css/guia.css` (todas as regras de leitura/documentação do Guia)
- Create: `tests/e2e/guia.spec.js` (testes-base)
- Modify: `vite.config.mjs` (adicionar `guia.html` às entradas)
- Modify: `tests/run-content.js` (`paginas()`, `PAGINAS`, teste de âncoras/ordem/índice)

**Interfaces:**
- Consumes: classes e tokens existentes de `css/home.css` e `css/tokens.css` (`site-header`, `site-wrap`, `site-nav`, `site-menu`, `site-footer`, `footer-grid`, `footer-col`, `footer-base`, `estrutura-art`, `ea-*`, `icon`, `skip`, `sprite`, `--ds-*`).
- Produces:
  - `guia.html` com `<body class="site guia-page">`; `<header class="site-header">` replicando a Landing com nav `Guia` (`href="guia.html" aria-current="page"`), `Como funciona` (`index.html#como-funciona`), `Sala de aula` (`index.html#sala`) e botão `Abrir o Visualizador` (`visualizador.html`).
  - `<main id="conteudo">` com `header.guia-head` (`h1` = `Guia de estruturas de dados`, `.guia-lead`, `.guia-meta`, `.guia-howto`), `.guia-layout` contendo `<nav class="guia-toc" aria-labelledby="guia-toc-titulo">` (título `<p class="guia-toc-title" id="guia-toc-titulo">Nesta página</p>` e 5 links `href="#<estrutura>"`) e `<article class="guia-article">`.
  - Cada seção: `<section class="guia-section" id="<estrutura>" aria-labelledby="guia-<estrutura>-titulo">` com `<header class="guia-section-head">`, `<span class="guia-num" aria-hidden="true">01</span>`…`05`, `<h2 id="guia-<estrutura>-titulo">`, `<p class="guia-section-meta">N exemplo(s) · <característica></p>` e, na Pilha, `<span class="guia-start">comece aqui</span>` dentro da meta.
  - Links das colunas do rodapé do Guia: Produto (`Abrir o Visualizador` → `visualizador.html`, `Como funciona` → `index.html#como-funciona`, `Guia de estruturas` → `guia.html`), Estruturas (`guia.html#<estrutura>`), Aprender (`index.html#sala`, `visualizador.html?exemplo=arvore-busca`, `visualizador.html?exemplo=fila-indices`), Projeto (links externos do repo/licença), base igual à da Landing.
  - `js/examples.js` não é tocado; `vite.config.mjs` passa a ter `resolve(root, 'guia.html')` em `build.rollupOptions.input`.

- [x] **Step 1: Escrever os testes que falham**

Em `tests/run-content.js`:

```js
const PAGINAS = {
  array: 'guia.html',
  pilha: 'guia.html',
  fila: 'guia.html',
  lista: 'guia.html',
  arvore: 'guia.html'
};
```

Trocar `paginas()` por:

```js
function paginas() {
  return ['index.html', 'guia.html', 'visualizador.html'];
}
```

Trocar o teste `'toda estrutura tem página e pelo menos um exemplo'` por:

```js
test('toda estrutura tem página e pelo menos um exemplo', () => {
  Object.keys(PAGINAS).forEach((id) => {
    assert(fs.existsSync(path.join(root, PAGINAS[id])), 'página ausente: ' + PAGINAS[id]);
    const html = read(PAGINAS[id]);
    assert(new RegExp('<section class="guia-section" id="' + id + '"').test(html), 'seção ausente no guia: ' + id);
    const exemplos = DSV.EXAMPLES.filter((ex) => ex.estrutura === id);
    assert(exemplos.length > 0, 'estrutura sem exemplo: ' + id);
  });
});
```

Adicionar, depois do bloco `[exemplos x guia]`:

```js
console.log('\n[guia: estrutura e índice]');

test('o guia tem as cinco seções na ordem e o índice "Nesta página"', () => {
  const html = read('guia.html');
  const ordem = ['array', 'pilha', 'fila', 'lista', 'arvore'];
  const posicoes = ordem.map((id) => html.indexOf('<section class="guia-section" id="' + id + '"'));
  assert(posicoes.every((p, i) => p > 0 && (i === 0 || p > posicoes[i - 1])), 'seções do guia fora de ordem');
  const toc = /<nav class="guia-toc" aria-labelledby="guia-toc-titulo">[\s\S]*?<\/nav>/.exec(html);
  assert(toc, 'índice "Nesta página" ausente');
  ordem.forEach((id) => assert(toc[0].indexOf('href="#' + id + '"') >= 0, 'âncora ausente no índice: ' + id));
  assert(html.indexOf('<h1>Guia de estruturas de dados</h1>') >= 0, 'h1 do guia divergente');
});
```

Criar `tests/e2e/guia.spec.js`:

```js
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test.afterEach(async ({ page }) => {
  await page.close().catch(() => {});
});

test('guia: abre com o template do site, as cinco seções e o índice', async ({ page }) => {
  await page.goto('/guia.html');
  await expect(page).toHaveTitle(/Guia de estruturas de dados — ED Viz/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Guia de estruturas de dados');
  await expect(page.locator('.guia-section')).toHaveCount(5);
  await expect(page.locator('.guia-toc a')).toHaveCount(5);
  await expect(page.locator('.site-nav a[href="guia.html"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.footer-col a[href="guia.html"]')).toHaveText('Guia de estruturas');
  await expect(page.locator('[data-reveal]')).toHaveCount(0);
});

test('guia: em 360px não há rolagem horizontal e o menu móvel abre', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/guia.html');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
  await page.click('.site-menu summary');
  await expect(page.locator('.site-menu-panel')).toBeVisible();
  await expect(page.locator('.site-menu-panel a')).toHaveCount(4);
});

test('guia: acessibilidade sem violações críticas ou sérias', async ({ page }) => {
  await page.goto('/guia.html');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const graves = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  expect(graves.map((v) => v.id)).toEqual([]);
});
```

- [x] **Step 2: Rodar os testes e ver falhar**

Run: `node tests/run-content.js`
Expected: FAIL em `guia.html` inexistente / `ENOENT`.

Run: `npx playwright test tests/e2e/guia.spec.js`
Expected: FAIL ao abrir `/guia.html` (404) e o build não conter a página.

- [x] **Step 3: Implementar a casca da página, o CSS e o build**

Em `vite.config.mjs`, incluir `resolve(root, 'guia.html')` no array `input` (entre `index.html` e `visualizador.html`).

Criar `guia.html` com:

- `<head>`: charset, viewport, `theme-color` `#09090D`, `<title>Guia de estruturas de dados — ED Viz</title>`, meta description aberta e OG no padrão de `index.html` (`og:type=website`, `og:locale=pt_BR`, `og:site_name=ED Viz`, `og:title`, `og:description`, `twitter:card=summary`), favicons SVG/PNG, preload das duas fontes, e os stylesheets `css/fonts.css`, `css/tokens.css`, `css/home.css`, `css/guia.css` nessa ordem.
- `body.site.guia-page`, skip link e o mesmo `<svg class="sprite">` de `index.html` com os símbolos usados (basta copiar o bloco inteiro do sprite).
- Header copiado da Landing com a nav indicada em Interfaces (desktop e painel móvel com `aria-current="page"` no link Guia nas duas versões; acessos extras no menu móvel: `Abrir o Visualizador`).
- `<main id="conteudo">` com:

```html
<div class="site-wrap">
  <header class="guia-head">
    <h1>Guia de estruturas de dados</h1>
    <p class="guia-lead">O que cada estrutura é, como ela funciona e como ler o desenho no Visualizador — com os exemplos do ED Viz para abrir e rodar.</p>
    <p class="guia-meta">5 estruturas · 16 exemplos executáveis · em português</p>
    <p class="guia-howto">Cada seção segue a mesma ordem: <b>O que é</b> → <b>Como funciona</b> → <b>Como ler no desenho</b> → <b>Erros comuns</b> → <b>Exemplos</b>.</p>
  </header>
  <div class="guia-layout">
    <nav class="guia-toc" aria-labelledby="guia-toc-titulo">
      <p class="guia-toc-title" id="guia-toc-titulo">Nesta página</p>
      <ol>
        <li><a href="#array"><span class="guia-toc-num">01</span> Array</a></li>
        <li><a href="#pilha"><span class="guia-toc-num">02</span> Pilha</a></li>
        <li><a href="#fila"><span class="guia-toc-num">03</span> Fila</a></li>
        <li><a href="#lista"><span class="guia-toc-num">04</span> Lista encadeada</a></li>
        <li><a href="#arvore"><span class="guia-toc-num">05</span> Árvore binária</a></li>
      </ol>
    </nav>
    <article class="guia-article">
      <section class="guia-section" id="array" aria-labelledby="guia-array-titulo">
        <header class="guia-section-head">
          <span class="guia-num" aria-hidden="true">01</span>
          <div>
            <h2 id="guia-array-titulo">Array</h2>
            <p class="guia-section-meta">1 exemplo · acesso O(1) por índice</p>
          </div>
        </header>
      </section>
      <section class="guia-section" id="pilha" aria-labelledby="guia-pilha-titulo">
        <header class="guia-section-head">
          <span class="guia-num" aria-hidden="true">02</span>
          <div>
            <h2 id="guia-pilha-titulo">Pilha</h2>
            <p class="guia-section-meta">2 exemplos · LIFO <span class="guia-start">comece aqui</span></p>
          </div>
        </header>
      </section>
      <section class="guia-section" id="fila" aria-labelledby="guia-fila-titulo">
        <header class="guia-section-head">
          <span class="guia-num" aria-hidden="true">03</span>
          <div>
            <h2 id="guia-fila-titulo">Fila</h2>
            <p class="guia-section-meta">4 exemplos · FIFO</p>
          </div>
        </header>
      </section>
      <section class="guia-section" id="lista" aria-labelledby="guia-lista-titulo">
        <header class="guia-section-head">
          <span class="guia-num" aria-hidden="true">04</span>
          <div>
            <h2 id="guia-lista-titulo">Lista encadeada</h2>
            <p class="guia-section-meta">3 exemplos · nós e ponteiros</p>
          </div>
        </header>
      </section>
      <section class="guia-section" id="arvore" aria-labelledby="guia-arvore-titulo">
        <header class="guia-section-head">
          <span class="guia-num" aria-hidden="true">05</span>
          <div>
            <h2 id="guia-arvore-titulo">Árvore binária</h2>
            <p class="guia-section-meta">6 exemplos · BST e simples</p>
          </div>
        </header>
      </section>
    </article>
  </div>
</div>
```

- Rodapé: copiar a estrutura de `.site-footer` de `index.html` sem os atributos `data-reveal`, com os links descritos em Interfaces e o mesmo texto da base.
- Sem `<script>` nesta tarefa (o script do Guia entra na Task 6).

Criar `css/guia.css` com os estilos completos das classes abaixo (todas usando tokens `--ds-*`, sem valores de paleta avulsos; o CSS já deve prever o conteúdo das Tasks 2–4):

- `.guia-head`: `padding: 64px 0 40px`, borda inferior `--ds-border-soft`; `h1` com a escala Index Display da Landing (`clamp(38px, 5.4vw, 64px)`, peso 500, `line-height: 1.04`, `letter-spacing: -0.032em`, `max-width: 880px`, `text-wrap: balance`); `.guia-lead` em `--ds-text-secondary`, 18px/1.6, `max-width: 680px`; `.guia-meta` em mono 11px, caixa alta, `letter-spacing: 0.08em`, `--ds-text-muted`; `.guia-howto` em caixa de superfície `--ds-bg-surface` com borda `--ds-border-soft`, raio 8px, padding `14px 16px`, 14px/1.55.
- `.guia-layout`: grid `minmax(0, 1fr) 196px`, `gap: 72px`, `padding: 48px 0 112px`, `align-items: start`; `.guia-article { grid-column: 1; grid-row: 1; width: 100%; max-width: 720px; min-width: 0; }`; `.guia-toc { grid-column: 2; grid-row: 1; position: sticky; top: 104px; }`.
- `.guia-toc`: título mono 11px caixa alta `--ds-text-muted`; `ol` sem marcador com fio esquerdo `--ds-border-soft`; links de 32px mínimos, 13px, `--ds-text-muted`, padding lateral 12px; hover `--ds-text-primary`; `.is-active`/`[aria-current="location"]` com texto `--ds-text-primary` e barra esquerda de 1px `--ds-accent`.
- `.guia-section { padding: 56px 0 64px; border-top: 1px solid var(--ds-border-soft); }` e primeira seção sem borda/padding superior; `scroll-margin-top: 0` (o `scroll-padding-top: 72px` de `home.css` já controla a âncora). `.guia-section-head` flex com `gap: 18px`, `.guia-num` mono 12px `--ds-text-muted`, `h2` `clamp(28px, 3.4vw, 40px)`/500/1.08/−0.022em, `.guia-section-meta` mono 11px `--ds-text-muted`, `.guia-start` com ponto Ocean de 5px e texto `--ds-accent-soft-text` 11px/600.
- `.guia-block`: margem superior; `h3` 16px/600 `--ds-text-primary`; parágrafos/listas 18px/1.6 `--ds-text-secondary` com margens e recuo; `strong` `--ds-text-primary`; `code` inline em `--ds-font-mono` ~0.85em com `background: var(--ds-bg-surface)`, borda `--ds-border-soft`, raio 4px, `overflow-wrap: anywhere`; nenhum link estilizado dentro dos blocos explicativos (os únicos links do artigo são `.guia-exemplo`).
- `.estrutura-art.guia-ilustracao`: `margin: 20px 0 0; height: 212px; border: 1px solid var(--ds-border-soft); border-radius: var(--ds-radius-xl);` (o fundo/malha já vem de `.estrutura-art` em `home.css`); `svg` com `max-height: 176px`; texto do SVG com `font-family: var(--ds-font-mono)`.
- `.guia-exemplos`: lista sem marcador, borda superior `--ds-border-soft`; `li` com borda inferior; `.guia-exemplo` em grid `minmax(0, 1fr) auto`, `gap: 4px 24px`, padding `18px 4px`, texto `--ds-text-primary`, hover `background: var(--ds-bg-raised)`, foco com anel `2px solid var(--ds-focus)` e `outline-offset: 2px`; `.guia-exemplo-nome` 16px/600; `.guia-exemplo-obs` 14px/1.55 `--ds-text-secondary` na coluna 1; `.guia-exemplo-go` na coluna 2, `grid-row: 1 / span 2`, `align-self: center`, 13px/500 `--ds-text-muted`, `white-space: nowrap`, com ícone de 14px; hover do link muda a cor do call-to-action e desloca o ícone 2px com transição de 140ms.
- Responsivo: em `max-width: 1023px`, `.guia-layout` vira bloco, `.guia-toc` deixa de ser sticky e vira caixa com borda/fundo/raio 8px/padding 16px no topo, `ol` horizontal com `flex-wrap`; em `max-width: 760px`, `.guia-head` com `padding: 40px 0 28px`, prosa 16px, `.guia-section` com `padding: 40px 0 44px`, `.guia-exemplo` em uma coluna com `.guia-exemplo-go` na coluna 1, `.guia-ilustracao` com 190px de altura.
- `@media (prefers-reduced-motion: reduce)`: transições das classes novas em 1ms.

- [x] **Step 4: Rodar os testes da tarefa e ver passar**

Run: `node tests/run-content.js`
Expected: `0 falharam`.

Run: `npm run build`
Expected: exit code 0 e `dist/guia.html` criado.

Run: `npx playwright test tests/e2e/guia.spec.js`
Expected: 3 passed.

- [x] **Step 5: Verificação da tarefa**

Run: `npm test`
Expected: todas as suítes de Node passam, exit code 0.

Run: `git status --short`
Expected: mostra `guia.html`, `css/guia.css`, `tests/e2e/guia.spec.js`, `vite.config.mjs`, `tests/run-content.js`; não executar commit.

---

### Task 2: Os 16 exemplos no Guia

**Files:**
- Modify: `guia.html` (bloco `.guia-block-exemplos` dentro de cada seção)
- Modify: `tests/run-content.js` (novos testes de cobertura, contagem e links de exemplo)
- Modify: `tests/e2e/guia.spec.js` (testes de contagem/abertura e foco por teclado)

**Interfaces:**
- Consumes: `guia.html` da Task 1; `DSV.EXAMPLES` (`id`, `name`, `estrutura`) e `secaoDoGuia`.
- Produces:
  - Helper em `tests/run-content.js`:
    ```js
    function secaoDoGuia(html, id) {
      const rx = new RegExp('<section class="guia-section" id="' + id + '"[^>]*>([\\s\\S]*?)</section>');
      const m = rx.exec(html);
      assert(m, 'seção ausente no guia: #' + id);
      return m[1];
    }
    ```
  - Em `guia.html`, ao final de cada seção:
    ```html
    <div class="guia-block guia-block-exemplos">
      <h3>Exemplos (N)</h3>
      <ul class="guia-exemplos" role="list">
        <li>
          <a class="guia-exemplo" href="visualizador.html?exemplo=<id>">
            <span class="guia-exemplo-nome"><name exato de js/examples.js></span>
            <span class="guia-exemplo-obs">Frase curta do que observar neste exemplo.</span>
            <span class="guia-exemplo-go">Abrir no Visualizador <svg class="icon" aria-hidden="true"><use href="#hp-arrow-up-right"></use></svg></span>
          </a>
        </li>
      </ul>
    </div>
    ```
    `N` = 1, 2, 4, 3, 6 nas seções `array`, `pilha`, `fila`, `lista`, `arvore`. Os blocos explicativos usam `<div>` (nunca `<section>` aninhado) e não contêm âncoras extras; os únicos links do artigo são os `.guia-exemplo`.

- [x] **Step 1: Escrever os testes que falham**

Adicionar em `tests/run-content.js` (com os helpers `secaoDoGuia`, `blocoDaSecao`, `textoDe` — este último já será usado nas Tasks 3–4):

```js
function blocoDaSecao(secao, classe) {
  const marca = '<div class="guia-block ' + classe + '">';
  const i = secao.indexOf(marca);
  assert(i >= 0, 'bloco ausente: ' + classe);
  const resto = secao.slice(i + marca.length);
  const prox = resto.search(/<div class="guia-block /);
  return prox >= 0 ? resto.slice(0, prox) : resto;
}

function textoDe(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

test('o guia lista todos os exemplos uma vez, na seção da sua estrutura', () => {
  const html = read('guia.html');
  DSV.EXAMPLES.forEach((ex) => {
    const secao = secaoDoGuia(html, ex.estrutura);
    const alvo = 'class="guia-exemplo" href="visualizador.html?exemplo=' + ex.id + '"';
    assert(secao.indexOf(alvo) >= 0, ex.id + ' não aparece em #' + ex.estrutura);
    assert(html.split(alvo).length - 1 === 1, ex.id + ' deve aparecer exatamente uma vez');
    assert(secao.indexOf(ex.name) >= 0, 'nome do exemplo divergente: ' + ex.id);
  });
  const total = (html.match(/class="guia-exemplo"/g) || []).length;
  assert(total === DSV.EXAMPLES.length, 'esperava ' + DSV.EXAMPLES.length + ' exemplos, achei ' + total);
  assert(html.indexOf('&passo=') < 0, 'links de exemplo do guia não devem fixar passo');
});

test('o guia mostra a contagem certa de exemplos por estrutura', () => {
  const html = read('guia.html');
  Object.keys(PAGINAS).forEach((id) => {
    const secao = secaoDoGuia(html, id);
    const n = DSV.EXAMPLES.filter((ex) => ex.estrutura === id).length;
    assert(secao.indexOf('<h3>Exemplos (' + n + ')</h3>') >= 0, 'contagem do bloco de exemplos errada em #' + id);
    assert(secao.indexOf(n + (n === 1 ? ' exemplo' : ' exemplos') + ' ·') >= 0, 'meta de exemplos errada em #' + id);
  });
});

test('cada exemplo do guia diz o que observar e como abrir', () => {
  const html = read('guia.html');
  const rx = /<a class="guia-exemplo" href="visualizador\.html\?exemplo=([a-z-]+)">([\s\S]*?)<\/a>/g;
  let m;
  let vistos = 0;
  while ((m = rx.exec(html))) {
    vistos++;
    assert(DSV.EXAMPLES.some((ex) => ex.id === m[1]), 'exemplo inexistente no guia: ' + m[1]);
    assert(/<span class="guia-exemplo-nome">[^<]+<\/span>/.test(m[2]), 'nome ausente em ' + m[1]);
    assert(/<span class="guia-exemplo-obs">[^<]{20,}<\/span>/.test(m[2]), 'o que observar ausente ou curto em ' + m[1]);
    assert(m[2].indexOf('Abrir no Visualizador') >= 0, 'chamada para abrir ausente em ' + m[1]);
  }
  assert(vistos === DSV.EXAMPLES.length, 'esperava ' + DSV.EXAMPLES.length + ' linhas de exemplo, achei ' + vistos);
});
```

Adicionar em `tests/e2e/guia.spec.js`:

```js
test('guia: âncoras do índice pousam abaixo do cabeçalho fixo', async ({ page }) => {
  await page.goto('/guia.html');
  await page.click('.guia-toc a[href="#fila"]');
  await expect.poll(async () => page.evaluate(() => Math.round(document.getElementById('fila').getBoundingClientRect().top))).toBe(72);
});

test('guia: cada seção lista seus exemplos e abre o exemplo certo no Visualizador', async ({ page }) => {
  const contagens = { array: 1, pilha: 2, fila: 4, lista: 3, arvore: 6 };
  const primeiros = {
    array: 'meu-array',
    pilha: 'pilha-array',
    fila: 'fila-array',
    lista: 'lista-encadeada',
    arvore: 'arvore-em-ordem'
  };
  await page.goto('/guia.html');
  await expect(page.locator('.guia-exemplo')).toHaveCount(16);
  for (const [id, n] of Object.entries(contagens)) {
    await expect(page.locator('#' + id + ' .guia-exemplo')).toHaveCount(n);
  }
  for (const [id, exemplo] of Object.entries(primeiros)) {
    await page.goto('/guia.html');
    await page.click('#' + id + ' .guia-exemplo');
    await expect(page).toHaveURL(new RegExp('/visualizador\\.html\\?exemplo=' + exemplo + '$'));
    await expect(page.locator('#exampleSelect')).toHaveValue(exemplo);
  }
});

test('guia: foco por teclado alcança índice e exemplos com anel visível', async ({ page }) => {
  await page.goto('/guia.html');
  for (let i = 0; i < 7; i++) await page.keyboard.press('Tab');
  await expect(page.locator('.guia-toc a').first()).toBeFocused();
  const anelToc = await page.locator('.guia-toc a').first().evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(anelToc).not.toBe('none');
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  await expect(page.locator('.guia-exemplo').first()).toBeFocused();
  const anelExemplo = await page.locator('.guia-exemplo').first().evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(anelExemplo).not.toBe('none');
});
```

- [x] **Step 2: Rodar e ver falhar**

Run: `node tests/run-content.js`
Expected: FAIL em `#array` sem os exemplos (`seção ...` / `bloco ausente` ou `exemplo não aparece`).

- [x] **Step 3: Adicionar os blocos de exemplos em `guia.html`**

Para cada seção, adicionar o `.guia-block.guia-block-exemplos` conforme Interfaces antes do fechamento da `</section>`, com os exemplos na ordem de `js/examples.js`:

| Seção | Exemplos (ordem e nome exato) |
|---|---|
| `array` | `meu-array` — `Array com tamanho manual (MeuArray)` |
| `pilha` | `pilha-array` — `Pilha com array (push/pop)`; `pilha-classe` — `Pilha com classe (encapsulada)` |
| `fila` | `fila-array` — `Fila com array (push/shift)`; `fila-classe` — `Fila com classe (encapsulada)`; `fila-privada` — `Fila com campos privados (#)`; `fila-indices` — `Fila com índices (#inicio/#fim)` |
| `lista` | `lista-encadeada` — `Lista encadeada (nós com proximo)`; `lista-simples` — `Lista simplesmente encadeada (classe)`; `lista-dupla` — `Lista duplamente encadeada (classe)` |
| `arvore` | `arvore-em-ordem` — `Árvore binária — percurso em-ordem`; `arvore-busca` — `Árvore binária — busca iterativa`; `arvore-bst` — `Árvore binária de busca — inserção, busca e percursos`; `arvore-bst-remocao` — `Árvore binária de busca — remoção (folha, um e dois filhos)`; `arvore-simples` — `Árvore binária simples — inserção por nível`; `arvore-simples-remocao` — `Árvore binária simples — remoção com promoção` |

Cada `.guia-exemplo-obs` é texto simples (sem tags) com 20+ caracteres dizendo o que observar de real no exemplo (exemplos: em `pilha-array`, o topo e o valor devolvido pelo `pop`; em `fila-indices`, a janela viva `[#inicio, #fim)`; em `lista-dupla`, as setas de ida e volta; em `arvore-bst-remocao`, os casos de folha, um filho, dois filhos e raiz; em `meu-array`, `#items` × `#tamanho` e buracos do `delete`).

- [x] **Step 4: Rodar os testes e ver passar**

Run: `node tests/run-content.js`
Expected: `0 falharam`.

Run: `npx playwright test tests/e2e/guia.spec.js`
Expected: todos os testes do arquivo passam (incluindo os 4 da Task 1 e os 2 novos).

- [x] **Step 5: Verificação da tarefa**

Run: `npm test`
Expected: exit code 0, todas as suítes Node passam; não executar commit.

---

### Task 3: Explicações de Array, Pilha e Fila com ilustrações

**Files:**
- Modify: `guia.html` (blocos `guia-block-oque`, `-como`, `-ler`, `-erros` + ilustração, nas seções `#array`, `#pilha`, `#fila`)
- Modify: `tests/run-content.js` (teste de formato fixo e rótulos)

**Interfaces:**
- Consumes: helpers `secaoDoGuia`, `blocoDaSecao`, `textoDe` da Task 2; classes `ea-*` de `css/home.css`.
- Produces:
  - Ordem dos blocos em cada seção: `guia-block-oque` → `guia-block-como` → `guia-block-ler` → `guia-block-erros` → `guia-block-exemplos`.
  - Estrutura de bloco:
    ```html
    <div class="guia-block guia-block-oque">
      <h3>O que é</h3>
      ...
    </div>
    ```
    As mesmas classes para `guia-block-como` (`<h3>Como funciona</h3>`), `guia-block-ler` (`<h3>Como ler no desenho</h3>`) e `guia-block-erros` (`<h3>Erros comuns</h3>`).
  - Dentro de `guia-block-ler`, ao final: `<div class="estrutura-art guia-ilustracao" aria-hidden="true"><svg viewBox="0 0 360 170" focusable="false">…</svg></div>` (SVG filho único, com o desenho copiado/adaptado do cartão correspondente de `index.html#estruturas`).
  - Test helpers `conferirSecaoExplicada(id, rotulos)` em `tests/run-content.js`.

- [x] **Step 1: Escrever o teste que falha**

Adicionar em `tests/run-content.js`:

```js
function conferirSecaoExplicada(id, rotulos) {
  const html = read('guia.html');
  const secao = secaoDoGuia(html, id);
  const marcadores = ['guia-block-oque', 'guia-block-como', 'guia-block-ler', 'guia-block-erros', 'guia-block-exemplos'].map((cls) => secao.indexOf('<div class="guia-block ' + cls + '">'));
  assert(marcadores.every((p, i) => p > 0 && (i === 0 || p > marcadores[i - 1])), '#' + id + ': ordem dos blocos divergente');

  const oQue = blocoDaSecao(secao, 'guia-block-oque');
  assert(oQue.indexOf('<h3>O que é</h3>') >= 0 && textoDe(oQue).length >= 120, '#' + id + ': bloco "O que é" ausente ou curto');

  const como = blocoDaSecao(secao, 'guia-block-como');
  assert(como.indexOf('<h3>Como funciona</h3>') >= 0 && textoDe(como).length >= 160, '#' + id + ': bloco "Como funciona" ausente ou curto');

  const ler = blocoDaSecao(secao, 'guia-block-ler');
  assert(ler.indexOf('<h3>Como ler no desenho</h3>') >= 0 && textoDe(ler).length >= 120, '#' + id + ': bloco "Como ler no desenho" ausente ou curto');
  rotulos.forEach((rotulo) => {
    assert(ler.indexOf(rotulo) >= 0, '#' + id + ': rótulo real do Visualizador ausente: ' + rotulo);
  });

  const marcaArte = '<div class="estrutura-art guia-ilustracao" aria-hidden="true">';
  const iArte = ler.indexOf(marcaArte);
  assert(iArte >= 0, '#' + id + ': ilustração ausente');
  const fimArte = ler.indexOf('</div>', iArte);
  const arte = ler.slice(iArte, fimArte);
  assert(arte.indexOf('<svg viewBox="0 0 360 170"') > iArte && arte.indexOf('</svg>') > iArte, '#' + id + ': SVG da ilustração ausente');
  ['FRENTE', 'FIM', 'INÍCIO', 'VALOR', 'PRÓXIMO', 'RAIZ', 'ALVO', 'null'].forEach((antigo) => {
    assert(arte.indexOf('>' + antigo + '<') < 0, '#' + id + ': ilustração usa rótulo antigo ' + antigo);
  });

  const erros = blocoDaSecao(secao, 'guia-block-erros');
  assert(erros.indexOf('<h3>Erros comuns</h3>') >= 0, '#' + id + ': bloco "Erros comuns" ausente');
  assert((erros.match(/<li[\s>]/g) || []).length >= 2, '#' + id + ': "Erros comuns" precisa de pelo menos 2 itens');
}

test('o guia explica Array, Pilha e Fila no formato fixo', () => {
  conferirSecaoExplicada('array', ['#items', '#tamanho', 'tracejada', 'buraco']);
  conferirSecaoExplicada('pilha', ['← topo', 'base']);
  conferirSecaoExplicada('fila', ['FRONT', 'REAR']);
});
```

- [x] **Step 2: Rodar e ver falhar**

Run: `node tests/run-content.js`
Expected: FAIL com `#array: ... bloco "O que é" ausente ou curto` (ou `bloco ausente`).

- [x] **Step 3: Escrever as explicações e ilustrações das 3 seções**

Para cada seção, inserir os 4 blocos antes do `.guia-block-exemplos` existente. Todo texto em pt-BR, linguagem simples, sem inventar comportamento além de `js/examples.js`, do interpretador e do desenho do Visualizador; `<code>` inline só para termos técnicos; nenhuma âncora dentro dos blocos explicativos.

Conteúdo mínimo obrigatório (além dos termos que o teste exige literalmente):

- **Array (`#array`)** — `O que é`: o que é um array/posições indexadas e analogia concreta (ex.: fileira numerada de armários); `Como funciona`: leitura/escrita por índice O(1), inserir/remover no meio desloca vizinhos, `delete` deixa buraco, e a variante do Guia/Visualizador: o array interno `#items` e o tamanho lógico `#tamanho` do `MeuArray` como coisas distintas; `Como ler no desenho`: índices fixos, célula ativa, células `tracejada` fora do tamanho lógico, `buraco` do `delete` (conter `#items`, `#tamanho`, `tracejada`, `buraco`); `Erros comuns`: 2+ itens (ex.: confundir índice com valor, achar que `delete` encolhe o array, esquecer de deslocar ao inserir no meio).
  - Ilustração: copiar o `<svg viewBox="0 0 360 170" focusable="false">` do cartão Array em `index.html#estruturas` (placa `MEMÓRIA CONTÍGUA`, cinco células `10`…`50`, índices `0`…`4`, célula do índice `2` ativa e rótulo `O(1)`), sem textos proibidos.
- **Pilha (`#pilha`)** — `O que é`: LIFO e analogia da pilha de pratos; `Como funciona`: `push`/`pop`/topo/base, invariação de que só o topo muda, custo O(1) das operações no topo; `Como ler no desenho`: célula do topo com `← topo`, lado `base`, índices internos e realce da célula do topo (conter `← topo`, `base`); `Erros comuns`: 2+ itens (ex.: achar que dá para remover do meio, `pop` em pilha vazia, achar que a ordem de saída é a de entrada).
  - Ilustração: copiar o `<svg viewBox="0 0 360 170" focusable="false">` do cartão Pilha em `index.html#estruturas` (três células com índices 0/1/2, `30` ativo e seta `TOPO`); é permitido manter `TOPO` como rótulo decorativo; não usar `FRENTE`, `FIM`, `INÍCIO`, `VALOR`, `PRÓXIMO`, `RAIZ`, `ALVO` nem `null`.
- **Fila (`#fila`)** — `O que é`: FIFO e analogia da fila de banco/mercado; `Como funciona`: entra no fim e sai da frente, `push`/`shift` no array, classe encapsulada, campos privados `#itens`, e a variante com índices: janela viva `[#inicio, #fim)` que evita deslocar a cada saída; `Como ler no desenho`: `FRONT` (primeiro a sair), `REAR` (último a entrar) e na variante com índices só a janela viva com `#inicio`/`#fim` (conter `FRONT`, `REAR`); `Erros comuns`: 2+ itens (ex.: achar que a fila é LIFO, usar `pop` para retirar da frente, achar que `shift` é O(1) em array grande).
  - Ilustração: copiar o `<svg viewBox="0 0 360 170" focusable="false">` do cartão Fila em `index.html#estruturas` (`Ana`, `Bruno`, `Carla`), trocando os textos `>FRENTE<` → `>FRONT<` e `>FIM<` → `>REAR<`.

- [x] **Step 4: Rodar os testes e ver passar**

Run: `node tests/run-content.js`
Expected: `0 falharam`.

Run: `npx playwright test tests/e2e/guia.spec.js`
Expected: todos os testes do arquivo passam (inclui 360px e axe com o conteúdo novo).

- [x] **Step 5: Verificação da tarefa**

Run: `npm test`
Expected: exit code 0; não executar commit.

---

### Task 4: Explicações de Lista encadeada e Árvore binária com ilustrações

**Files:**
- Modify: `guia.html` (blocos e ilustração nas seções `#lista` e `#arvore`)
- Modify: `tests/run-content.js` (ampliar o teste de formato fixo para as cinco estruturas)

**Interfaces:**
- Consumes: `conferirSecaoExplicada` da Task 3; blocos e SVGs de `index.html`.
- Produces: as seções `#lista` e `#arvore` completas no mesmo formato de blocos e ilustração; teste `'o guia explica as cinco estruturas no formato fixo'`.

- [x] **Step 1: Atualizar o teste para exigir também Lista e Árvore (deve falhar)**

Trocar o teste final da Task 3 por:

```js
test('o guia explica as cinco estruturas no formato fixo', () => {
  conferirSecaoExplicada('array', ['#items', '#tamanho', 'tracejada', 'buraco']);
  conferirSecaoExplicada('pilha', ['← topo', 'base']);
  conferirSecaoExplicada('fila', ['FRONT', 'REAR']);
  conferirSecaoExplicada('lista', ['HEAD', 'TAIL', 'NEXT', 'PREV', '∅']);
  conferirSecaoExplicada('arvore', ['nó ativo', 'visitados']);
});
```

- [x] **Step 2: Rodar e ver falhar**

Run: `node tests/run-content.js`
Expected: FAIL em `#lista: ... bloco "O que é" ausente ou curto`.

- [x] **Step 3: Escrever as explicações e ilustrações das 2 seções**

Inserir os 4 blocos antes do bloco de exemplos de `#lista` e `#arvore`, nas mesmas regras de escrita da Task 3.

- **Lista encadeada (`#lista`)** — `O que é`: coleção de nós ligados por referências, analogia de caça ao tesouro ou vagões de trem; `Como funciona`: cada nó guarda valor + referência `proximo`/`next`; inserir no início é O(1), chegar ao meio exige caminhar; variante duplamente encadeada tem `prev`/`anterior` permitindo percorrer nos dois sentidos; `Como ler no desenho`: `HEAD`/`TAIL` como etiquetas das pontas, regiões `VALUE` e `NEXT` (e `PREV` na dupla), setas saem da região `NEXT`/`PREV`, terminador `∅`, nó recém-criado ainda "fora da lista" aparece tracejado (conter literalmente `HEAD`, `TAIL`, `NEXT`, `PREV`, `∅`); `Erros comuns`: 2+ itens (ex.: perder a referência do `next` ao inserir, achar que a lista tem acesso por índice O(1), usar `HEAD`/`TAIL` sem atualizar a ponta).
  - Ilustração: copiar o `<svg viewBox="0 0 360 170" focusable="false">` do cartão Lista encadeada em `index.html#estruturas` (nós `10`, `20`, `30`), trocando `>INÍCIO<` → `>HEAD<`, `>VALOR<` → `>VALUE<`, `>PRÓXIMO<` → `>NEXT<` e `>null<` → `>∅<`.
- **Árvore binária (`#arvore`)** — `O que é`: hierarquia em que cada nó tem até dois filhos, com analogia de árvore genealógica/diagrama de decisões; `Como funciona`: em BST, menores vão para a esquerda e maiores para a direita e cada comparação descarta um lado do caminho; árvore simples insere por nível (BFS, primeiro espaço livre da esquerda para a direita); remoção cobre folha, um filho, dois filhos (sucessor) e raiz; percursos em-ordem/pré-ordem/pós-ordem usam recursão e a pilha de chamadas; `Como ler no desenho`: nó `nó ativo` em azul forte, nós `visitados` na mesma operação em azul suave, vaga da próxima inserção pontilhada, conexão nova sendo desenhada progressivamente, seta contextual do ponteiro quando existe (conter literalmente `nó ativo`, `visitados`); `Erros comuns`: 2+ itens (ex.: achar que árvore binária qualquer é BST, remover nó com dois filhos sem achar o sucessor, esquecer de religar o pai ao remover).
  - Ilustração: copiar o `<svg viewBox="0 0 360 170" focusable="false">` do cartão Árvore binária em `index.html#estruturas` (nó `50` com filhos `30`/`70`, netos `20`/`40`), removendo os textos e as linhas-guia `RAIZ` e `ALVO` (os elementos `text`/`path` associados) para não sugerir rótulos permanentes que o Visualizador não usa.

- [x] **Step 4: Rodar os testes e ver passar**

Run: `node tests/run-content.js`
Expected: `0 falharam`.

Run: `npx playwright test tests/e2e/guia.spec.js`
Expected: todos passam (inclui 360px e axe).

- [x] **Step 5: Verificação da tarefa**

Run: `npm test`
Expected: exit code 0; não executar commit.

---

### Task 5: Navegação Landing ↔ Guia ↔ Visualizador

**Files:**
- Modify: `index.html` (nav, menu móvel, cartões, texto-guia do índice, CTA do fecho, links do rodapé)
- Modify: `visualizador.html` (href estático de `#linkGuia`)
- Modify: `js/app.js` (mapa `GUIA` e fallback)
- Modify: `tests/run-content.js` (teste dos cartões e links da Landing)
- Modify: `tests/e2e/home.spec.js` (âncoras que permanecem, cartões, nav Guia)
- Modify: `tests/e2e/edviz.spec.js` (href base e teste contextual de `#linkGuia`)

**Interfaces:**
- Consumes: seções `#array`, `#pilha`, `#fila`, `#lista`, `#arvore` e títulos `#guia-<id>-titulo` do Guia; `#linkGuia` e `updateGuiaLink()` do app.
- Produces:
  - `index.html` sem nenhum `href="#estruturas"`; nav e menu móvel com `Guia` → `guia.html`; 5 `.estrutura-link` com `href="guia.html#array|#pilha|#fila|#lista|#arvore"`; CTA do fecho `Ver os 16 exemplos` → `guia.html`; coluna Produto do rodapé com `Guia de estruturas` → `guia.html`; coluna Estruturas do rodapé → `guia.html#<estrutura>`.
  - `js/app.js`:
    ```js
    var GUIA = {
      array:  { pagina: 'guia.html#array', nome: 'Array' },
      pilha:  { pagina: 'guia.html#pilha', nome: 'Pilha' },
      fila:   { pagina: 'guia.html#fila', nome: 'Fila' },
      lista:  { pagina: 'guia.html#lista', nome: 'Lista encadeada' },
      arvore: { pagina: 'guia.html#arvore', nome: 'Árvore binária' }
    };
    ```
    e fallback de `updateGuiaLink()` para `'guia.html'`.
  - `visualizador.html`: `<a id="linkGuia" class="menu-item" href="guia.html" ...>`.

- [x] **Step 1: Escrever/atualizar os testes que falham**

Em `tests/run-content.js`, adicionar:

```js
test('os cartões de estrutura da Landing abrem o Guia na âncora certa', () => {
  const html = read('index.html');
  const alvos = ['array', 'pilha', 'fila', 'lista', 'arvore'];
  const cards = html.match(/<a class="estrutura-link" href="guia\.html#[a-z]+">/g) || [];
  assert(cards.length === 5, 'esperava 5 cartões apontando para o Guia, achei ' + cards.length);
  alvos.forEach((id) => {
    assert(html.indexOf('<a class="estrutura-link" href="guia.html#' + id + '">') >= 0, 'cartão de #' + id + ' não aponta para o Guia');
  });
  assert(html.indexOf('href="#estruturas"') < 0, 'a Landing não deve manter links para #estruturas');
  assert(html.indexOf('href="guia.html">Ver os 16 exemplos<') >= 0, 'CTA do fecho deve apontar para o Guia');
  assert(html.indexOf('<a href="guia.html">Guia de estruturas</a>') >= 0, 'rodapé deve ter Guia de estruturas');
});
```

Em `tests/e2e/home.spec.js`:

- Linha 118: trocar `.site-menu-panel a[href="#estruturas"]` por `.site-menu-panel a[href="#como-funciona"]`.
- Linhas 146–147: trocar `.site-nav a[href="#estruturas"]` por `.site-nav a[href="#como-funciona"]` e `getElementById('estruturas')` por `getElementById('como-funciona')`.
- Linhas 154–156: trocar `.site-menu-panel a[href="#estruturas"]` por `.site-menu-panel a[href="#como-funciona"]` e `getElementById('estruturas')` por `getElementById('como-funciona')`.
- Adicionar:

```js
test('home: menu Guia e cartões de estrutura levam ao Guia', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-nav a')).toHaveText(['Guia', 'Como funciona', 'Sala de aula']);
  await page.click('.site-nav a[href="guia.html"]');
  await expect(page).toHaveURL(/\/guia\.html$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Guia de estruturas de dados');

  const destinos = [
    ['guia.html#array', 'array', 'guia-array-titulo'],
    ['guia.html#pilha', 'pilha', 'guia-pilha-titulo'],
    ['guia.html#fila', 'fila', 'guia-fila-titulo'],
    ['guia.html#lista', 'lista', 'guia-lista-titulo'],
    ['guia.html#arvore', 'arvore', 'guia-arvore-titulo']
  ];
  for (const [href, id, titulo] of destinos) {
    await page.goto('/');
    await expect(page.locator('.estrutura-link[href="' + href + '"]')).toHaveCount(1);
    await page.click('.estrutura-link[href="' + href + '"]');
    await expect(page).toHaveURL(new RegExp('/guia\\.html#' + id + '$'));
    await expect(page.locator('#' + titulo)).toBeVisible();
  }
});
```

Em `tests/e2e/edviz.spec.js`:

- Linha 310: trocar `'index.html#estruturas'` por `'guia.html'`.
- Adicionar, depois do teste `'topbar: menu Mais agrupa Guia e Como usar e fecha com Esc'`:

```js
test('topbar: Guia acompanha a estrutura ativa e abre a seção certa', async ({ page }) => {
  await page.goto('/visualizador.html?exemplo=pilha-array');
  await expect(page.locator('#exampleSelect')).toHaveValue('pilha-array');
  await page.click('#btnTopMenu');
  const guia = page.locator('#linkGuia');
  await expect(guia).toHaveAttribute('href', 'guia.html#pilha');
  await expect(guia).toHaveAttribute('aria-label', 'Guia: Pilha');

  await page.goto('/visualizador.html?exemplo=arvore-bst');
  await expect(page.locator('#exampleSelect')).toHaveValue('arvore-bst');
  await page.click('#btnTopMenu');
  await expect(guia).toHaveAttribute('href', 'guia.html#arvore');
  await expect(guia).toHaveAttribute('aria-label', 'Guia: Árvore binária');
  await guia.click();
  await expect(page).toHaveURL(/\/guia\.html#arvore$/);
  await expect(page.locator('#guia-arvore-titulo')).toBeVisible();
});
```

- [x] **Step 2: Rodar e ver falhar**

Run: `node tests/run-content.js`
Expected: FAIL (`cartões ... não aponta para o Guia` ou `a Landing não deve manter links para #estruturas`).

Run: `npx playwright test tests/e2e/home.spec.js tests/e2e/edviz.spec.js`
Expected: FAIL nos testes novos/atualizados de navegação.

- [x] **Step 3: Implementar os links**

Em `index.html`:

1. Nav desktop: `<a href="guia.html">Guia</a>` no lugar de `<a href="#estruturas">Estruturas</a>` (manter os outros dois links).
2. Menu móvel: `<a href="guia.html">Guia</a>` no lugar de `<a href="#estruturas">Estruturas</a>` (total continua 4 links).
3. Lead do índice `#estruturas`: trocar o texto por `Cada bloco abre, no Guia, a explicação da estrutura e todos os exemplos dela. Comece pela pilha, o exemplo mais curto, e siga até a árvore.`
4. Os 5 `<a class="estrutura-link" href="visualizador.html?exemplo=...">` passam a ser `meu-array` → `guia.html#array`, `pilha-array` → `guia.html#pilha`, `fila-array` → `guia.html#fila`, `lista-encadeada` → `guia.html#lista`, `arvore-bst` → `guia.html#arvore`.
5. CTA do fecho: `<a class="pill pill-outline" href="guia.html">Ver os 16 exemplos</a>`.
6. Rodapé: na coluna Produto, trocar `<a href="#estruturas">Exemplos</a>` por `<a href="guia.html">Guia de estruturas</a>`; na coluna Estruturas, apontar Pilha → `guia.html#pilha`, Fila → `guia.html#fila`, Lista encadeada → `guia.html#lista`, Árvore binária → `guia.html#arvore`, Array → `guia.html#array`; manter os demais links.

Em `visualizador.html`, trocar `href="index.html#estruturas"` do `#linkGuia` por `href="guia.html"`.

Em `js/app.js`, atualizar o mapa `GUIA` conforme Interfaces e trocar o fallback de `updateGuiaLink()` de `'index.html'` para `'guia.html'`. Não alterar os rótulos/títulos/aria existentes.

- [x] **Step 4: Rodar os testes e ver passar**

Run: `node tests/run-content.js`
Expected: `0 falharam`.

Run: `npx playwright test tests/e2e/home.spec.js tests/e2e/edviz.spec.js tests/e2e/guia.spec.js`
Expected: todos os testes dos três arquivos passam.

- [x] **Step 5: Verificação da tarefa**

Run: `npm test`
Expected: exit code 0; não executar commit.

---

### Task 6: Melhorias progressivas do Guia (`js/guia.js`)

**Files:**
- Create: `js/guia.js`
- Modify: `guia.html` (adicionar `<script type="module" src="js/guia.js"></script>` antes de `</body>`)
- Modify: `tests/e2e/guia.spec.js` (testes de header/índice ativo e sem JavaScript)

**Interfaces:**
- Consumes: `.site-header`, `.site-nav` e `.guia-toc a[href^="#"]`; seções `.guia-section[id]`; `home.css` já estiliza `.site-header.is-scrolled` e a barra ativa do `.guia-toc a.is-active`/`[aria-current="location"]`.
- Produces: IIFE em `js/guia.js` que:
  - mantém `is-scrolled` no `.site-header` com a mesma histerese da Landing (`y > 8` liga, `y <= 4` desliga) em listener `scroll` passivo mais uma chamada inicial;
  - para cada link `.guia-toc a[href^="#"]`, acha a seção correspondente por `id`; calcula a seção atual como a última seção cujo `getBoundingClientRect().top <= 96` (ou a primeira se nenhuma);
  - no link da seção atual adiciona `is-active` e `aria-current="location"`, e remove ambos dos demais; recalcula em `scroll` (com `requestAnimationFrame` para não repetir trabalho) e `resize`, e uma vez ao carregar.
  - Não importa nenhum módulo do núcleo, não altera conteúdo, não esconde elementos.

- [x] **Step 1: Escrever os testes que falham**

Adicionar em `tests/e2e/guia.spec.js`:

```js
test('guia: cabeçalho acompanha a rolagem e o índice destaca a seção atual', async ({ page }) => {
  await page.goto('/guia.html');
  await expect(page.locator('.site-header')).not.toHaveClass(/is-scrolled/);
  await page.evaluate(() => window.scrollTo(0, 900));
  await expect(page.locator('.site-header')).toHaveClass(/is-scrolled/);
  await expect(page.locator('.guia-toc a[aria-current="location"]')).toHaveCount(1);
  await page.evaluate(() => document.getElementById('fila').scrollIntoView());
  await expect(page.locator('.guia-toc a[href="#fila"]')).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('.guia-toc a[href="#fila"]')).toHaveClass(/is-active/);
  await expect(page.locator('.guia-toc a[aria-current="location"]')).toHaveCount(1);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator('.site-header')).not.toHaveClass(/is-scrolled/);
});

test.describe('guia sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('guia: conteúdo, índice e exemplos continuam visíveis sem JS', async ({ page }) => {
    await page.goto('/guia.html');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Guia de estruturas de dados');
    await expect(page.locator('.guia-section')).toHaveCount(5);
    await expect(page.locator('.guia-block')).toHaveCount(25);
    await expect(page.locator('.guia-exemplo')).toHaveCount(16);
    await expect(page.locator('.guia-toc a')).toHaveCount(5);
    await expect(page.locator('.site-header')).not.toHaveClass(/is-scrolled/);
  });
});
```

- [x] **Step 2: Rodar e ver falhar**

Run: `npx playwright test tests/e2e/guia.spec.js`
Expected: FAIL no teste de header/índice ativo (`is-scrolled` e `aria-current` não aparecem); o teste sem JS passa como guarda.

- [x] **Step 3: Implementar `js/guia.js` e incluí-lo na página**

Criar `js/guia.js` em IIFE `'use strict'` com a lógica descrita em Interfaces (sem dependências, sem comentários). Usar `document.querySelector('.site-header')` guardando nulo; usar `Array.prototype.slice.call` / `for` como no restante do projeto. Em `syncToc`, alternar `is-active` e `aria-current` somente no link `'#' + secao.id`.

Em `guia.html`, adicionar antes de `</body>`: `<script type="module" src="js/guia.js"></script>`.

- [x] **Step 4: Rodar os testes e ver passar**

Run: `node tests/run-content.js`
Expected: `0 falharam` (o teste de template passa a validar também `js/guia.js` existente).

Run: `npx playwright test tests/e2e/guia.spec.js`
Expected: todos os testes do arquivo passam.

- [x] **Step 5: Verificação da tarefa**

Run: `npm test`
Expected: exit code 0; não executar commit.

---

### Task 7: Documentação do projeto

**Files:**
- Modify: `DESIGN.md`
- Modify: `README.md`
- Modify: `PRODUCT.md`

**Interfaces:**
- Consumes: comportamento e arquivos entregues nas Tasks 1–6 (`guia.html`, `css/guia.css`, `js/guia.js`, `tests/e2e/guia.spec.js`, fluxo Landing → Guia → Visualizador).
- Produces: documentação coerente com a terceira superfície, sem descrever o guia antigo removido como atual.

- [x] **Step 1: Atualizar `PRODUCT.md`**

- Em **Operating Context**, incluir o percurso: a Landing e o Visualizador apontam para as seções do Guia (`guia.html#<estrutura>`); o Guia explica cada estrutura e reúne os exemplos antes de abrir o Visualizador.
- Em **Capabilities and Constraints → Capacidades confirmadas**, adicionar um bullet descrevendo o Guia: página estática `guia.html` com as 5 estruturas (o que é, como funciona, como ler no desenho com os rótulos reais do Visualizador, erros comuns), os 16 exemplos agrupados por estrutura com o que observar e link para `visualizador.html?exemplo=<id>`, índice "Nesta página" e funcionamento sem JavaScript.

- [x] **Step 2: Atualizar `README.md`**

- Na descrição do topo, atualizar o fluxo: a home leva ao **Guia de estruturas** (`guia.html`), que explica cada estrutura e reúne os 16 exemplos, e ao **Visualizador** (`visualizador.html`), onde o código roda.
- Adicionar uma seção curta **"Guia de estruturas"** explicando o que a página contém, que ela funciona sem JS e que cada exemplo abre no Visualizador.
- Em **Estrutura do projeto**, incluir `guia.html`, `css/guia.css`, `js/guia.js` e `tests/e2e/guia.spec.js` com descrições de uma linha; em **Testes**, mencionar a cobertura nova (seções, 16 exemplos, links e acessibilidade do Guia).
- Não alterar contagens nem a ordem dos exemplos documentados (continuam 5 estruturas e 16 exemplos).

- [x] **Step 3: Atualizar `DESIGN.md`**

- Trocar a afirmação de que as superfícies publicadas são só Landing e Visualizador para incluir o Guia (`guia.html`) e registrar que ele foi reconstruído no sistema atual (o Guia antigo removido não volta; o UI Kit antigo continua fora do repositório).
- Em **Dois modos, uma linguagem**, registrar a terceira superfície de **Leitura/Documentação**: Guia no mesmo sistema da Landing (canvas, Ocean contido, Geist/Geist Mono, hairlines), sem One Dark Pro fora de escopo; manter One Dark restrito ao Visualizador e à `.demo-window`.
- Adicionar uma subseção **Guia** em Layout/Componentes com as regras implementadas: cabeçalho/rodapé copiados da Landing reutilizando `home.css`; intro + `guia-layout` (artigo de leitura até 720px + "Nesta página" sticky de 196px; abaixo de 1023px o índice vira bloco no topo); seções separadas por hairline na ordem Array → Pilha → Fila → Lista encadeada → Árvore binária; blocos O que é / Como funciona / Como ler no desenho (com ilustração `aria-hidden` no vocabulário `ea-*`) / Erros comuns / Exemplos (lista de links); sem revelações de rolagem; `js/guia.js` só com estado `.is-scrolled` e destaque do índice.
- Na tabela **Notas de implementação**, adicionar a linha do Guia (`guia.html`, `css/guia.css`, `js/guia.js`, `tests/e2e/guia.spec.js`) e ajustar a nota de testes/fluxo conforme o novo percurso.

- [x] **Step 4: Verificar a documentação e que nada quebrou**

Run: `git diff --stat -- DESIGN.md README.md PRODUCT.md`
Expected: os três arquivos aparecem modificados.

Run: `npm test`
Expected: exit code 0; não executar commit.

---

### Task 8: Verificação final do fluxo completo

**Files:**
- Nenhum arquivo novo; apenas verificação do estado entregue (sem commit).

**Interfaces:**
- Consumes: tudo das Tasks 1–7.
- Produces: evidência de aceite; nada é alterado nesta tarefa além de correções pontuais se algum comando falhar (voltar à task dona do defeito).

- [x] **Step 1: Rodar a suíte Node completa**

Run: `npm test`
Expected: exit code 0; `Testes de conteúdo: X passaram, 0 falharam.` e as demais suítes sem falhas.

- [x] **Step 2: Rodar o build de produção**

Run: `npm run build`
Expected: exit code 0; verificar `dist/guia.html`, `dist/index.html`, `dist/visualizador.html` presentes.

- [x] **Step 3: Rodar todos os testes de navegador**

Run: `npm run test:e2e`
Expected: exit code 0 em Chromium e Firefox, incluindo `tests/e2e/guia.spec.js`, `home.spec.js`, `edviz.spec.js` e `a11y.spec.js`.

- [x] **Step 4: Conferir o diff final sem commitar**

Run: `git status --short` e `git diff --stat`
Expected: somente os arquivos previstos no spec (`guia.html`, `css/guia.css`, `js/guia.js`, `tests/e2e/guia.spec.js`, `index.html`, `visualizador.html`, `js/app.js`, `vite.config.mjs`, `tests/run-content.js`, `tests/e2e/home.spec.js`, `tests/e2e/edviz.spec.js`, `DESIGN.md`, `README.md`, `PRODUCT.md`, além do documento de design em `docs/superpowers/specs/2026-12-22-guia-estruturas-design.md` e deste plano em `docs/superpowers/plans/2026-12-22-guia-estruturas.md`). Não executar commit, push ou PR.
