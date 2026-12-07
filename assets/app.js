(function () {
  'use strict';

  // ---- Настройки (меняются здесь) ----
  var WHATSAPP = '79380012625';          // номер, куда уходит заказ (без + и пробелов)
  var PLACES = { '1': 'Заведение 1', '2': 'Заведение 2' };

  // Цены и описания ориентировочные, уточняются с владельцем.
  var MENU = {
    food: [
      { id: 'jg', name: 'Жижиг-галнаш', price: 650, img: 'img/jgalnash.jpg',
        desc: 'Отварное мясо с клёцками из пшеничной муки и соусом на бульоне.' },
      { id: 'ht', name: 'Хингалш с тыквой', price: 320, img: 'img/hingalsh-tykva.jpg',
        desc: 'Тонкие лепёшки с начинкой из тыквы, румяные, со сковороды.' },
      { id: 'hz', name: 'Хингалш с зеленью', price: 300, img: 'img/hingalsh-zelen.jpg',
        desc: 'Тонкие лепёшки со свежей зеленью, подаются горячими.' },
      { id: 'sh', name: 'Шашлык', price: 700, img: 'img/shashlyk.jpg',
        desc: 'Сочное мясо с мангала, с овощами и зеленью.' }
    ],
    drink: [
      { id: 'tm', name: 'Чай с мятой', price: 120, img: 'img/tea-mint.jpg', drink: true,
        desc: 'Свежезаваренный чай со свежей мятой.' },
      { id: 'lp', name: 'Липтон зелёный чай, 1 л', price: 150, img: 'img/lipton.jpg', drink: true,
        desc: 'Холодный зелёный чай.' },
      { id: 'cc', name: 'Кока-кола, 1 л', price: 160, img: 'img/cola.jpg', drink: true,
        desc: 'Классическая, охлаждённая.' },
      { id: 'kv', name: 'Квас Очаковский', price: 200, img: 'img/kvas.jpg', drink: true,
        desc: 'Хлебный квас двойного брожения.' }
    ]
  };

  var qty = {};                         // id -> количество
  var byId = {};
  Object.keys(MENU).forEach(function (k) { MENU[k].forEach(function (d) { byId[d.id] = d; }); });

  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return n.toLocaleString('ru-RU') + ' ₽'; };
  var tab = 'food', place = '1', table = '1';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---- Меню ----
  function render() {
    var html = MENU[tab].map(function (d, i) {
      var n = qty[d.id] || 0;
      var ctl = n
        ? '<div class="step"><button type="button" data-a="dec" data-id="' + d.id + '" aria-label="Убрать ' + esc(d.name) + '">−</button><b>' + n + '</b><button type="button" data-a="inc" data-id="' + d.id + '" aria-label="Добавить ' + esc(d.name) + '">+</button></div>'
        : '<button type="button" class="add" data-a="inc" data-id="' + d.id + '">В заказ</button>';
      return '<article class="card' + (n ? ' sel' : '') + '" style="--i:' + i + '" data-card="' + d.id + '">' +
        '<div class="pic' + (d.drink ? ' drink' : '') + '"><img src="' + d.img + '" alt="' + esc(d.name) + '" loading="lazy"></div>' +
        '<div class="cb"><h3>' + esc(d.name) + '</h3><p>' + esc(d.desc) + '</p>' +
        '<div class="row"><span class="price">' + fmt(d.price) + '</span>' + ctl + '</div></div></article>';
    }).join('');
    $('panel').innerHTML = html;
  }

  // Меняем только карточку, чтобы не перезапускать анимацию у всех
  function floater(btn, txt) {
    var r = btn.getBoundingClientRect(), f = document.createElement('span');
    f.className = 'fl'; f.textContent = txt;
    f.style.left = (r.left + r.width / 2 - 12) + 'px'; f.style.top = (r.top - 4) + 'px';
    document.body.appendChild(f);
    setTimeout(function () { f.remove(); }, 750);
  }

  function patchCard(id, was) {
    var d = byId[id], n = qty[id] || 0;
    var card = document.querySelector('[data-card="' + id + '"]');
    if (!card) return;
    card.classList.toggle('sel', n > 0);
    card.style.animation = 'none';
    var row = card.querySelector('.row');
    var ctl = n
      ? '<div class="step"><button type="button" data-a="dec" data-id="' + id + '" aria-label="Убрать ' + esc(d.name) + '">−</button><b class="bump">' + n + '</b><button type="button" data-a="inc" data-id="' + id + '" aria-label="Добавить ' + esc(d.name) + '">+</button></div>'
      : '<button type="button" class="add" data-a="inc" data-id="' + id + '">В заказ</button>';
    row.innerHTML = '<span class="price">' + fmt(d.price) + '</span>' + ctl;
    if (n === 1 && !was) row.querySelector('.step').classList.add('pop');
    if (n > was) { card.style.animation = 'none'; void card.offsetWidth; card.style.animation = 'flash .5s'; }
  }

  $('panel').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-a]');
    if (!b) return;
    var id = b.dataset.id;
    var was = qty[id] || 0;
    qty[id] = Math.max(0, was + (b.dataset.a === 'inc' ? 1 : -1));
    if (!qty[id]) delete qty[id];
    floater(b, b.dataset.a === 'inc' ? '+1' : '−1');
    patchCard(id, was);
    update();
    var again = document.querySelector('[data-card="' + id + '"] .step button[data-a="' + b.dataset.a + '"]');
    if (again && document.activeElement === document.body) again.focus();
  });

  var pill = document.createElement('span');
  pill.className = 'pill';
  document.querySelector('.tabs').insertBefore(pill, document.querySelector('.tab'));
  function movePill() {
    var t = document.querySelector('.tab.on');
    if (!t) return;
    pill.style.width = t.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + t.offsetLeft + 'px)';
  }
  window.addEventListener('resize', movePill);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);

  document.querySelectorAll('.tab').forEach(function (t) {
    t.addEventListener('click', function () {
      if (tab === t.dataset.tab) return;
      tab = t.dataset.tab;
      document.querySelectorAll('.tab').forEach(function (x) {
        var on = x === t; x.classList.toggle('on', on); x.setAttribute('aria-selected', on);
      });
      movePill();
      var g = $('panel');
      g.classList.add('swap');
      setTimeout(function () { render(); g.classList.remove('swap'); }, 150);
    });
  });

  // ---- Форма ----
  (function buildTables() {
    var h = '';
    for (var i = 1; i <= 6; i++) h += '<button type="button" role="radio" data-v="' + i + '" aria-checked="' + (i === 1) + '"' + (i === 1 ? ' class="on"' : '') + '>' + i + '</button>';
    $('table').innerHTML = h;
  })();

  function radio(groupId, cb) {
    $(groupId).addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]');
      if (!b) return;
      $(groupId).querySelectorAll('button').forEach(function (x) {
        var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on);
      });
      cb(b.dataset.v);
    });
  }
  radio('place', function (v) { place = v; update(); });
  radio('table', function (v) { table = v; update(); });

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function setIn(min) {
    var d = new Date(Date.now() + min * 60000);
    var m = Math.ceil(d.getMinutes() / 5) * 5;
    d.setMinutes(m, 0, 0);
    $('time').value = pad(d.getHours()) + ':' + pad(d.getMinutes());
    update();
  }
  $('quick').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-m]');
    if (b) setIn(+b.dataset.m);
  });
  setIn(60);

  ['time', 'name', 'note'].forEach(function (id) { $(id).addEventListener('input', update); });

  // ---- Сообщение и итог ----
  function message() {
    var items = Object.keys(qty).map(function (id) { return byId[id]; });
    var total = items.reduce(function (s, d) { return s + d.price * qty[d.id]; }, 0);
    var name = $('name').value.trim(), note = $('note').value.trim(), time = $('time').value;
    var L = ['Здравствуйте! Хочу сделать заказ.', ''];
    L.push('Заведение: ' + PLACES[place]);
    L.push('Столик: ' + table);
    if (time) L.push('Время: ' + time);
    if (name) L.push('Имя: ' + name);
    L.push('', 'Заказ:');
    items.forEach(function (d) { L.push('• ' + d.name + ' × ' + qty[d.id] + ' — ' + fmt(d.price * qty[d.id])); });
    L.push('', 'Итого: ' + fmt(total));
    if (note) L.push('', 'Комментарий: ' + note);
    return { text: L.join('\n'), items: items, total: total };
  }

  function countTo(el, to) {
    var from = el._v == null ? to : el._v; el._v = to;
    cancelAnimationFrame(el._r);
    if (from === to) { el.textContent = fmt(to); return; }
    var t0 = performance.now(), dur = 380;
    (function step(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(from + (to - from) * e));
      if (k < 1) el._r = requestAnimationFrame(step);
    })(t0);
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }

  var wasOk = false;
  function update() {
    var m = message(), count = m.items.reduce(function (s, d) { return s + qty[d.id]; }, 0);
    $('lines').innerHTML = m.items.map(function (d) {
      return '<li><span>' + esc(d.name) + ' × ' + qty[d.id] + '</span><span>' + fmt(d.price * qty[d.id]) + '</span></li>';
    }).join('');
    $('empty').style.display = count ? 'none' : '';
    countTo($('total'), m.total);
    $('msg').textContent = m.text;
    var ok = count > 0, send = $('send');
    send.classList.toggle('off', !ok);
    send.setAttribute('aria-disabled', !ok);
    $('hint').classList.toggle('ok', ok);
    if (ok) send.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(m.text);
    else send.removeAttribute('href');
    $('bar').hidden = !ok;
    $('barCount').textContent = count + ' поз.';
    countTo($('barTotal'), m.total);
    if (ok && !wasOk) { send.classList.remove('ready'); void send.offsetWidth; send.classList.add('ready'); }
    wasOk = ok;
  }

  $('barGo').addEventListener('click', function () {
    $('order').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Плашка внизу прячется, когда на экране форма заказа
  var inForm = false;
  function bar() { $('bar').hidden = inForm || !Object.keys(qty).length; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { inForm = en[0].isIntersecting; bar(); }, { threshold: 0.15 }).observe($('order'));
  }
  var _u = update;
  update = function () { _u(); bar(); };

  render();
  update();
  movePill();
})();
