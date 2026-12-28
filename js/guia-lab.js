(function () {
  'use strict';

  var DSV = window.DSV;
  if (!DSV || !DSV.GUIA_LABS) return;
  var esc = DSV.escapeHtml;

  function fitStage(host) {
    if (!host) return;
    var vp = host.querySelector('.canvas-viewport');
    var stageEl = host.querySelector('.canvas-stage');
    if (!vp || !stageEl) return;
    if (stageEl.querySelector('.empty')) {
      host.style.setProperty('--canvas-zoom', '1');
      host.style.setProperty('--canvas-x', '0px');
      host.style.setProperty('--canvas-y', '0px');
      return;
    }
    var sw = stageEl.offsetWidth || 0;
    var sh = stageEl.offsetHeight || 0;
    var vw = vp.clientWidth || host.clientWidth || 0;
    var vh = vp.clientHeight || host.clientHeight || 0;
    if (!sw || !sh || !vw || !vh) return;
    var box = { w: sw, h: sh, cx: sw / 2, cy: sh / 2 };
    var raw = stageEl.getAttribute('data-content');
    if (raw) {
      var p = raw.split(' ');
      var x = parseFloat(p[0]);
      var y = parseFloat(p[1]);
      var w = parseFloat(p[2]);
      var h = parseFloat(p[3]);
      if (isFinite(x) && isFinite(y) && w > 0 && h > 0) {
        box.w = w;
        box.h = h;
        box.cx = x + w / 2;
        box.cy = y + h / 2;
      }
    }
    var pad = Math.max(14, Math.min(32, Math.min(vw, vh) * 0.08));
    var fit = Math.min((vw - pad) / box.w, (vh - pad) / box.h);
    var zoom = Math.max(0.35, Math.min(1.75, fit));
    host.style.setProperty('--canvas-zoom', String(Math.round(zoom * 1000) / 1000));
    host.style.setProperty('--canvas-x', Math.round(vw / 2 - box.cx * zoom) + 'px');
    host.style.setProperty('--canvas-y', Math.round(vh / 2 - box.cy * zoom) + 'px');
  }

  function stateKey(step, sel) {
    if (!sel) return '';
    var root = sel.id != null ? DSV.findValueById(step, sel.id) : null;
    var win = sel.win ? sel.win.start + ':' + sel.win.end : '';
    return [sel.type || '', sel.id == null ? '' : sel.id, sel.tailId == null ? '' : sel.tailId, win, JSON.stringify(root)].join('|');
  }

  var GENERIC_EXPLAIN = /^(Sem alterações na árvore neste passo\.|A lista está sendo atualizada\.|A busca por níveis procura a primeira posição livre\.|Visitando o nó .+\.|A remoção percorre a lista à procura do valor\.|A busca percorre a lista do início ao fim\.)$/;

  function isGenericExplain(text) {
    return !text || GENERIC_EXPLAIN.test(text);
  }

  function opStartIndex(steps) {
    var start = steps.length - 1;
    for (var j = steps.length - 2; j >= 0; j--) {
      if (!((steps[j].stack || []).length)) {
        start = j + 1;
        break;
      }
      start = j;
    }
    return start;
  }

  function pickStep(steps, infos) {
    var n = steps.length;
    var start = opStartIndex(steps);
    var render = -1;
    var explain = -1;
    var i;
    for (i = n - 1; i >= start; i--) {
      var changed = infos[i].key !== (i > 0 ? infos[i - 1].key : '');
      if (!changed) continue;
      if (render < 0) render = i;
      if (explain < 0 && !isGenericExplain(infos[i].text)) explain = i;
    }
    if (render >= 0) return { render: render, explain: explain >= 0 ? explain : render, changed: true };
    for (i = n - 1; i >= start; i--) {
      if (!isGenericExplain(infos[i].text)) return { render: i, explain: i, changed: false };
    }
    for (i = n - 1; i >= start; i--) {
      if (infos[i].text) return { render: i, explain: i, changed: false };
    }
    return { render: n - 1, explain: n - 1, changed: false };
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-guia-lab]'), function (root) {
    var id = root.getAttribute('data-guia-lab');
    var lab = DSV.GUIA_LABS[id];
    if (!lab) return;
    var stage = root.querySelector('[data-lab-stage]');
    var form = root.querySelector('[data-lab-form]');
    var codeEl = root.querySelector('[data-lab-code]');
    var explainEl = root.querySelector('[data-lab-explain]');
    var opEl = root.querySelector('[data-lab-opname]');
    var errorEl = root.querySelector('[data-lab-error]');
    var undoBtn = root.querySelector('[data-lab-undo]');
    var resetBtn = root.querySelector('[data-lab-reset]');
    if (!stage || !form || !codeEl || !explainEl || !errorEl) return;

    var ops = [];
    var counter = lab.seedCount != null ? lab.seedCount : null;

    function showError(msg) {
      errorEl.textContent = msg;
      errorEl.hidden = false;
    }

    function clearError() {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }

    function updateButtons() {
      if (undoBtn) undoBtn.disabled = ops.length === 0;
      if (counter != null) {
        var popKey = id === 'fila' ? 'desenfileirar' : 'pop';
        var popBtn = root.querySelector('[data-lab-op="' + popKey + '"]');
        if (popBtn) popBtn.disabled = counter <= 0;
      }
    }

    function render() {
      var lines = lab.seed.concat(ops.map(function (o) { return o.code; }));
      var program = (lab.prelude ? lab.prelude + '\n' : '') + lines.join('\n');
      var trace = DSV.interpret(program);
      if (trace.error) {
        showError('Erro: ' + trace.error.message);
        return;
      }
      var steps = trace.steps;
      var opsMap = DSV.buildOpsMap(steps);
      var visit = DSV.computeVisitOrder(steps);
      var candidates = DSV.traceCandidates(steps, opsMap);
      var srcLines = program.split('\n');
      var infos = [];
      var walkSticky = null;
      for (var si = 0; si < steps.length; si++) {
        var sStep = steps[si];
        var sres = DSV.chooseStructure(sStep, { opsMap: opsMap, forced: null, sticky: walkSticky });
        walkSticky = sres.sticky;
        var sLine = (srcLines[sStep.line - 1] || '').trim();
        var sInfo = DSV.explainStep(sStep, sres.selection, {
          prevStep: si > 0 ? steps[si - 1] : null,
          nextStep: si < steps.length - 1 ? steps[si + 1] : null,
          lineText: sLine
        }) || {};
        infos.push({
          sel: sres.selection,
          op: sInfo.op || '',
          text: sInfo.text || '',
          key: stateKey(sStep, sres.selection)
        });
      }
      var picked = pickStep(steps, infos);
      var index = picked.render;
      var step = steps[index];
      var chosen = infos[index];
      var explain = infos[picked.explain];
      var renderLine = (srcLines[step.line - 1] || '').trim();
      DSV.renderStructure(stage, chosen.sel, step, {
        opsMap: opsMap,
        pointers: step.pointers || {},
        events: step.events || [],
        visit: visit,
        prevStep: index > 0 ? steps[index - 1] : null,
        nextStep: index < steps.length - 1 ? steps[index + 1] : null,
        lineText: renderLine,
        steps: steps,
        stepIndex: index,
        expectedStructure: candidates.length ? candidates[0] : null,
        traceError: false,
        animMs: 240
      });
      fitStage(stage);
      var explainOp = explain.op || 'Operação';
      var explainText = explain.text || 'Estado atual da estrutura.';
      if (!picked.changed && lab.expectedType === 'list' && /^Remoção/.test(explainOp)) {
        explainText = 'O valor não está na lista; nada foi removido.';
      }
      if (opEl) opEl.textContent = explainOp;
      explainEl.textContent = explainText;
      codeEl.innerHTML = lines.map(function (line, i) {
        return '<span class="guia-lab-line' + (i === lines.length - 1 ? ' is-current' : '') + '">' + esc(line) + '</span>';
      }).join('\n');
      if (codeEl.parentNode && typeof codeEl.parentNode.scrollTop === 'number') {
        codeEl.parentNode.scrollTop = codeEl.parentNode.scrollHeight;
      }
      updateButtons();
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var primary = form.querySelector('[data-lab-op]');
      if (primary && !primary.disabled) primary.click();
    });

    form.addEventListener('click', function (ev) {
      var btn = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-lab-op]') : null;
      if (!btn || !form.contains(btn) || btn.disabled) return;
      var opId = btn.getAttribute('data-lab-op');
      var def = lab.ops[opId];
      if (!def) return;
      var valores = {};
      for (var i = 0; i < def.inputs.length; i++) {
        var campo = def.inputs[i];
        var field = form.querySelector('[name="' + campo + '"]');
        var raw = field ? String(field.value).trim() : '';
        if (!raw) {
          showError('Preencha o campo ' + (campo === 'indice' ? 'índice' : 'valor') + '.');
          return;
        }
        if (id !== 'fila') {
          var num = Number(raw);
          if (!isFinite(num)) {
            showError('Informe um número válido no campo ' + (campo === 'indice' ? 'índice' : 'valor') + '.');
            if (field && typeof field.focus === 'function') field.focus();
            return;
          }
          if (campo === 'indice' && (Math.floor(num) !== num || num < 0)) {
            showError('Informe um índice inteiro (número) maior ou igual a 0.');
            if (field && typeof field.focus === 'function') field.focus();
            return;
          }
          valores[campo] = num;
        } else {
          valores[campo] = raw;
        }
      }
      clearError();
      var delta = 0;
      if (id === 'pilha') delta = opId === 'push' ? 1 : (opId === 'pop' ? -1 : 0);
      else if (id === 'fila') delta = opId === 'enfileirar' ? 1 : (opId === 'desenfileirar' ? -1 : 0);
      ops.push({ op: opId, code: def.code(valores), delta: delta });
      if (counter != null) counter += delta;
      render();
    });

    if (undoBtn) {
      undoBtn.addEventListener('click', function () {
        if (!ops.length) return;
        var last = ops.pop();
        if (counter != null) counter -= last.delta;
        clearError();
        render();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        ops = [];
        if (counter != null) counter = lab.seedCount;
        clearError();
        render();
      });
    }

    window.addEventListener('resize', function () { fitStage(stage); });
    render();
  });
})();
