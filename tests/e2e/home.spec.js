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
  await expect(page.locator('#demoOpen')).toHaveAttribute('href', 'visualizador.html?exemplo=arvore-busca&passo=26');

  await page.click('#demoNext');
  await expect(page.locator('#demoStep')).toHaveText('27 / 39');
  await expect(page.locator('#demoState')).toHaveText('pausado');
  await expect(page.locator('.demo-cline.is-current')).toHaveAttribute('data-line', '28');
  await expect(page.locator('#demoOpen')).toHaveAttribute('href', 'visualizador.html?exemplo=arvore-busca&passo=27');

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
  await expect(page.locator('#demoOpen')).toHaveAttribute('href', 'visualizador.html?exemplo=pilha-array&passo=5');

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
  await page.click('.site-menu-panel a[href="#estruturas"]');
  await expect(page.locator('.site-menu')).not.toHaveAttribute('open', '');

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

  await page.click('.site-nav a[href="#estruturas"]');
  await expect.poll(async () => page.evaluate(() => Math.round(document.getElementById('estruturas').getBoundingClientRect().top))).toBe(72);
  await expect.poll(async () => page.evaluate(() => Math.round(document.querySelector('.site-header').getBoundingClientRect().bottom))).toBe(72);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.click('.site-menu summary');
  await expect(page.locator('.site-menu-panel')).toBeVisible();
  await page.click('.site-menu-panel a[href="#estruturas"]');
  await expect(page.locator('.site-menu')).not.toHaveAttribute('open', '');
  await expect.poll(async () => page.evaluate(() => Math.round(document.getElementById('estruturas').getBoundingClientRect().top))).toBe(72);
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
