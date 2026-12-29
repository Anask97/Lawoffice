// Menu toggle + intake questionnaire that hands off to WhatsApp (nothing is stored on the site).
(function () {
  var btn = document.querySelector('.menu-btn'), nav = document.querySelector('nav.main');
  if (btn && nav) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', open);
  });

  var root = document.getElementById('intake');
  var cfgEl = document.getElementById('intake-data');
  if (!root || !cfgEl) return;
  var C = JSON.parse(cfgEl.textContent);
  var state = { area: root.dataset.area || null, answers: [] };

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function steps() { var a = C.areas[state.area]; return a ? a.questions : []; }
  function total() { return (root.dataset.area ? 0 : 1) + (state.area ? steps().length : 2) + 1; }
  function done() { return (root.dataset.area ? 0 : (state.area ? 1 : 0)) + state.answers.length; }

  function render() {
    root.innerHTML = '';
    var prog = el('div', { class: 'prog', 'aria-hidden': 'true' });
    for (var i = 0; i < total(); i++) prog.appendChild(el('i', i < done() + 1 ? { class: 'on' } : {}));
    root.appendChild(prog);

    if (!state.area) {
      root.appendChild(el('p', { class: 'q' }, C.t.pickArea));
      var o = el('div', { class: 'opts' });
      Object.keys(C.areas).forEach(function (k) {
        var b = el('button', { type: 'button' }, C.areas[k].label);
        b.onclick = function () { state.area = k; state.answers = []; render(); };
        o.appendChild(b);
      });
      root.appendChild(o);
      return;
    }
    var qs = steps();
    if (state.answers.length < qs.length) {
      var q = qs[state.answers.length];
      root.appendChild(el('p', { class: 'q' }, q.q));
      var opts = el('div', { class: 'opts' });
      q.o.forEach(function (label) {
        var b = el('button', { type: 'button' }, label);
        b.onclick = function () { state.answers.push(label); render(); };
        opts.appendChild(b);
      });
      root.appendChild(opts);
      backBtn();
      return;
    }
    // final step: name + town, then WhatsApp
    root.appendChild(el('p', { class: 'q' }, C.t.last));
    var name = el('input', { class: 'field', placeholder: C.t.name, autocomplete: 'name' });
    var town = el('input', { class: 'field', placeholder: C.t.town, autocomplete: 'address-level2' });
    var go = el('a', { class: 'btn primary', href: '#', target: '_blank', rel: 'noopener' }, C.t.send);
    function link() {
      var a = C.areas[state.area], lines = [C.t.hello, C.t.areaLbl + ': ' + a.label];
      a.questions.forEach(function (q, i) { lines.push('• ' + q.short + ': ' + state.answers[i]); });
      if (name.value.trim()) lines.push(C.t.nameLbl + ': ' + name.value.trim());
      if (town.value.trim()) lines.push(C.t.townLbl + ': ' + town.value.trim());
      go.href = 'https://wa.me/' + C.wa + '?text=' + encodeURIComponent(lines.join('\n'));
    }
    name.oninput = town.oninput = link; link();
    root.appendChild(name); root.appendChild(town); root.appendChild(go);
    root.appendChild(el('p', { class: 'fine' }, C.t.fine));
    backBtn();
  }
  function backBtn() {
    var b = el('button', { type: 'button', class: 'back' }, C.t.back);
    b.onclick = function () {
      if (state.answers.length) state.answers.pop();
      else if (!root.dataset.area) state.area = null;
      render();
    };
    if (state.answers.length || !root.dataset.area) root.appendChild(b);
  }
  render();
})();
