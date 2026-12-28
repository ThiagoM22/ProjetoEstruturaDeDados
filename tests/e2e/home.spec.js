const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('home: demonstração interativa renderiza e reproduz passos reais', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#demo')).toHaveAttribute('data-demo-ready', 'true');
  await expect(page.locator('#demoTitle')).toHaveText('Árvore binária');
  await expect(page.locator('#demoStep')).toHaveText('26 / 39');
  await expect(page.locator('#demoStructure .tree-node')).toHaveCount(5);
  await expect(page.locator('.demo-cline.is-current')).toHaveAttribute('data-line', '24');
  await expect(page.locator('#demoOpen')).toHaveAttribute('href', 'guia/arvore-binaria.html');

  const editor = await page.evaluate(() => {
    const view = document.querySelector('.demo-code-view');
    const current = document.querySelector('.demo-cline.is-current');
    const viewRect = view.getBoundingClientRect();
    const lineRect = current.getBoundingClientRect();
    const padTop = parseFloat(getComputedStyle(view).paddingTop) || 0;
    return {
      offset: (view.scrollTop - padTop) % lineRect.height,
      visible: lineRect.top >= viewRect.top && lineRect.bottom <= viewRect.bottom
    };
  });
  expect(Math.abs(editor.offset)).toBeLessThan(0.51);
  expect(editor.visible).toBe(true);

  await page.click('#demoNext');
  await expect(page.locator('#demoStep')).toHaveText('27 / 39');
  await expect(page.locator('#demoState')).toHaveText('pausado');
  await expect(page.locator('.demo-cline.is-current')).toHaveAttribute('data-line', '28');
  await expect(page.locator('#demoOpen')).toHaveAttribute('href', 'guia/arvore-binaria.html');

  await page.click('#demoPrev');
  await expect(page.locator('#demoStep')).toHaveText('26 / 39');

  await page.click('#demoPlay');
  await expect(page.locator('#demoState')).toHaveText('executando');
  await expect(page.locator('#demoPlay')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => page.locator('#demoStep').textContent(), { timeout: 4000 }).not.toBe('26 / 39');
  await page.click('#demoPlay');
  await expect(page.locator('#demoState')).toHaveText('pausado');
  const pausado = await page.locator('#demoStep').textContent();
  await page.waitForTimeout(900);
  await expect(page.locator('#demoStep')).toHaveText(pausado);
});

test('home: trocar estrutura atualiza desenho, código e link', async ({ page }) => {
  await page.goto('/');
  await page.click('.demo-pick[data-demo="pilha-array"]');
  await expect(page.locator('#demoTitle')).toHaveText('Pilha');
  await expect(page.locator('#demoSub')).toHaveText('3 itens');
  await expect(page.locator('#demoStep')).toHaveText('5 / 10');
  await expect(page.locator('#demoStructure .stack-cell')).toHaveCount(3);
  await expect(page.locator('.demo-cline.is-current')).toHaveAttribute('data-line', '9');
  await expect(page.locator('#demoPanel')).toHaveAttribute('aria-labelledby', 'demoTab-pilha-array');
  await expect(page.locator('#demoOpen')).toHaveAttribute('href', 'guia/pilha.html');

  await page.locator('.demo-pick[data-demo="pilha-array"]').focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#demoTitle')).toHaveText('Fila');
  await expect(page.locator('#demoStructure .queue-cell')).toHaveCount(3);
  await expect(page.locator('.demo-pick[data-demo="fila-array"]')).toBeFocused();

  await page.keyboard.press('End');
  await expect(page.locator('#demoTitle')).toHaveText('Array (tamanho manual)');
  await expect(page.locator('#demoStep')).toHaveText('68 / 328');
  await expect(page.locator('#demoStructure .array-cell')).toHaveCount(5);

  await page.click('.demo-pick[data-demo="pilha-array"]');
  await page.selectOption('#demoSpeed', '0.5');
  await page.click('#demoRun');
  await expect(page.locator('#demoState')).toHaveText('executando');
  await expect(page.locator('#demoStep')).toHaveText('1 / 10');
  await page.click('#demoPlay');
  await expect(page.locator('#demoState')).toHaveText('pausado');
  await expect(page.locator('#demoFirst')).toBeDisabled();
});

test('home: trilha e botões navegam sem reproduzir', async ({ page }) => {
  await page.goto('/');
  await page.click('.demo-pick[data-demo="pilha-array"]');
  await page.locator('#demoSlider').evaluate((el) => {
    el.value = '7';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('#demoStep')).toHaveText('8 / 10');
  await expect(page.locator('#demoState')).toHaveText('pausado');
  await expect(page.locator('#demoStructure .stack-cell')).toHaveCount(2);
  await expect(page.locator('.demo-cline.is-current')).toHaveAttribute('data-line', '14');

  await page.click('#demoFirst');
  await expect(page.locator('#demoStep')).toHaveText('1 / 10');
  await expect(page.locator('#demoPrev')).toBeDisabled();
  await expect(page.locator('#demoPlay')).toBeEnabled();

  await page.locator('#demoSlider').evaluate((el) => {
    el.value = '9';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('#demoStep')).toHaveText('10 / 10');
  await expect(page.locator('#demoState')).toHaveText('fim');
  await expect(page.locator('#demoPlay')).toBeEnabled();
});

test('home: menu móvel e demonstração cabem na largura', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.site-nav')).toBeHidden();
  await page.click('.site-menu summary');
  await expect(page.locator('.site-menu-panel')).toBeVisible();
  await expect(page.locator('.site-menu-panel a')).toHaveCount(4);
  await expect(page.locator('.site-menu summary .ico-close')).toBeVisible();
  await expect(page.locator('.site-menu summary .ico-menu')).toBeHidden();
  await page.click('.site-menu-panel a[href="#como-funciona"]');
  await expect(page.locator('.site-menu')).not.toHaveAttribute('open', '');
  await expect(page.locator('.site-menu summary .ico-menu')).toBeVisible();
  await expect(page.locator('.site-menu summary .ico-close')).toBeHidden();

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);

  await page.click('.demo-pick[data-demo="meu-array"]');
  await expect(page.locator('#demoTitle')).toHaveText('Array (tamanho manual)');
  await expect(page.locator('.demo-code')).toBeHidden();
  await expect(page.locator('.demo-mobile-code')).toBeVisible();
  await expect(page.locator('#demoStructure .array-cell')).toHaveCount(5);
  const demoOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(demoOverflow).toBe(0);
});

test('home: cabeçalho acompanha a rolagem e âncoras pousam abaixo dele', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#demo')).toHaveAttribute('data-demo-ready', 'true');
  await expect(page.locator('.site-header')).not.toHaveClass(/is-scrolled/);

  await page.evaluate(() => window.scrollTo(0, 1400));
  await expect.poll(async () => page.evaluate(() => ({
    top: Math.round(document.querySelector('.site-header').getBoundingClientRect().top),
    scrolled: document.querySelector('.site-header').classList.contains('is-scrolled')
  }))).toEqual({ top: 0, scrolled: true });

  await page.click('.site-nav a[href="#como-funciona"]');
  await expect.poll(async () => page.evaluate(() => Math.round(document.getElementById('como-funciona').getBoundingClientRect().top))).toBe(72);
  await expect.poll(async () => page.evaluate(() => Math.round(document.querySelector('.site-header').getBoundingClientRect().bottom))).toBe(72);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.click('.site-menu summary');
  await expect(page.locator('.site-menu-panel')).toBeVisible();
  await page.click('.site-menu-panel a[href="#como-funciona"]');
  await expect(page.locator('.site-menu')).not.toHaveAttribute('open', '');
  await expect.poll(async () => page.evaluate(() => Math.round(document.getElementById('como-funciona').getBoundingClientRect().top))).toBe(72);
});

test('home: rolagem revela as seções e o cabeçalho assenta ao desacoplar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('#demo')).toHaveAttribute('data-demo-ready', 'true');
  await expect(page.locator('html')).toHaveClass(/motion-ready/);

  const copy = page.locator('.feature-copy').first();
  await expect(copy).not.toHaveClass(/is-revealed/);
  expect(await copy.locator('h3').evaluate((el) => getComputedStyle(el).opacity)).toBe('0');

  await page.evaluate(() => {
    const el = document.querySelector('.feature-copy');
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 200);
  });
  await expect(copy).toHaveClass(/is-revealed/);
  await expect.poll(async () => parseFloat(await copy.locator('h3').evaluate((el) => getComputedStyle(el).opacity))).toBe(1);
  await expect(page.locator('.site-header')).toHaveClass(/is-scrolled/);
  await expect.poll(async () => page.evaluate(() => Math.round(document.querySelector('.site-header .header-inner').getBoundingClientRect().top))).toBe(2);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator('.footer-base')).toHaveClass(/is-revealed/);
  await expect.poll(async () => parseFloat(await page.locator('.footer-base').evaluate((el) => getComputedStyle(el).opacity))).toBe(1);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
});

test('home: com movimento reduzido o conteúdo aparece sem depender de rolagem', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/motion-ready/);

  const estados = await page.evaluate(() => {
    const nodes = [
      document.querySelector('.feature-copy h3'),
      document.querySelector('.feature-media'),
      document.querySelector('.estrutura-item'),
      document.querySelector('.closing-mark'),
      document.querySelector('.closing h2 .reveal-line > span'),
      document.querySelector('.footer-grid > *')
    ];
    return nodes.map((el) => ({ opacity: getComputedStyle(el).opacity, transform: getComputedStyle(el).transform }));
  });
  for (const estado of estados) {
    expect(parseFloat(estado.opacity)).toBe(1);
    expect(estado.transform).toBe('none');
  }

  await page.evaluate(() => window.scrollTo(0, 400));
  await expect(page.locator('.site-header')).toHaveClass(/is-scrolled/);
  await expect.poll(async () => page.evaluate(() => Math.round(document.querySelector('.site-header .header-inner').getBoundingClientRect().top))).toBe(0);
});

test('home: cards de como funciona inclinam em 3D com o ponteiro', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('#demo')).toHaveAttribute('data-demo-ready', 'true');
  await expect(page.locator('html')).toHaveClass(/motion-ready/);

  const cards = page.locator('.feature-media');
  await expect(cards).toHaveCount(4);
  await expect(page.locator('.feature-media.tilt-ready')).toHaveCount(4);

  const card = cards.first();
  await card.evaluate((el) => {
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: r.top + window.scrollY - 140, behavior: 'instant' });
  });
  await expect(card).toHaveClass(/is-revealed/);
  await page.waitForTimeout(1200);

  const box = await card.boundingBox();
  await page.mouse.move(box.x + box.width * 0.12, box.y + box.height * 0.12, { steps: 4 });
  await expect.poll(async () => card.evaluate((el) => el.classList.contains('is-tilting'))).toBe(true);
  await expect.poll(async () => card.evaluate((el) => parseFloat(el.style.getPropertyValue('--tilt-x'))), { timeout: 3000 }).toBeGreaterThan(4);
  const superiorEsquerdo = await card.evaluate((el) => ({
    x: parseFloat(el.style.getPropertyValue('--tilt-x')),
    y: parseFloat(el.style.getPropertyValue('--tilt-y')),
    matrix: getComputedStyle(el.querySelector('.fv-card')).transform,
    layerZ: new DOMMatrixReadOnly(getComputedStyle(el.querySelector('.fv-editor')).transform).m43
  }));
  expect(superiorEsquerdo.x).toBeGreaterThan(4);
  expect(superiorEsquerdo.y).toBeLessThan(-4);
  expect(superiorEsquerdo.matrix).toContain('matrix3d');
  expect(superiorEsquerdo.layerZ).toBeCloseTo(22, 1);

  await page.mouse.move(box.x + box.width * 0.88, box.y + box.height * 0.88, { steps: 4 });
  await expect.poll(async () => card.evaluate((el) => parseFloat(el.style.getPropertyValue('--tilt-x'))), { timeout: 3000 }).toBeLessThan(-4);
  const inferiorDireito = await card.evaluate((el) => ({
    x: parseFloat(el.style.getPropertyValue('--tilt-x')),
    y: parseFloat(el.style.getPropertyValue('--tilt-y'))
  }));
  expect(inferiorDireito.y).toBeGreaterThan(4);

  await page.mouse.move(box.x - 40, box.y + box.height / 2, { steps: 4 });
  await expect.poll(async () => card.evaluate((el) => el.classList.contains('is-tilting')), { timeout: 3000 }).toBe(false);
  const repouso = await card.evaluate((el) => ({
    x: el.style.getPropertyValue('--tilt-x'),
    y: el.style.getPropertyValue('--tilt-y'),
    matrix: getComputedStyle(el.querySelector('.fv-card')).transform
  }));
  expect(repouso.x).toBe('');
  expect(repouso.y).toBe('');
  expect(repouso.matrix === 'none' || repouso.matrix === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.feature-media.tilt-ready')).toHaveCount(0);
  await expect(card).not.toHaveClass(/is-tilting/);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
});

test('home: trilha da prancha de passos termina preenchida após a revelação', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('#demo')).toHaveAttribute('data-demo-ready', 'true');
  const card = page.locator('.fv-media-steps');
  await card.evaluate((el) => {
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: r.top + window.scrollY - 140, behavior: 'instant' });
  });
  await expect(card).toHaveClass(/is-revealed/);
  await page.waitForTimeout(1200);
  const estado = await card.evaluate((el) => {
    const fill = el.querySelector('.fv-track-fill');
    const track = el.querySelector('.fv-track');
    return {
      transform: getComputedStyle(fill).transform,
      ratio: fill.getBoundingClientRect().width / track.getBoundingClientRect().width
    };
  });
  expect(estado.transform).not.toBe('matrix(0, 0, 0, 1, 0, 0)');
  expect(estado.ratio).toBeCloseTo(0.7778, 2);
});

test('home: valores das árvores ilustradas ficam centrados nos nós', async ({ page }) => {
  await page.goto('/');
  const desvios = await page.evaluate(() => {
    const out = [];
    for (const svg of document.querySelectorAll('.fv-mini-tree, .fv-stage-tree')) {
      for (const text of svg.querySelectorAll('text')) {
        if (!/^\d+$/.test(text.textContent.trim())) continue;
        const cx = parseFloat(text.getAttribute('x'));
        const node = Array.from(svg.querySelectorAll('circle')).find((c) => (
          parseFloat(c.getAttribute('cx')) === cx &&
          Math.abs(parseFloat(c.getAttribute('cy')) - parseFloat(text.getAttribute('y'))) < 22
        ));
        if (!node) continue;
        const box = text.getBBox();
        out.push({
          texto: text.textContent.trim(),
          dx: box.x + box.width / 2 - cx,
          dy: box.y + box.height / 2 - parseFloat(node.getAttribute('cy'))
        });
      }
    }
    return out;
  });
  expect(desvios).toHaveLength(10);
  for (const d of desvios) {
    expect(Math.abs(d.dx)).toBeLessThan(0.8);
    expect(Math.abs(d.dy)).toBeLessThan(0.8);
  }
});

test('home: menu Guia e cartões de estrutura levam ao Guia', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-nav a')).toHaveText(['Guia', 'Como funciona', 'Sala de aula']);
  await page.click('.site-nav a[href="guia/index.html"]');
  await expect(page).toHaveURL(/\/guia\/index\.html$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Guia de estruturas de dados');

  const destinos = [
    ['guia/array.html', 'Array'],
    ['guia/pilha.html', 'Pilha'],
    ['guia/fila.html', 'Fila'],
    ['guia/lista-encadeada.html', 'Lista encadeada'],
    ['guia/arvore-binaria.html', 'Árvore binária']
  ];
  for (const [href, titulo] of destinos) {
    await page.goto('/');
    await expect(page.locator('.estrutura-link[href="' + href + '"]')).toHaveCount(1);
    await page.click('.estrutura-link[href="' + href + '"]');
    await expect(page).toHaveURL(new RegExp('/' + href.replace('.', '\\.') + '$'));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo);
  }
});

test('home: demo, CTAs e rodapé apontam para o Guia e para o Visualizador livre', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero-cta')).toHaveAttribute('href', 'guia/pilha.html');
  const demoLink = page.locator('#demoOpen');
  await expect(demoLink).toHaveAttribute('href', 'guia/arvore-binaria.html');
  await page.click('.demo-pick[data-demo="pilha-array"]');
  await expect(demoLink).toHaveAttribute('href', 'guia/pilha.html');
  await expect(demoLink).toHaveAttribute('aria-label', 'Ler sobre Pilha no Guia');
  await page.click('.demo-pick[data-demo="meu-array"]');
  await expect(demoLink).toHaveAttribute('href', 'guia/array.html');
  await expect(page.locator('.site-nav a[href="guia/index.html"]')).toHaveCount(1);
  await expect(page.locator('.closing .pill-primary')).toHaveAttribute('href', 'visualizador.html');
  await expect(page.locator('.closing .pill-outline')).toHaveAttribute('href', 'guia/index.html');

  const busca = page.locator('.footer-col a[href="guia/arvore-binaria.html#exemplo-arvore-busca"]');
  await busca.click();
  await expect(page).toHaveURL(/\/guia\/arvore-binaria\.html#exemplo-arvore-busca$/);
  await expect(page.locator('#exemplo-arvore-busca')).toBeVisible();
  await page.goto('/');
  await page.locator('.footer-col a[href="guia/fila.html#exemplo-fila-indices"]').click();
  await expect(page).toHaveURL(/\/guia\/fila\.html#exemplo-fila-indices$/);
  await expect(page.locator('#exemplo-fila-indices')).toBeVisible();
});

test('home: acessibilidade sem violações críticas ou sérias', async ({ page }) => {
  await page.goto('/');
  const inicial = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const gravesInicial = inicial.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  expect(gravesInicial.map((v) => v.id)).toEqual([]);

  await page.click('.demo-pick[data-demo="meu-array"]');
  const array = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const gravesArray = array.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  expect(gravesArray.map((v) => v.id)).toEqual([]);
});
