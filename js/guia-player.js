(function () {
  'use strict';

  var DSV = window.DSV;
  if (!DSV) return;
  var BASE_INTERVAL = 760;
  var traceCache = Object.create(null);
  var miniPlayers = [];

  function exampleById(id) {
    for (var i = 0; i < DSV.EXAMPLES.length; i++) {
      if (DSV.EXAMPLES[i].id === id) return DSV.EXAMPLES[i];
    }
    return null;
  }

  var PREVIEW_FIXO = { 'meu-array': 67 };

  function previewIndex(data) {
    var steps = data.trace.steps;
    if (!steps.length) return 0;
    if (PREVIEW_FIXO[data.id] != null && PREVIEW_FIXO[data.id] < steps.length) return PREVIEW_FIXO[data.id];
    var sticky = null;
    var withContent = [];
    for (var i = 0; i < steps.length && withContent.length < 3; i++) {
      var res = DSV.chooseStructure(steps[i], { opsMap: data.opsMap, forced: null, sticky: sticky });
      sticky = res.sticky;
      if (res.selection && DSV.candidateHasContent(steps[i], res.selection)) withContent.push(i);
    }
    return withContent.length ? withContent[Math.min(2, withContent.length - 1)] : 0;
  }

  function getTrace(id) {
    if (traceCache[id]) return traceCache[id];
    var ex = exampleById(id);
    if (!ex) return null;
    var trace = DSV.interpret(ex.code);
    var opsMap = DSV.buildOpsMap(trace.steps);
    var visit = DSV.computeVisitOrder(trace.steps);
    var candidates = DSV.traceCandidates(trace.steps, opsMap);
    var data = {
      id: id,
      example: ex,
      trace: trace,
      opsMap: opsMap,
      visit: visit,
      candidates: candidates,
      lines: ex.code.split('\n'),
      preview: 0
    };
    data.preview = previewIndex(data);
    traceCache[id] = data;
    return data;
  }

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

  function renderInto(stage, data, index, sticky, playing) {
    var steps = data.trace.steps;
    var step = steps[index];
    var res = DSV.chooseStructure(step, { opsMap: data.opsMap, forced: null, sticky: sticky });
    var lineText = (data.lines[step.line - 1] || '').trim();
    DSV.renderStructure(stage, res.selection, step, {
      opsMap: data.opsMap,
      pointers: step.pointers || {},
      events: step.events || [],
      visit: data.visit,
      prevStep: index > 0 ? steps[index - 1] : null,
      nextStep: index < steps.length - 1 ? steps[index + 1] : null,
      lineText: lineText,
      steps: steps,
      stepIndex: index,
      expectedStructure: data.candidates.length ? data.candidates[0] : null,
      traceError: !!(data.trace && data.trace.error),
      animMs: playing ? 180 : 240
    });
    fitStage(stage);
    return res;
  }

  function createMini(root) {
    var id = root.getAttribute('data-guia-mini');
    var data = getTrace(id);
    if (!data) return null;
    var stage = root.querySelector('[data-mini-stage]');
    var stepEl = root.querySelector('[data-player-step]');
    var prevBtn = root.querySelector('[data-player-action="prev"]');
    var playBtn = root.querySelector('[data-player-action="play"]');
    var nextBtn = root.querySelector('[data-player-action="next"]');
    if (!stage || !stepEl) return null;
    var steps = data.trace.steps;
    var index = data.preview;
    var sticky = null;
    var playing = false;
    var timer = null;

    function clearTimer() {
      if (timer != null) {
        window.clearTimeout(timer);
        timer = null;
      }
    }

    function updateUi() {
      stepEl.textContent = steps.length ? (index + 1) + ' / ' + steps.length : '0 / 0';
      if (prevBtn) prevBtn.disabled = index <= 0;
      if (nextBtn) nextBtn.disabled = index >= steps.length - 1;
      if (playBtn) {
        playBtn.disabled = steps.length <= 1;
        playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
        playBtn.setAttribute('aria-label', playing ? 'Pausar' : 'Reproduzir');
        playBtn.title = playing ? 'Pausar' : 'Reproduzir';
      }
    }

    function render() {
      if (!steps.length) {
        updateUi();
        return;
      }
      index = Math.max(0, Math.min(steps.length - 1, index));
      var res = renderInto(stage, data, index, sticky, playing && timer != null);
      sticky = res.sticky;
      updateUi();
    }

    function pause() {
      if (timer != null) clearTimer();
      if (playing) {
        playing = false;
        updateUi();
      }
    }

    function schedule() {
      clearTimer();
      timer = window.setTimeout(tick, BASE_INTERVAL);
    }

    function tick() {
      timer = null;
      if (!playing) return;
      if (index >= steps.length - 1) {
        playing = false;
        updateUi();
        return;
      }
      index += 1;
      render();
      if (playing) {
        if (index >= steps.length - 1) {
          playing = false;
          updateUi();
        } else {
          schedule();
        }
      }
    }

    function play() {
      if (steps.length <= 1) return;
      if (index >= steps.length - 1) index = 0;
      playing = true;
      render();
      schedule();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        pause();
        index = Math.max(0, index - 1);
        render();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        pause();
        index = Math.min(steps.length - 1, index + 1);
        render();
      });
    }
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        if (playing) pause();
        else play();
      });
    }

    window.addEventListener('resize', function () { fitStage(stage); });
    render();
    root.setAttribute('data-player-ready', 'true');

    return { pause: pause, root: root };
  }

  var miniRoots = Array.prototype.slice.call(document.querySelectorAll('[data-guia-mini]'));
  if (typeof IntersectionObserver === 'function') {
    miniRoots.forEach(function (root) {
      var player = null;
      var observer = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            if (!player) {
              player = createMini(root);
              if (player) miniPlayers.push(player);
            }
          } else if (player) {
            player.pause();
          }
        }
      }, { threshold: 0 });
      observer.observe(root);
    });
  } else {
    miniRoots.forEach(function (root) {
      var player = createMini(root);
      if (player) miniPlayers.push(player);
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) return;
    miniPlayers.forEach(function (player) { player.pause(); });
  });

  Array.prototype.forEach.call(document.querySelectorAll('.guia-exemplo-card'), function (card) {
    var link = card.querySelector('.guia-exemplo-viz');
    if (!link) return;
    card.addEventListener('click', function (ev) {
      if (ev.defaultPrevented || ev.button !== 0) return;
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var alvo = ev.target;
      if (alvo && typeof alvo.closest === 'function' && alvo.closest('a, button, input, select, textarea, label, summary')) return;
      if (typeof window.getSelection === 'function') {
        var selecao = window.getSelection();
        if (selecao && String(selecao).trim()) return;
      }
      if (typeof link.click === 'function') link.click();
      else window.location.href = link.getAttribute('href');
    });
  });

  DSV.guiaPlayer = {
    getTrace: getTrace,
    previewIndex: previewIndex,
    fitStage: fitStage,
    renderInto: renderInto,
    pauseAll: function () {
      miniPlayers.forEach(function (player) { player.pause(); });
    }
  };
})();
