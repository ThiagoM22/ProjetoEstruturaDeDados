const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test.setTimeout(120000);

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

test('guia: o card para o exemplo só oferece Abrir no Visualizador', async ({ page }) => {
  await page.goto('/guia/array.html');
  await expect(page.locator('[data-exemplo-open]')).toHaveCount(0);
  await expect(page.locator('#guiaPlayerDialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Abrir exemplo' })).toHaveCount(0);
  const card = page.locator('#exemplo-meu-array');
  await expect(card.getByRole('link')).toHaveCount(1);
  const link = card.getByRole('link', { name: /Abrir no Visualizador/ });
  await expect(link).toHaveAttribute('href', '../visualizador.html?exemplo=meu-array');
  await link.click();
  await expect(page).toHaveURL(/\/visualizador\.html\?exemplo=meu-array$/);
  await expect(page.locator('#code')).toHaveValue(/class MeuArray/);
  await expect(page.locator('#canvasTitle')).toHaveText('Array (tamanho manual)');
  await expect(page.locator('#stepLabel')).not.toHaveText('0 / 0');
  await expect(page.locator('#structure .array-cell').first()).toBeVisible();
  await expect(page.locator('#exampleSelect')).toHaveCount(0);
  await expect(page.locator('#tabs')).toHaveCount(0);
});

test('guia: clicar no card abre o Visualizador e os controles do miniplayer não navegam', async ({ page }) => {
  await page.goto('/guia/array.html');
  const card = page.locator('#exemplo-meu-array');
  await card.scrollIntoViewIfNeeded();
  const mini = card.locator('[data-guia-mini="meu-array"]');
  await expect(mini).toHaveAttribute('data-player-ready', 'true');
  await mini.locator('[data-player-action="next"]').click();
  await mini.locator('[data-player-action="play"]').click();
  await expect(mini.locator('[data-player-action="play"]')).toHaveAttribute('aria-pressed', 'true');
  await mini.locator('[data-player-action="play"]').click();
  await expect(page).toHaveURL(/\/guia\/array\.html$/);
  await card.locator('.guia-exemplo-obs').click();
  await expect(page).toHaveURL(/\/visualizador\.html\?exemplo=meu-array$/);
  await expect(page.locator('#code')).toHaveValue(/class MeuArray/);
});

test('guia: acessibilidade sem violações críticas ou sérias nas seis páginas', async ({ page }) => {
  for (const [url] of PAGINAS) {
    await page.goto(url);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const graves = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(graves.map((v) => v.id), url).toEqual([]);
  }
});
