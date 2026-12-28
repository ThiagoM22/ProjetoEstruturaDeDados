/* ED Viz — testes de conteúdo e navegação (sem navegador).
 *
 * Rode com: node tests/run-content.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
['js/util.js', 'js/tokenizer.js', 'js/parser.js', 'js/interpreter.js', 'js/examples.js', 'js/guia-lab-data.js', 'js/views.js'].forEach((f) => {
  const full = path.join(root, f);
  if (!fs.existsSync(full)) return;
  vm.runInThisContext(fs.readFileSync(full, 'utf8'), { filename: full });
});
const DSV = globalThis.DSV;

const GUIA_PAGINAS = {
  array: 'guia/array.html',
  pilha: 'guia/pilha.html',
  fila: 'guia/fila.html',
  lista: 'guia/lista-encadeada.html',
  arvore: 'guia/arvore-binaria.html'
};

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  ok  ' + name);
  } catch (e) {
    failed++;
    console.log('FAIL  ' + name + '\n      ' + e.message);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'condição falsa');
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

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

const traces = Object.create(null);
function traceDoExemplo(ex) {
  if (!traces[ex.id]) traces[ex.id] = DSV.interpret(ex.code);
  return traces[ex.id];
}

console.log('\n[exemplos x guia]');

test('todo exemplo declara uma estrutura conhecida', () => {
  assert(DSV.EXAMPLES.length === 16, 'esperava 16 exemplos, achei ' + DSV.EXAMPLES.length);
  DSV.EXAMPLES.forEach((ex) => {
    assert(ex.estrutura, 'exemplo sem estrutura: ' + ex.id);
    assert(GUIA_PAGINAS[ex.estrutura], 'estrutura sem página: ' + ex.estrutura + ' (' + ex.id + ')');
  });
});

test('todo exemplo executa sem erro', () => {
  DSV.EXAMPLES.forEach((ex) => {
    const trace = traceDoExemplo(ex);
    assert(!trace.error, ex.id + ': linha ' + (trace.error && trace.error.line) + ' — ' + (trace.error && trace.error.message));
    assert(trace.steps.length > 0, ex.id + ': trace vazio');
  });
});

console.log('\n[guia: hub e páginas por estrutura]');

test('cada estrutura tem página própria com as seis seções e o índice', () => {
  Object.keys(GUIA_PAGINAS).forEach((id) => {
    const html = read(GUIA_PAGINAS[id]);
    assert(html.indexOf('<body class="site guia-page guia-estrutura" data-estrutura="' + id + '">') >= 0, 'corpo da página divergente: ' + id);
    const secoes = ['o-que-e', 'experimente', 'como-funciona', 'como-ler', 'erros-comuns', 'exemplos'];
    const pos = secoes.map((s) => {
      secaoDaPagina(html, s);
      return html.indexOf('id="' + s + '"');
    });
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

console.log('\n[guia: conteúdo e figuras]');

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

console.log('\n[guia: laboratório]');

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
    const html = read(GUIA_PAGINAS[id]);
    const secao = secaoDaPagina(html, 'experimente');
    assert(new RegExp('<section[^>]*id="experimente"[^>]*data-guia-lab="' + id + '"').test(html), id + ': seção do lab');
    ['data-lab-stage', 'data-lab-code', 'data-lab-explain', 'data-lab-undo', 'data-lab-reset'].forEach((attr) => {
      assert(secao.indexOf(attr) >= 0, id + ': falta ' + attr);
    });
    Object.keys(DSV.GUIA_LABS[id].ops).forEach((op) => {
      assert(secao.indexOf('data-lab-op="' + op + '"') >= 0, id + ': botão ausente ' + op);
    });
  });
});

console.log('\n[guia: exemplos]');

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

test('cada card abre o exemplo apenas pelo Visualizador', () => {
  Object.keys(GUIA_PAGINAS).forEach((id) => {
    const html = read(GUIA_PAGINAS[id]);
    ['guiaPlayerDialog', 'data-exemplo-open', 'Abrir exemplo', 'data-player-code', 'data-player-state',
      'data-player-action="run"', 'data-player-action="slider"', 'data-player-action="speed"', 'data-player-close']
      .forEach((termo) => assert(html.indexOf(termo) < 0, id + ': ainda contém ' + termo));
    DSV.EXAMPLES.filter((ex) => ex.estrutura === id).forEach((ex) => {
      assert(html.indexOf('href="../visualizador.html?exemplo=' + ex.id + '"') >= 0, id + ': link do Visualizador ausente ' + ex.id);
    });
  });
});

test('Landing não expõe mais exemplos pelo Visualizador', () => {
  const html = read('index.html');
  assert(html.indexOf('visualizador.html?exemplo=') < 0, 'Landing não pode linkar exemplo no Visualizador');
  assert(/id="demoOpen" href="guia\/arvore-binaria\.html"/.test(html), 'demo aponta para a página da árvore');
  assert(html.indexOf('class="pill pill-primary" href="visualizador.html"') >= 0, 'fecho primário abre o Visualizador');
  assert(html.indexOf('class="pill pill-outline" href="guia/index.html">Ver os 16 exemplos</a>') >= 0, 'fecho secundário → hub');
  assert(read('guia/arvore-binaria.html').indexOf('id="exemplo-arvore-busca"') >= 0, 'âncora do rodapé (árvore)');
  assert(read('guia/fila.html').indexOf('id="exemplo-fila-indices"') >= 0, 'âncora do rodapé (fila)');
});

console.log('\n[visualizador livre]');

test('o Visualizador não oferece exemplos e aponta para o Guia', () => {
  const vis = read('visualizador.html');
  assert(vis.indexOf('id="exampleSelect"') < 0 && vis.indexOf('id="tabs"') < 0, 'sem seletor/abas de exemplo');
  assert(/<textarea(?=[^>]*id="code")(?=[^>]*placeholder="[^"]*Escreva)[^>]*>/.test(vis), 'placeholder do editor');
  assert(vis.indexOf('id="vizEmptyHint"') >= 0 && vis.indexOf('<a href="guia/index.html">Guia de estruturas</a>') >= 0, 'hint com link do Guia');
  assert(vis.indexOf('Escolha um exemplo') < 0, 'ajuda sem "Escolha um exemplo"');
  const app = read('js/app.js');
  ['exampleSelect', 'previewFirstStructure', 'openTab', 'closeTab', 'renderTabs'].forEach((termo) => {
    assert(app.indexOf(termo) < 0, 'app.js ainda contém ' + termo);
  });
  assert(read('js/main.js').indexOf("import './examples.js';") >= 0, 'main.js importa exemplos para ?exemplo=');
  ['index.html', 'guia/index.html'].forEach((arquivo) => {
    assert(read(arquivo).indexOf('visualizador.html?exemplo=') < 0, arquivo + ': link a exemplo no Visualizador');
  });
});

console.log('\n[html: cabeçalho, links e template]');

const arquivos = paginas();

test('todas as páginas têm cabeçalho e metadados', () => {
  arquivos.forEach((rel) => {
    const html = read(rel);
    assert(/<html[^>]*\blang="pt-BR"/.test(html), rel + ': lang pt-BR');
    assert(/<title>[^<]+<\/title>/.test(html), rel + ': title');
    assert(/<meta[^>]+name="description"[^>]+content="[^"]+"/.test(html), rel + ': meta description');
    assert(/<meta[^>]+charset="UTF-8"/i.test(html), rel + ': charset');
    assert(/<meta[^>]+name="viewport"/.test(html), rel + ': viewport');
    assert(html.indexOf('\uFFFD') < 0, rel + ': contém caractere de substituição (U+FFFD)');
    assert((html.match(/<h1[\s>]/g) || []).length === 1, rel + ': deve ter exatamente um h1');
  });
});

test('todo link interno aponta para um arquivo existente', () => {
  const problemas = [];
  arquivos.forEach((rel) => {
    const html = read(rel);
    const base = path.dirname(path.join(root, rel));
    const rx = /<(?:a|link)\b[^>]*\bhref="([^"]+)"/gi;
    let m;
    while ((m = rx.exec(html))) {
      const href = m[1].replace(/&amp;/g, '&');
      if (/^(https?:|mailto:|data:|#)/i.test(href)) continue;
      const alvo = href.split('#')[0].split('?')[0];
      if (!alvo) continue;
      if (alvo.charAt(0) === '/') {
        problemas.push(rel + ' -> ' + href + ' (caminho absoluto quebra em subpasta/estático)');
        continue;
      }
      const full = path.resolve(base, alvo);
      if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
        problemas.push(rel + ' -> ' + href + ' (não existe)');
      }
    }
  });
  assert(problemas.length === 0, problemas.join('; '));
});

test('toda imagem e script interno existe', () => {
  const problemas = [];
  arquivos.forEach((rel) => {
    const html = read(rel);
    const base = path.dirname(path.join(root, rel));
    const rx = /<(?:img|script)\b[^>]*\bsrc="([^"]+)"/gi;
    let m;
    while ((m = rx.exec(html))) {
      const src = m[1];
      if (/^(https?:|data:)/i.test(src)) continue;
      const full = path.resolve(base, src);
      if (!fs.existsSync(full)) problemas.push(rel + ' -> ' + src + ' (não existe)');
    }
  });
  assert(problemas.length === 0, problemas.join('; '));
});

test('todo link ?exemplo= existe e todo ?passo= cabe no trace', () => {
  const problemas = [];
  arquivos.forEach((rel) => {
    const html = read(rel);
    const base = 'http://local/' + rel.replace(/\\/g, '/');
    const rx = /<(?:a|link)\b[^>]*\bhref="([^"]+)"/gi;
    let m;
    while ((m = rx.exec(html))) {
      const href = m[1].replace(/&amp;/g, '&');
      if (href.indexOf('visualizador.html') < 0 || href.indexOf('?') < 0) continue;
      const url = new URL(href, base);
      const id = url.searchParams.get('exemplo');
      if (!id) continue;
      const ex = DSV.EXAMPLES.filter((e) => e.id === id)[0];
      if (!ex) {
        problemas.push(rel + ' -> exemplo inexistente: ' + id);
        continue;
      }
      const passo = parseInt(url.searchParams.get('passo'), 10);
      if (!url.searchParams.get('passo')) continue;
      const trace = traceDoExemplo(ex);
      if (!isFinite(passo) || passo < 1 || passo > trace.steps.length) {
        problemas.push(rel + ' -> ' + id + ': passo ' + passo + ' fora de 1..' + trace.steps.length);
      }
    }
  });
  assert(problemas.length === 0, problemas.join('; '));
});

test('todo snippet marcado como executável roda no interpretador', () => {
  const problemas = [];
  arquivos.forEach((rel) => {
    const html = read(rel);
    const rx = /<pre[^>]*><code[^>]*data-executavel[^>]*>([\s\S]*?)<\/code><\/pre>/gi;
    let m;
    while ((m = rx.exec(html))) {
      const code = m[1]
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, '&');
      const trace = DSV.interpret(code);
      if (trace.error) {
        problemas.push(rel + ': linha ' + trace.error.line + ' — ' + trace.error.message);
      }
    }
  });
  assert(problemas.length === 0, problemas.join('; '));
});

console.log('\n========================================');
console.log('Testes de conteúdo: ' + passed + ' passaram, ' + failed + ' falharam.');
process.exit(failed ? 1 : 0);
