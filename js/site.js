// Carrinho compartilhado entre as páginas (localStorage), selo do carrinho, aviso e horários.
var brl = function (n) { return 'R$ ' + n.toFixed(2).replace('.', ','); };

var Cart = (function () {
  var KEY = 'nossolar-carrinho-v2';
  var items = [];
  try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { items = []; }
  var subs = [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} subs.forEach(function (f) { f(); }); }
  return {
    items: function () { return items; },
    count: function () { return items.reduce(function (a, it) { return a + it.qtd; }, 0); },
    total: function () { return items.reduce(function (a, it) { return a + it.qtd * it.preco; }, 0); },
    qtdOf: function (key) { var it = items.find(function (i) { return i.key === key; }); return it ? it.qtd : 0; },
    add: function (nome, det, preco, qtd) {
      var key = nome + '|' + det;
      var it = items.find(function (i) { return i.key === key; });
      if (it) it.qtd += qtd; else items.push({ key: key, nome: nome, det: det, preco: preco, qtd: qtd });
      save();
    },
    set: function (key, qtd) {
      var i = items.findIndex(function (x) { return x.key === key; });
      if (i < 0) return;
      if (qtd < 1) items.splice(i, 1); else items[i].qtd = qtd;
      save();
    },
    clear: function () { items = []; save(); },
    on: function (f) { subs.push(f); }
  };
})();

// Biblioteca Sharp: Selo de notificação (salta quando muda)
function pop(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }

function toast(msg) {
  var t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(function () { t.classList.remove('show'); }, 2200);
}

function waLink(text) {
  return 'https://wa.me/' + BAR.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');
}

(function () {
  function badges() {
    var n = Cart.count();
    document.querySelectorAll('[data-count]').forEach(function (b) {
      b.hidden = !n;
      if (b.textContent !== String(n)) { b.textContent = n; if (n) pop(b); }
    });
  }
  Cart.on(badges);
  badges();

  // horários e contatos vindos do config.js
  var hoje = BAR.diaDaLinha[new Date().getDay()];
  document.querySelectorAll('[data-hours]').forEach(function (dl) {
    dl.innerHTML = '';
    BAR.horarios.forEach(function (h, i) {
      var dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = h.dias;
      dd.textContent = h.de ? h.de + ' às ' + h.ate : 'Fechado';
      if (i === hoje) { dt.className = dd.className = 'today'; dd.textContent += ' · hoje'; }
      dl.append(dt, dd);
    });
  });
  document.querySelectorAll('[data-endereco]').forEach(function (el) { el.textContent = BAR.endereco; });
  document.querySelectorAll('[data-mapa]').forEach(function (el) { el.href = BAR.mapa; });
  document.querySelectorAll('[data-email]').forEach(function (el) { el.textContent = BAR.email; el.href = 'mailto:' + BAR.email; });
  document.querySelectorAll('[data-wa]').forEach(function (el) {
    el.href = waLink('Olá! Vim pelo site do Bar Nosso Lar.');
    el.target = '_blank'; el.rel = 'noopener';
  });
  document.querySelectorAll('[data-insta]').forEach(function (el) {
    if (!BAR.instagram) { (el.closest('li') || el).hidden = true; return; }
    el.href = 'https://instagram.com/' + BAR.instagram; el.textContent = '@' + BAR.instagram;
  });
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Biblioteca Sharp: Cabeçalho que encolhe
  var top = document.querySelector('.top');
  var shrink = function () { top.classList.toggle('min', window.scrollY > 40); };
  window.addEventListener('scroll', shrink, { passive: true });
  shrink();
})();
