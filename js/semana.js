// Carrossel do prato da semana: a ordem começa pelo prato da semana do ano; deslize, setas ou bolinhas.
(function () {
  var root = document.querySelector('[data-semana]');
  if (!root || typeof PRATOS_SEMANA === 'undefined') return;
  var track = root.querySelector('[data-track]');
  var dots = root.querySelector('[data-dots]');
  var n = PRATOS_SEMANA.length;
  var dia = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 1)) / 86400000);
  var ini = Math.floor(dia / 7) % n;
  var ordem = PRATOS_SEMANA.map(function (_, i) { return PRATOS_SEMANA[(ini + i) % n]; });
  var desta = ordem[0];
  var out = root.querySelector('[data-desta]');
  if (out) out.textContent = desta.nome;
  var slides = [], pontos = [];

  ordem.forEach(function (prato, i) {
    var nome = prato.nome;
    var art = document.createElement('article');
    art.className = 'semana__slide';
    if (prato.foto) {
      var ph = document.createElement('img'); ph.className = 'semana__foto'; ph.src = prato.foto; ph.alt = nome; ph.loading = 'lazy'; ph.width = 640; ph.height = 400;
      art.appendChild(ph);
    } else {
      var vazio = document.createElement('div'); vazio.className = 'semana__foto semana__foto--vazia';
      vazio.setAttribute('aria-hidden', 'true'); vazio.textContent = 'Foto em breve';
      art.appendChild(vazio);
    }
    if (i === 0) {
      var tag = document.createElement('span'); tag.className = 'semana__tag'; tag.textContent = 'Prato da semana';
      art.appendChild(tag);
    }
    var num = document.createElement('span'); num.className = 'semana__n'; num.textContent = String(i + 1).padStart(2, '0');
    var h = document.createElement('h3'); h.textContent = nome;
    var a = document.createElement('a'); a.className = 'btn';
    a.textContent = 'Pedir no WhatsApp';
    a.href = waLink('Quero o ' + nome + ' (prato da semana).');
    a.target = '_blank'; a.rel = 'noopener';
    art.append(num, h, a);
    track.appendChild(art);
    slides.push(art);

    var d = document.createElement('button');
    d.type = 'button'; d.setAttribute('aria-label', 'Ir para ' + nome);
    d.addEventListener('click', function () { track.scrollTo({ left: art.offsetLeft - track.offsetLeft, behavior: 'smooth' }); });
    dots.appendChild(d); pontos.push(d);
  });

  function passo() { return slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth; }
  function ativo() {
    var i = Math.round(track.scrollLeft / passo());
    i = Math.max(0, Math.min(n - 1, i));
    pontos.forEach(function (p, k) { p.classList.toggle('on', k === i); p.setAttribute('aria-current', k === i ? 'true' : 'false'); });
  }
  track.addEventListener('scroll', ativo, { passive: true });
  root.querySelector('[data-prev]').addEventListener('click', function () { track.scrollBy({ left: -passo(), behavior: 'smooth' }); });
  root.querySelector('[data-next]').addEventListener('click', function () { track.scrollBy({ left: passo(), behavior: 'smooth' }); });
  // sem nada para rolar (desktop, 4 cards na tela), setas e bolinhas somem
  function ajusta() {
    var sobra = track.scrollWidth > track.clientWidth + 2;
    root.querySelector('.semana__nav').hidden = !sobra;
    dots.hidden = !sobra;
  }
  window.addEventListener('resize', ajusta);
  ajusta();
  ativo();
})();
