const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..', '..');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'examples.js'), 'utf8'), context);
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
