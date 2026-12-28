const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

async function abrirCodigo(page) {
  if (!(await page.locator('#codePanel').isVisible())) await page.click('#btnToggleCode');
  await expect(page.locator('#codePanel')).toBeVisible();
}

test('visualizador: sem seletor/abas de exemplo e com estado vazio orientando', async ({ page }) => {
  const erros = [];
  page.on('pageerror', (e) => erros.push(String(e)));
  await page.goto('/visualizador.html');
  await expect(page.locator('#exampleSelect')).toHaveCount(0);
  await expect(page.locator('#tabs')).toHaveCount(0);
  await expect(page.locator('#code')).toHaveValue('');
  expect(await page.locator('#code').getAttribute('placeholder')).toContain('Escreva');
  await expect(page.locator('#vizEmptyHint')).toBeVisible();
  await expect(page.locator('#vizEmptyHint a')).toHaveAttribute('href', 'guia/index.html');
  await expect(page.locator('#stepLabel')).toHaveText('0 / 0');
  await page.click('#btnTopMenu');
  await expect(page.locator('#linkGuia')).toHaveAttribute('href', 'guia/index.html');
  expect(erros).toEqual([]);
});

test('visualizador: ?exemplo carrega o exemplo no editor e abre na prévia', async ({ page }) => {
  await page.goto('/visualizador.html?exemplo=pilha-array');
  await expect(page).toHaveURL(/\/visualizador\.html\?exemplo=pilha-array$/);
  await expect(page.locator('#exampleSelect')).toHaveCount(0);
  await expect(page.locator('#tabs')).toHaveCount(0);
  await expect(page.locator('#code')).toHaveValue(/pilha\.push/);
  await expect(page.locator('#stepLabel')).not.toHaveText('0 / 0');
  await expect(page.locator('#canvasTitle')).toHaveText('Pilha');
  await expect(page.locator('#structure .stack-cell').first()).toBeVisible();
  await expect(page.locator('#vizEmptyHint')).toBeHidden();

  await page.goto('/visualizador.html?exemplo=arvore-bst-remocao&passo=1');
  await expect(page.locator('#code')).toHaveValue(/class Node/);
  await expect(page.locator('#stepLabel')).toHaveText(/^1 \/ \d+$/);
  await expect(page.locator('#canvasTitle')).toHaveText('Árvore');

  await page.goto('/visualizador.html?exemplo=nao-existe');
  await expect(page).toHaveURL(/\/visualizador\.html\?exemplo=nao-existe$/);
  await expect(page.locator('#code')).toHaveValue('');
  await expect(page.locator('#stepLabel')).toHaveText('0 / 0');
});

test('visualizador: ?exemplo não sobrescreve o código salvo até o usuário editar', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('edviz.code')) localStorage.setItem('edviz.code', 'const meu = 1;');
  });
  await page.goto('/visualizador.html?exemplo=pilha-array');
  await expect(page.locator('#code')).toHaveValue(/pilha\.push/);
  expect(await page.evaluate(() => localStorage.getItem('edviz.code'))).toBe('const meu = 1;');
  await page.goto('/visualizador.html');
  await expect(page.locator('#code')).toHaveValue('const meu = 1;');
});

test('visualizador: código próprio executa e persiste em um único buffer', async ({ page }) => {
  await page.goto('/visualizador.html');
  await abrirCodigo(page);
  const codigo = 'const pilha = [];\npilha.push(10);\npilha.push(20);';
  await page.fill('#code', codigo);
  await page.click('#btnRun');
  if ((await page.locator('#btnPlay').textContent()) === '❚❚') await page.click('#btnPlay');
  await page.click('#btnLast');
  await expect(page.locator('#canvasTitle')).toContainText('Pilha');
  expect(await page.locator('#structure .stack-cell').count()).toBeGreaterThan(0);
  expect(await page.evaluate(() => localStorage.getItem('edviz.code'))).toBe(codigo);
  expect(await page.evaluate(() => localStorage.getItem('edviz.buffers'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('edviz.example'))).toBeNull();
  await page.reload();
  await expect(page.locator('#code')).toHaveValue(codigo);
});

test('visualizador: migração de edviz.buffers para edviz.code', async ({ page }) => {
  const antigo = JSON.stringify({
    'fila-array': 'const fila = [];',
    'pilha-array': 'const pilha = [];\npilha.push(7);'
  });
  await page.addInitScript((buffers) => {
    if (!localStorage.getItem('edviz.code')) {
      localStorage.setItem('edviz.example', 'pilha-array');
      localStorage.setItem('edviz.buffers', buffers);
    }
  }, antigo);
  await page.goto('/visualizador.html');
  await expect(page.locator('#code')).toHaveValue(/pilha\.push\(7\)/);
  expect(await page.evaluate(() => localStorage.getItem('edviz.code'))).toContain('pilha.push(7)');
  expect(await page.evaluate(() => localStorage.getItem('edviz.buffers'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('edviz.example'))).toBeNull();

  await page.goto('/visualizador.html');
  await page.evaluate(() => {
    localStorage.setItem('edviz.code', 'const novo = 1;');
    localStorage.setItem('edviz.example', 'fila-array');
    localStorage.setItem('edviz.buffers', JSON.stringify({ 'fila-array': 'const fila = [];' }));
  });
  await page.goto('/visualizador.html');
  await expect(page.locator('#code')).toHaveValue('const novo = 1;');
  expect(await page.evaluate(() => localStorage.getItem('edviz.code'))).toBe('const novo = 1;');
});

test('visualizador: ajuda e menu citam o Guia e não mencionam escolher exemplo', async ({ page }) => {
  await page.goto('/visualizador.html');
  await page.click('#btnTopMenu');
  await expect(page.locator('#linkGuia')).toHaveAttribute('href', 'guia/index.html');
  await page.click('#btnHelp');
  const ajuda = page.locator('#helpDialog');
  await expect(ajuda).toBeVisible();
  await expect(ajuda.locator('a[href="guia/index.html"]')).toHaveCount(1);
  await expect(ajuda).not.toContainText('Escolha um exemplo');
});
