// Página do pedido: itens, entrega ou retirada, pagamento e envio pelo WhatsApp.
var fmt = function (n) { return 'R$ ' + n.toFixed(2).replace('.', ','); };

// Texto da mensagem (testado em pedido.test.js)
function buildMessage(items, info) {
  var total = 0;
  var l = ['*Novo pedido - Bar Nosso Lar 3 Irmãos*', ''];
  items.forEach(function (it) {
    var sub = it.preco * it.qtd;
    total += sub;
    l.push(it.qtd + 'x ' + it.nome + (it.det ? ' (' + it.det + ')' : '') + ' - ' + fmt(sub));
  });
  l.push('', '*Total dos itens: ' + fmt(total) + '*');
  if (info.modo === 'entrega') l.push('Taxa de entrega: a combinar');
  l.push('', '*Cliente:* ' + info.nome);
  if (info.tel) l.push('*Celular:* ' + info.tel);
  if (info.modo === 'entrega') {
    l.push('*Entrega:* ' + info.endereco + ' - ' + info.bairro);
    if (info.ref) l.push('*Referência:* ' + info.ref);
  } else {
    l.push('*Retirada no balcão*');
  }
  var pag = { pix: 'Pix', cartao: 'Cartão na entrega', dinheiro: 'Dinheiro' }[info.pag];
  l.push('*Pagamento:* ' + pag + (info.pag === 'dinheiro' && info.troco ? ' (troco para ' + info.troco + ')' : ''));
  if (info.obs) l.push('*Obs.:* ' + info.obs);
  return { text: l.join('\n'), total: total };
}
if (typeof module !== 'undefined') module.exports = { buildMessage: buildMessage };

if (typeof document !== 'undefined') (function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var form = $('[data-order]');
  var area = $('[data-checkout]');
  var empty = $('[data-empty]');

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function render() {
    var items = Cart.items();
    area.hidden = !items.length;
    empty.hidden = !!items.length;
    var ul = $('[data-lines]'); ul.innerHTML = '';
    items.forEach(function (it) {
      var li = el('li', 'line');
      li.append(el('span', 'line__name', it.nome), el('span', 'line__price', fmt(it.preco * it.qtd)));
      if (it.det) li.append(el('span', 'line__det', it.det));
      var ctl = el('div', 'line__ctl');
      var st = el('span', 'stepper stepper--light');
      var m = el('button', null, '−'); m.type = 'button'; m.setAttribute('aria-label', 'Tirar um ' + it.nome);
      var o = el('output', null, it.qtd);
      var p = el('button', null, '+'); p.type = 'button'; p.setAttribute('aria-label', 'Mais um ' + it.nome);
      m.addEventListener('click', function () { Cart.set(it.key, it.qtd - 1); });
      p.addEventListener('click', function () { Cart.set(it.key, it.qtd + 1); });
      st.append(m, o, p);
      var rm = el('button', 'line__rm', 'Remover'); rm.type = 'button';
      rm.addEventListener('click', function () { Cart.set(it.key, 0); });
      ctl.append(st, rm); li.append(ctl); ul.append(li);
    });
    var t = fmt(Cart.total());
    document.querySelectorAll('[data-total]').forEach(function (e) { e.textContent = t; });
  }
  Cart.on(render);
  render();

  // Biblioteca Sharp: Controle segmentado
  function segs() {
    document.querySelectorAll('[data-seg]').forEach(function (s) {
      var on = $('input:checked', s).parentNode, ind = $('.seg__ind', s);
      ind.style.width = on.offsetWidth + 'px'; ind.style.left = on.offsetLeft + 'px';
    });
  }
  window.addEventListener('resize', segs);
  form.addEventListener('change', function () {
    form.dataset.mode = form.modo.value;
    form.dataset.pay = form.pag.value;
    document.querySelectorAll('[data-fee]').forEach(function (e) { e.hidden = form.modo.value !== 'entrega'; });
    segs();
  });
  requestAnimationFrame(segs);

  // Biblioteca Sharp: Confete nas cores das bolas de sinuca
  function confetti(host) {
    var cores = ['#f2c230', '#2f5d34', '#c0392b', '#c47a1e', '#1f3f8f', '#2a1a10'];
    for (var i = 0; i < 28; i++) {
      var c = el('i', 'cf-p');
      c.style.background = cores[i % cores.length];
      c.style.setProperty('--x', (Math.random() * 320 - 160) + 'px');
      c.style.setProperty('--y', (Math.random() * -200 - 40) + 'px');
      host.append(c);
      c.addEventListener('animationend', function () { this.parentNode.removeChild(this); });
    }
  }

  function send(btn) {
    var status = $('[data-status]');
    status.className = 'status';
    var need = [form.nome];
    if (form.modo.value === 'entrega') need.push(form.endereco, form.bairro);
    var first = null;
    [form.nome, form.endereco, form.bairro].forEach(function (f) {
      var bad = need.indexOf(f) > -1 && !f.value.trim();
      f.setAttribute('aria-invalid', bad ? 'true' : 'false');
      document.getElementById(f.id + '-err').hidden = !bad;
      // Biblioteca Sharp: Campo obrigatório (treme)
      if (bad) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); if (!first) first = f; }
    });
    if (first) {
      first.focus({ preventScroll: true });
      first.scrollIntoView({ block: 'center', behavior: 'smooth' });
      status.textContent = 'Preencha os campos marcados em vermelho.';
      status.classList.add('err');
      return;
    }
    var info = {};
    ['nome', 'tel', 'modo', 'endereco', 'bairro', 'ref', 'pag', 'troco', 'obs'].forEach(function (k) { info[k] = (form[k].value || '').trim(); });
    var msg = buildMessage(Cart.items(), info);
    btn.classList.add('load');
    setTimeout(function () { btn.classList.remove('load'); }, 1500);
    confetti(btn.parentNode);
    status.textContent = 'Abrindo o WhatsApp. É só tocar em enviar lá.';
    window.open(waLink(msg.text), '_blank', 'noopener');
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); send(e.submitter || $('[data-send]')); });
  document.querySelectorAll('[data-send-mobile]').forEach(function (b) {
    b.addEventListener('click', function () { send(b); });
  });
})();
