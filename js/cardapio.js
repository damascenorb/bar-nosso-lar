// Monta o cardápio a partir do config.js, abas de categoria, gaveta de opções e barra do carrinho.
(function () {
  var nav = document.querySelector('[data-catnav]');
  var root = document.querySelector('[data-menu]');
  var sheet = document.querySelector('[data-sheet]');

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function precoCerveja(it) { return TAMANHOS[0].preco + (it.premium ? EXTRA_PREMIUM : 0); }

  // seções e abas
  CARDAPIO.forEach(function (cat) {
    var a = el('a', null, cat.nome); a.href = '#' + cat.id; nav.appendChild(a);

    var sec = el('section', 'msec'); sec.id = cat.id; sec.setAttribute('aria-labelledby', cat.id + '-h');
    var head = el('div', 'msec__head');
    var img = el('img'); img.src = cat.foto; img.alt = ''; img.loading = 'lazy'; img.width = 120; img.height = 120;
    var txt = el('div'); var h = el('h2', null, cat.nome); h.id = cat.id + '-h';
    txt.append(h, el('p', 'muted', cat.desc));
    head.append(img, txt);
    var ul = el('ul', 'items');
    cat.itens.forEach(function (it) {
      var li = el('li', 'item');
      li.append(el('span', 'item__name', it.nome));
      if (it.desc) li.append(el('span', 'item__desc', it.desc));
      var price = it.tipo === 'cerveja' ? 'a partir de ' + brl(precoCerveja(it)) : it.preco == null ? 'Preço no WhatsApp' : brl(it.preco);
      li.append(el('span', 'item__price', price));
      var act = el('div', 'item__act'); act.dataset.item = it.nome;
      li.append(act);
      ul.append(li);
      act._it = it;
      renderAct(act);
    });
    sec.append(head, ul);
    root.append(sec);
  });

  // botão de cada item: "Escolher" (abre gaveta), "Adicionar" ou o contador quando já está no carrinho
  function renderAct(act) {
    var it = act._it;
    act.innerHTML = '';
    if (it.tipo === 'whatsapp') {
      var w = el('a', 'add', 'Pedir no WhatsApp'); w.href = waLink('Quero o ' + it.nome + ' (prato da semana).');
      w.target = '_blank'; w.rel = 'noopener'; w.setAttribute('aria-label', 'Pedir ' + it.nome + ' no WhatsApp');
      act.append(w); return;
    }
    if (it.tipo) {
      var b = el('button', 'add add--choose', 'Escolher'); b.type = 'button';
      b.setAttribute('aria-label', 'Escolher opções de ' + it.nome);
      b.addEventListener('click', function () { openSheet(it); });
      act.append(b);
      return;
    }
    var key = it.nome + '|';
    var q = Cart.qtdOf(key);
    if (!q) {
      var add = el('button', 'add', '+ Adicionar'); add.type = 'button';
      add.setAttribute('aria-label', 'Adicionar ' + it.nome);
      add.addEventListener('click', function () { Cart.add(it.nome, '', it.preco, 1); toast(it.nome + ' adicionado'); });
      act.append(add);
    } else {
      var st = el('span', 'stepper');
      var m = el('button', null, '−'); m.type = 'button'; m.setAttribute('aria-label', 'Tirar um ' + it.nome);
      var o = el('output', null, q); o.setAttribute('aria-live', 'polite');
      var p = el('button', null, '+'); p.type = 'button'; p.setAttribute('aria-label', 'Mais um ' + it.nome);
      m.addEventListener('click', function () { Cart.set(key, q - 1); });
      p.addEventListener('click', function () { Cart.set(key, q + 1); });
      st.append(m, o, p); act.append(st);
    }
  }
  Cart.on(function () { document.querySelectorAll('.item__act').forEach(renderAct); cartbar(); });

  // gaveta de opções
  var qty = 1, current = null;
  function choice(type, name, value, label, price, checked) {
    var lab = el('label', 'choice');
    var inp = el('input'); inp.type = type; inp.name = name; inp.value = value; inp.checked = !!checked;
    var t = el('span', 'choice__txt'); var mk = el('span', 'choice__mark'); mk.setAttribute('aria-hidden', 'true');
    t.append(mk, el('span', null, label));
    lab.append(inp, t);
    if (price) lab.append(el('span', 'choice__price', price));
    return lab;
  }
  function group(legend, note, cls, nodes) {
    var fs = el('fieldset', 'opts'); var lg = el('legend', null, legend);
    if (note) lg.append(el('small', null, note));
    var box = el('div', 'choices' + (cls ? ' ' + cls : ''));
    nodes.forEach(function (n) { box.append(n); });
    fs.append(lg, box); return fs;
  }
  function openSheet(it) {
    current = it; qty = 1;
    var body = sheet.querySelector('.sheet__body');
    body.innerHTML = '';
    sheet.querySelector('[data-sheet-title]').textContent = it.nome;
    if (it.tipo === 'cerveja') {
      sheet.querySelector('[data-sheet-sub]').textContent = it.premium ? 'Cerveja premium' : 'Escolha o tamanho';
      body.append(group('Tamanho', null, null, TAMANHOS.map(function (t, i) {
        return choice('radio', 'tam', i, t.nome, brl(t.preco + (it.premium ? EXTRA_PREMIUM : 0)), i === 0);
      })));
    } else {
      sheet.querySelector('[data-sheet-sub]').textContent = it.desc + ' · ' + brl(it.preco);
      body.append(group('Frutas', 'escolha até ' + MAX_FRUTAS, 'choices--2', FRUTAS.map(function (f, i) { return choice('checkbox', 'fruta', f, f, null, i === 0); })));
      body.append(group('Açúcar', null, 'choices--2', ACUCAR.map(function (a, i) { return choice('radio', 'acucar', a, a, null, i === 0); })));
    }
    update();
    sheet.showModal();
  }
  function pick() {
    var f = sheet.querySelector('form');
    if (current.tipo === 'cerveja') {
      var t = TAMANHOS[+f.tam.value];
      return { det: t.nome, preco: t.preco + (current.premium ? EXTRA_PREMIUM : 0), ok: true };
    }
    var frutas = Array.prototype.map.call(f.querySelectorAll('[name="fruta"]:checked'), function (i) { return i.value; });
    return { det: frutas.join(' e ') + ' · ' + f.acucar.value, preco: current.preco, ok: frutas.length > 0 };
  }
  function update() {
    var boxes = sheet.querySelectorAll('[name="fruta"]');
    var on = sheet.querySelectorAll('[name="fruta"]:checked').length;
    boxes.forEach(function (b) { b.disabled = !b.checked && on >= MAX_FRUTAS; });
    var p = pick();
    sheet.querySelector('[data-qty]').textContent = qty;
    var go = sheet.querySelector('[data-sheet-add]');
    go.disabled = !p.ok;
    go.textContent = p.ok ? 'Adicionar · ' + brl(p.preco * qty) : 'Escolha uma fruta';
  }
  sheet.addEventListener('change', update);
  sheet.querySelector('[data-step="-1"]').addEventListener('click', function () { qty = Math.max(1, qty - 1); update(); });
  sheet.querySelector('[data-step="1"]').addEventListener('click', function () { qty = Math.min(30, qty + 1); update(); });
  sheet.querySelector('[data-sheet-close]').addEventListener('click', function () { sheet.close(); });
  sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.close(); });
  sheet.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var p = pick(); if (!p.ok) return;
    Cart.add(current.nome, p.det, p.preco, qty);
    sheet.close();
    toast(qty + 'x ' + current.nome + ' adicionado');
  });

  // barra do carrinho
  var bar = document.querySelector('[data-cartbar]');
  function cartbar() {
    var n = Cart.count();
    bar.classList.toggle('show', n > 0);
    document.body.classList.toggle('has-cartbar', n > 0);
    bar.querySelector('[data-bar-n]').textContent = n;
    bar.querySelector('[data-bar-total]').textContent = brl(Cart.total());
  }
  cartbar();

  // Biblioteca Sharp: Abas com indicador (pílula desliza até a categoria visível)
  var links = nav.querySelectorAll('a');
  var ind = el('span', 'tb-ind'); ind.setAttribute('aria-hidden', 'true');
  nav.prepend(ind);
  nav.closest('.catnav').classList.add('has-ind');
  function mark(a) {
    links.forEach(function (x) { x.classList.toggle('on', x === a); });
    ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px';
    nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { if (a.hash === '#' + e.target.id) mark(a); });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  root.querySelectorAll('.msec').forEach(function (s) { io.observe(s); });
  requestAnimationFrame(function () { mark(links[0]); });
  window.addEventListener('resize', function () { mark(nav.querySelector('a.on') || links[0]); });

  // Biblioteca Sharp: Lista subindo (cada item sobe uma vez ao aparecer)
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('fu-on');
    var fu = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); fu.unobserve(e.target); } });
    }, { threshold: 0.15 });
    root.querySelectorAll('.item').forEach(function (it, i) { it.style.transitionDelay = (i % 2) * 60 + 'ms'; fu.observe(it); });
  }
})();
