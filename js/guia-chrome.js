(function () {
  'use strict';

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

  var menu = document.querySelector('.site-menu');
  if (menu) {
    var summary = menu.querySelector('summary');
    var syncMenuLabel = function () {
      if (summary) summary.setAttribute('aria-label', menu.open ? 'Fechar menu' : 'Abrir menu');
    };
    menu.addEventListener('toggle', syncMenuLabel);
    syncMenuLabel();
    document.addEventListener('click', function (ev) {
      if (menu.open && !menu.contains(ev.target)) menu.open = false;
    });
    menu.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && menu.open) {
        menu.open = false;
        if (summary) summary.focus();
      }
    });
    var menuLinks = menu.querySelectorAll('a');
    for (var m = 0; m < menuLinks.length; m++) {
      menuLinks[m].addEventListener('click', function () { menu.open = false; });
    }
  }

  var figuras = Array.prototype.slice.call(document.querySelectorAll('[data-guia-figura]'));
  figuras.forEach(function (figura) {
    var itens = Array.prototype.slice.call(figura.querySelectorAll('[data-figura-item]'));
    var partes = Array.prototype.slice.call(figura.querySelectorAll('[data-figura-part]'));
    var status = figura.querySelector('[data-figura-status]');
    if (!itens.length || !status) return;
    var inicial = status.textContent;
    var ativo = null;

    var syncFigura = function () {
      itens.forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-figura-item') === ativo ? 'true' : 'false');
      });
      partes.forEach(function (parte) {
        parte.classList.toggle('is-destaque', parte.getAttribute('data-figura-part') === ativo);
      });
      if (ativo) {
        var botao = figura.querySelector('[data-figura-item="' + ativo + '"]');
        var descId = botao && botao.getAttribute('aria-describedby');
        var desc = descId ? document.getElementById(descId) : null;
        status.textContent = desc ? desc.textContent : inicial;
      } else {
        status.textContent = inicial;
      }
    };

    itens.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var chave = btn.getAttribute('data-figura-item');
        ativo = ativo === chave ? null : chave;
        syncFigura();
      });
    });
  });

  var links = Array.prototype.slice.call(document.querySelectorAll('.guia-toc a[href^="#"]'));
  var sections = links.map(function (a) {
    return document.getElementById(a.getAttribute('href').slice(1));
  }).filter(Boolean);
  if (links.length && sections.length) {
    var syncToc = function () {
      var current = sections[0];
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top <= 96) current = sections[i];
      }
      links.forEach(function (a) {
        var active = a.getAttribute('href') === '#' + current.id;
        a.classList.toggle('is-active', active);
        if (active) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    };
    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        syncToc();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    syncToc();
  }
})();
