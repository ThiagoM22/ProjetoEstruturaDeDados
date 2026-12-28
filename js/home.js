import './util.js';
import './tokenizer.js';
import './parser.js';
import './interpreter.js';
import './examples.js';
import './anim.js';
import './rough.js';
import './views.js';

(function () {
  'use strict';

  var DSV = window.DSV;
  var esc = DSV.escapeHtml;
  var $ = function (id) { return document.getElementById(id); };

  var DEMOS = {
    'arvore-busca': { start: 26, file: 'arvore-busca.js', pagina: 'guia/arvore-binaria.html', nome: 'Árvore binária' },
    'pilha-array': { start: 5, file: 'pilha-array.js', pagina: 'guia/pilha.html', nome: 'Pilha' },
    'fila-array': { start: 5, file: 'fila-array.js', pagina: 'guia/fila.html', nome: 'Fila' },
    'lista-encadeada': { start: 21, file: 'lista-encadeada.js', pagina: 'guia/lista-encadeada.html', nome: 'Lista encadeada' },
    'meu-array': { start: 68, file: 'meu-array.js', pagina: 'guia/array.html', nome: 'Array' }
  };

  var BASE_INTERVAL = 760;

  var els = {
    demo: $('demo'),
    list: document.querySelector('.demo-list'),
    panel: $('demoPanel'),
    fileName: $('demoFileName'),
    state: $('demoState'),
    run: $('demoRun'),
    open: $('demoOpen'),
    codeView: $('demoCodeView'),
    code: $('demoCode'),
    lineLabel: $('demoLineLabel'),
    title: $('demoTitle'),
    sub: $('demoSub'),
    structure: $('demoStructure'),
    mobileLn: $('demoMobileLn'),
    mobileCode: $('demoMobileCode'),
    op: $('demoOp'),
    text: $('demoText'),
    first: $('demoFirst'),
    prev: $('demoPrev'),
    play: $('demoPlay'),
    next: $('demoNext'),
    last: $('demoLast'),
    slider: $('demoSlider'),
    step: $('demoStep'),
    speed: $('demoSpeed'),
    menu: document.querySelector('.site-menu')
  };

  if (!els.demo || !els.list || !els.structure) return;

  var cache = Object.create(null);
  var state = {
    id: null,
    demo: null,
    index: 0,
    sticky: null,
    playing: false,
    timer: null,
    speed: 1,
    lineEls: [],
    currentLineEl: null
  };

  var HL_RX = /(\/\/[^\n]*|\/\*.*?\*\/)|("[^"\n]*"|'[^'\n]*'|`[^`\n]*`)|(\b\d+(?:\.\d+)?\b)|(#?[A-Za-z_$][\w$]*)|([{}()\[\];,.])/g;
  var HL_CTRL = { if: 1, else: 1, while: 1, do: 1, for: 1, of: 1, return: 1, break: 1, continue: 1, instanceof: 1, typeof: 1, delete: 1 };
  var HL_KW = { let: 1, const: 1, var: 1, function: 1, class: 1, new: 1, this: 1, true: 1, false: 1, null: 1, undefined: 1 };

  function highlightLine(line) {
    var out = '';
    var last = 0;
    var lastWord = '';
    var m;
    HL_RX.lastIndex = 0;
    while ((m = HL_RX.exec(line))) {
      out += esc(line.slice(last, m.index));
      var cls = null;
      if (m[1]) cls = 'tok-comment';
      else if (m[2]) cls = 'tok-string';
      else if (m[3]) cls = 'tok-num';
      else if (m[5]) cls = null;
      else {
        var w = m[0];
        if (HL_CTRL[w]) cls = 'tok-ctrl';
        else if (HL_KW[w]) cls = 'tok-kw';
        else if (lastWord === 'class' || lastWord === 'new') cls = 'tok-type';
        else if (/^\s*\(/.test(line.slice(m.index + w.length))) cls = 'tok-fn';
        else cls = 'tok-var';
        lastWord = w;
      }
      out += cls ? '<span class="' + cls + '">' + esc(m[0]) + '</span>' : esc(m[0]);
      last = m.index + m[0].length;
    }
    out += esc(line.slice(last));
    return out;
  }

  function loadDemo(id) {
    if (cache[id]) return cache[id];
    var example = null;
    for (var i = 0; i < DSV.EXAMPLES.length; i++) {
      if (DSV.EXAMPLES[i].id === id) { example = DSV.EXAMPLES[i]; break; }
    }
    if (!example) return null;
    var trace = DSV.interpret(example.code);
    var opsMap = DSV.buildOpsMap(trace.steps);
    var visit = DSV.computeVisitOrder(trace.steps);
    var candidates = DSV.traceCandidates(trace.steps, opsMap);
    var data = {
      id: id,
      example: example,
      trace: trace,
      opsMap: opsMap,
      visit: visit,
      candidates: candidates,
      lines: example.code.split('\n'),
      sel: null
    };
    cache[id] = data;
    return data;
  }

  function consoleTextAt(trace, index) {
    if (!trace || !trace.output) return '';
    var parts = [];
    trace.output.forEach(function (o) {
      if (o.step === index) parts.push(o.text);
    });
    return parts.join(' · ');
  }

  function renderCode(d) {
    var html = '';
    for (var i = 0; i < d.lines.length; i++) {
      html += '<span class="demo-cline" data-line="' + (i + 1) + '">' +
        '<span class="demo-ln" aria-hidden="true">' + (i + 1) + '</span>' +
        '<span class="demo-lt">' + highlightLine(d.lines[i]) + '</span></span>';
    }
    els.code.innerHTML = html;
    state.lineEls = Array.prototype.slice.call(els.code.querySelectorAll('.demo-cline'));
    state.currentLineEl = null;
  }

  function setMeta(meta) {
    els.title.textContent = meta.title || '';
    els.sub.textContent = meta.sub || '';
    els.sub.hidden = !meta.sub;
  }

  function chooseSelection(step) {
    var res = DSV.chooseStructure(step, {
      opsMap: state.demo.opsMap,
      forced: null,
      sticky: state.sticky
    });
    state.sticky = res.sticky;
    return res.selection;
  }

  function fitCanvas() {
    var host = els.structure;
    if (!host) return;
    var vp = host.querySelector('.canvas-viewport');
    var stage = host.querySelector('.canvas-stage');
    if (!vp || !stage) return;
    if (stage.querySelector('.empty')) {
      host.style.setProperty('--canvas-zoom', '1');
      host.style.setProperty('--canvas-x', '0px');
      host.style.setProperty('--canvas-y', '0px');
      return;
    }
    var sw = stage.offsetWidth || 0;
    var sh = stage.offsetHeight || 0;
    var vw = vp.clientWidth || host.clientWidth || 0;
    var vh = vp.clientHeight || host.clientHeight || 0;
    if (!sw || !sh || !vw || !vh) return;
    var box = { w: sw, h: sh, cx: sw / 2, cy: sh / 2 };
    var raw = stage.getAttribute('data-content');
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

  function updateCode(d, step) {
    if (state.currentLineEl) state.currentLineEl.classList.remove('is-current');
    var lineEl = state.lineEls[step.line - 1] || null;
    state.currentLineEl = lineEl;
    if (lineEl) {
      lineEl.classList.add('is-current');
      var viewRect = els.codeView.getBoundingClientRect();
      var lineRect = lineEl.getBoundingClientRect();
      var lineTop = lineRect.top - viewRect.top + els.codeView.scrollTop;
      var lineHeight = lineRect.height || 22;
      var padTop = parseFloat(window.getComputedStyle(els.codeView).paddingTop) || 0;
      var target = lineTop - (els.codeView.clientHeight - lineHeight) / 2;
      var snapped = padTop + Math.round((target - padTop) / lineHeight) * lineHeight;
      els.codeView.scrollTop = Math.max(0, snapped);
      els.codeView.scrollLeft = 0;
    }
    els.lineLabel.textContent = 'linha ' + step.line;
    els.mobileLn.textContent = String(step.line);
    els.mobileCode.innerHTML = highlightLine(d.lines[step.line - 1] || '');
  }

  function updateExplain(d, step, sel, lineText) {
    var steps = d.trace.steps;
    var info = DSV.explainStep(step, sel, {
      prevStep: state.index > 0 ? steps[state.index - 1] : null,
      nextStep: state.index < steps.length - 1 ? steps[state.index + 1] : null,
      lineText: lineText
    });
    var op = (info && info.op) || 'Execução';
    var text = (info && info.text) || '';
    if (!text) {
      if (op === 'Saída') {
        var printed = consoleTextAt(d.trace, state.index);
        text = printed ? 'console.log imprimiu: ' + printed : 'Saída do console registrada.';
      } else if (op === 'Representação') {
        text = 'Atualizando a representação da estrutura.';
      } else if (lineText) {
        text = 'Executando: ' + lineText;
      } else {
        text = 'Executando a linha ' + step.line + '.';
      }
    }
    els.op.textContent = op;
    els.text.textContent = text;
    els.text.title = text;
  }

  function setState(label, attr) {
    els.state.textContent = label;
    els.state.setAttribute('data-state', attr || label);
  }

  function updatePlayUi() {
    var total = state.demo ? state.demo.trace.steps.length : 0;
    els.play.classList.toggle('is-playing', state.playing);
    els.play.setAttribute('aria-pressed', state.playing ? 'true' : 'false');
    var label = state.playing ? 'Pausar' : 'Reproduzir';
    els.play.setAttribute('aria-label', label);
    els.play.title = label + ' (Espaço)';
    els.play.disabled = total <= 1;
    els.run.disabled = total <= 1;
  }

  function updateTransport(d) {
    var total = d.trace.steps.length;
    var i = state.index;
    els.step.textContent = (i + 1) + ' / ' + total;
    els.slider.max = String(Math.max(total - 1, 0));
    els.slider.value = String(i);
    var pct = total > 1 ? (i / (total - 1)) * 100 : 0;
    els.slider.style.setProperty('--fill', pct.toFixed(2) + '%');
    els.slider.setAttribute('aria-valuetext', 'Passo ' + (i + 1) + ' de ' + total);
    els.first.disabled = i <= 0;
    els.prev.disabled = i <= 0;
    els.next.disabled = i >= total - 1;
    els.last.disabled = i >= total - 1;
    var alvo = DEMOS[d.id];
    els.open.href = alvo.pagina;
    els.open.title = 'Ler sobre ' + alvo.nome + ' no Guia';
    els.open.setAttribute('aria-label', 'Ler sobre ' + alvo.nome + ' no Guia');
    updatePlayUi();
  }

  function goto(index, keepSticky) {
    var d = state.demo;
    if (!d) return;
    var steps = d.trace.steps;
    if (!steps.length) return;
    state.index = Math.max(0, Math.min(steps.length - 1, index));
    if (!keepSticky) state.sticky = null;
    var step = steps[state.index];
    var sel = chooseSelection(step);
    d.sel = sel;
    var lineText = (d.lines[step.line - 1] || '').trim();
    DSV.renderStructure(els.structure, sel, step, {
      opsMap: d.opsMap,
      pointers: step.pointers || {},
      events: step.events || [],
      visit: d.visit,
      prevStep: state.index > 0 ? steps[state.index - 1] : null,
      nextStep: state.index < steps.length - 1 ? steps[state.index + 1] : null,
      lineText: lineText,
      steps: steps,
      stepIndex: state.index,
      expectedStructure: d.candidates && d.candidates.length ? d.candidates[0] : null,
      traceError: !!(d.trace && d.trace.error),
      onMeta: setMeta,
      animMs: state.playing ? Math.max(90, Math.min(320, Math.round(360 / state.speed))) : 240
    });
    fitCanvas();
    updateCode(d, step);
    updateExplain(d, step, sel, lineText);
    updateTransport(d);
  }

  function clearTimer() {
    if (state.timer != null) {
      window.clearTimeout(state.timer);
      state.timer = null;
    }
  }

  function interval() {
    return Math.round(BASE_INTERVAL / state.speed);
  }

  function schedule() {
    clearTimer();
    state.timer = window.setTimeout(tick, interval());
  }

  function finishPlayback() {
    clearTimer();
    state.playing = false;
    setState('fim');
    updatePlayUi();
  }

  function tick() {
    state.timer = null;
    if (!state.playing || !state.demo) return;
    var total = state.demo.trace.steps.length;
    if (state.index >= total - 1) { finishPlayback(); return; }
    goto(state.index + 1, true);
    if (state.playing) {
      if (state.index >= total - 1) finishPlayback();
      else schedule();
    }
  }

  function play() {
    if (!state.demo || state.playing) return;
    var total = state.demo.trace.steps.length;
    if (total <= 1) return;
    if (state.index >= total - 1) goto(0, false);
    state.playing = true;
    setState('executando');
    updatePlayUi();
    schedule();
  }

  function pause() {
    if (!state.playing) return;
    clearTimer();
    state.playing = false;
    setState('pausado');
    updatePlayUi();
  }

  function togglePlay() {
    if (state.playing) pause();
    else play();
  }

  function manualGo(index) {
    if (!state.demo) return;
    clearTimer();
    state.playing = false;
    updatePlayUi();
    goto(index, false);
    setState(state.index >= state.demo.trace.steps.length - 1 ? 'fim' : 'pausado');
  }

  function executeFromStart() {
    if (!state.demo) return;
    clearTimer();
    state.playing = false;
    state.sticky = null;
    goto(0, false);
    if (state.demo.trace.steps.length > 1) {
      play();
    } else {
      setState('fim');
      updatePlayUi();
    }
  }

  function setActiveTab(id) {
    var tabs = els.list.querySelectorAll('.demo-pick');
    for (var i = 0; i < tabs.length; i++) {
      var active = tabs[i].getAttribute('data-demo') === id;
      tabs[i].classList.toggle('is-active', active);
      tabs[i].setAttribute('aria-selected', active ? 'true' : 'false');
      tabs[i].setAttribute('tabindex', active ? '0' : '-1');
      if (active) {
        if (els.panel) els.panel.setAttribute('aria-labelledby', tabs[i].id);
      }
    }
  }

  function selectDemo(id) {
    if (!DEMOS[id]) return;
    var d = loadDemo(id);
    if (!d) return;
    clearTimer();
    state.playing = false;
    state.demo = d;
    state.id = id;
    state.sticky = null;
    state.index = 0;
    els.fileName.textContent = DEMOS[id].file;
    els.codeView.scrollTop = 0;
    els.codeView.scrollLeft = 0;
    renderCode(d);
    setActiveTab(id);
    var startIndex = Math.max(0, Math.min(d.trace.steps.length - 1, DEMOS[id].start - 1));
    goto(startIndex, false);
    setState('prévia');
    updatePlayUi();
    els.demo.setAttribute('data-demo-ready', 'true');
  }

  els.list.addEventListener('click', function (ev) {
    var btn = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('.demo-pick') : null;
    if (!btn || !els.list.contains(btn)) return;
    selectDemo(btn.getAttribute('data-demo'));
  });

  els.list.addEventListener('keydown', function (ev) {
    var btn = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('.demo-pick') : null;
    if (!btn) return;
    var tabs = Array.prototype.slice.call(els.list.querySelectorAll('.demo-pick'));
    var idx = tabs.indexOf(btn);
    if (idx < 0) return;
    var next = -1;
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    else if (ev.key === 'Home') next = 0;
    else if (ev.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    ev.preventDefault();
    selectDemo(tabs[next].getAttribute('data-demo'));
    tabs[next].focus();
  });

  els.first.addEventListener('click', function () { manualGo(0); });
  els.prev.addEventListener('click', function () { manualGo(state.index - 1); });
  els.next.addEventListener('click', function () { manualGo(state.index + 1); });
  els.last.addEventListener('click', function () {
    manualGo(state.demo ? state.demo.trace.steps.length - 1 : 0);
  });
  els.play.addEventListener('click', togglePlay);
  els.run.addEventListener('click', executeFromStart);

  els.slider.addEventListener('input', function () {
    var target = parseInt(els.slider.value, 10);
    if (!isFinite(target)) return;
    clearTimer();
    state.playing = false;
    updatePlayUi();
    goto(target, false);
    setState(state.demo && state.index >= state.demo.trace.steps.length - 1 ? 'fim' : 'pausado');
  });

  els.speed.addEventListener('change', function () {
    var value = parseFloat(els.speed.value);
    state.speed = isFinite(value) && value > 0 ? value : 1;
    if (state.playing) schedule();
  });

  var header = document.querySelector('.site-header');
  if (header) {
    var syncHeader = function () {
      var y = window.scrollY || window.pageYOffset || 0;
      var scrolled = header.classList.contains('is-scrolled');
      if (!scrolled && y > 8) header.classList.add('is-scrolled');
      else if (scrolled && y <= 4) header.classList.remove('is-scrolled');
    };
    window.addEventListener('scroll', syncHeader, { passive: true });
    syncHeader();
  }

  function initScrollReveal() {
    var root = document.documentElement;
    var targets = document.querySelectorAll('[data-reveal]');
    if (!targets.length || typeof IntersectionObserver !== 'function') return;
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (reduce && reduce.matches) return;
    root.classList.add('motion-ready');
    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (!entries[i].isIntersecting) continue;
        entries[i].target.classList.add('is-revealed');
        observer.unobserve(entries[i].target);
      }
    }, { threshold: 0.12 });
    for (var i = 0; i < targets.length; i++) observer.observe(targets[i]);
    if (reduce && typeof reduce.addEventListener === 'function') {
      reduce.addEventListener('change', function () {
        if (!reduce.matches) return;
        root.classList.remove('motion-ready');
        observer.disconnect();
      });
    }
  }

  function initFeatureTilt() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.feature-media'));
    if (!cards.length) return;
    var fine = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var MAX_TILT = 8;
    var states = cards.map(function (el) {
      return { el: el, curX: 0, curY: 0, goalX: 0, goalY: 0, raf: 0, last: 0, hovered: false };
    });

    function enabled() {
      return (!fine || fine.matches) && !(reduce && reduce.matches);
    }

    function apply(s) {
      s.el.style.setProperty('--tilt-x', s.curX.toFixed(2) + 'deg');
      s.el.style.setProperty('--tilt-y', s.curY.toFixed(2) + 'deg');
    }

    function clearCard(s) {
      if (s.raf) {
        window.cancelAnimationFrame(s.raf);
        s.raf = 0;
      }
      s.curX = 0;
      s.curY = 0;
      s.goalX = 0;
      s.goalY = 0;
      s.hovered = false;
      s.last = 0;
      s.el.classList.remove('is-tilting');
      s.el.style.removeProperty('--tilt-x');
      s.el.style.removeProperty('--tilt-y');
    }

    function loop(s, ts) {
      var dt = s.last ? Math.min(64, ts - s.last) : 16;
      s.last = ts;
      var k = 1 - Math.exp(-dt / 70);
      s.curX += (s.goalX - s.curX) * k;
      s.curY += (s.goalY - s.curY) * k;
      var done = true;
      if (Math.abs(s.goalX - s.curX) < 0.02) s.curX = s.goalX;
      else done = false;
      if (Math.abs(s.goalY - s.curY) < 0.02) s.curY = s.goalY;
      else done = false;
      if (s.curX === 0 && s.curY === 0 && s.goalX === 0 && s.goalY === 0) {
        s.el.classList.remove('is-tilting');
        s.el.style.removeProperty('--tilt-x');
        s.el.style.removeProperty('--tilt-y');
        s.raf = 0;
        s.last = 0;
        return;
      }
      apply(s);
      if (done) {
        s.raf = 0;
        s.last = 0;
        return;
      }
      s.raf = window.requestAnimationFrame(function (next) { loop(s, next); });
    }

    function kick(s) {
      if (s.raf) return;
      s.raf = window.requestAnimationFrame(function (ts) { loop(s, ts); });
    }

    function setGoal(s, ev) {
      var rect = s.el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var px = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width)) - 0.5;
      var py = Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height)) - 0.5;
      s.goalY = px * 2 * MAX_TILT;
      s.goalX = -py * 2 * MAX_TILT;
    }

    function release(s) {
      if (!s.hovered && !s.raf) return;
      s.hovered = false;
      s.goalX = 0;
      s.goalY = 0;
      kick(s);
    }

    function sync() {
      var on = enabled();
      states.forEach(function (s) {
        if (on) {
          s.el.classList.add('tilt-ready');
        } else {
          s.el.classList.remove('tilt-ready');
          clearCard(s);
        }
      });
    }

    states.forEach(function (s) {
      s.el.addEventListener('pointerenter', function (ev) {
        if (!s.el.classList.contains('tilt-ready') || ev.pointerType === 'touch') return;
        s.hovered = true;
        s.el.classList.add('is-tilting');
        setGoal(s, ev);
        kick(s);
      });
      s.el.addEventListener('pointermove', function (ev) {
        if (!s.el.classList.contains('tilt-ready') || ev.pointerType === 'touch') return;
        if (!s.hovered) {
          s.hovered = true;
          s.el.classList.add('is-tilting');
        }
        setGoal(s, ev);
        kick(s);
      });
      s.el.addEventListener('pointerleave', function () { release(s); });
      s.el.addEventListener('pointercancel', function () { release(s); });
    });

    function releaseAll() {
      states.forEach(release);
    }

    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) releaseAll();
    });

    function watch(mq) {
      if (!mq) return;
      if (typeof mq.addEventListener === 'function') mq.addEventListener('change', sync);
      else if (typeof mq.addListener === 'function') mq.addListener(sync);
    }

    watch(fine);
    watch(reduce);
    sync();
  }

  if (els.menu) {
    var menuSummary = els.menu.querySelector('summary');
    var syncMenuLabel = function () {
      if (menuSummary) menuSummary.setAttribute('aria-label', els.menu.open ? 'Fechar menu' : 'Abrir menu');
    };
    els.menu.addEventListener('toggle', syncMenuLabel);
    syncMenuLabel();
    document.addEventListener('click', function (ev) {
      if (els.menu.open && !els.menu.contains(ev.target)) els.menu.open = false;
    });
    els.menu.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && els.menu.open) {
        els.menu.open = false;
        if (menuSummary) menuSummary.focus();
      }
    });
    var menuLinks = els.menu.querySelectorAll('a');
    for (var m = 0; m < menuLinks.length; m++) {
      menuLinks[m].addEventListener('click', function () { els.menu.open = false; });
    }
  }

  var listMedia = window.matchMedia ? window.matchMedia('(max-width: 1023px)') : null;
  function syncListOrientation() {
    if (!listMedia || !els.list) return;
    els.list.setAttribute('aria-orientation', listMedia.matches ? 'horizontal' : 'vertical');
  }
  if (listMedia) {
    if (typeof listMedia.addEventListener === 'function') listMedia.addEventListener('change', syncListOrientation);
    else if (typeof listMedia.addListener === 'function') listMedia.addListener(syncListOrientation);
  }
  syncListOrientation();

  if (typeof ResizeObserver === 'function') {
    var lastW = 0;
    var lastH = 0;
    var ro = new ResizeObserver(function () {
      var w = els.structure.clientWidth;
      var h = els.structure.clientHeight;
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;
      fitCanvas();
    });
    ro.observe(els.structure);
  } else {
    window.addEventListener('resize', fitCanvas);
  }

  if (typeof IntersectionObserver === 'function') {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (!entries[i].isIntersecting && state.playing) pause();
      }
    }, { threshold: 0 });
    io.observe(els.demo);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && state.playing) pause();
  });

  if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
    document.fonts.ready.then(function () { fitCanvas(); });
  }

  initScrollReveal();
  initFeatureTilt();
  selectDemo('arvore-busca');
})();
