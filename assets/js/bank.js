/* بنك مهارات التواصل التفاعلي — مكوّن مستقل، مش بيلمس مكوّن الأسئلة القديم */
(function () {
  'use strict';
  var DATA = window.TAWASOL_BANK;
  var root = document.querySelector('[data-tawasol-bank]');
  if (!DATA || !root) return;

  var TYPES = [
    { k: 'tf',    label: 'صح وغلط', hint: 'اقرأ الجملة واختار' },
    { k: 'mcq',   label: 'اختياري', hint: 'اختار إجابة واحدة' },
    { k: 'essay', label: 'مقالي',   hint: 'فكّر الأول وبعدين شوف الإجابة' }
  ];
  var KEY = 'tawasolBank.v1';
  var store = load();
  var st = { lec: 0, type: 'tf', idx: 0 };

  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }
  function lecStore(li) {
    if (!store[li]) store[li] = {};
    return store[li];
  }
  function setStore(li, k) {
    var s = lecStore(li);
    if (!s[k]) s[k] = { ans: {}, rev: {}, pos: 0 };
    if (!s[k].ans) s[k].ans = {};
    if (!s[k].rev) s[k].rev = {};
    if (typeof s[k].pos !== 'number') s[k].pos = 0;
    return s[k];
  }
  function items(li, k) { return DATA.lectures[li][k] || []; }
  function totalOf(L) { return (L.tf || []).length + (L.mcq || []).length + (L.essay || []).length; }
  function doneCount(li) {
    var L = DATA.lectures[li], s = lecStore(li), n = 0;
    (L.tf || []).forEach(function (_, i) { if (s.tf && s.tf.ans && s.tf.ans[i] != null) n++; });
    (L.mcq || []).forEach(function (_, i) { if (s.mcq && s.mcq.ans && s.mcq.ans[i] != null) n++; });
    (L.essay || []).forEach(function (_, i) { if (s.essay && s.essay.rev && s.essay.rev[i]) n++; });
    return n;
  }
  function isDone(li, k) {
    var arr = items(li, k), s = setStore(li, k), i;
    for (i = 0; i < arr.length; i++) {
      if (k === 'essay' ? !s.rev[i] : s.ans[i] == null) return false;
    }
    return arr.length > 0;
  }
  function firstEmpty(li, k) {
    var arr = items(li, k), s = setStore(li, k), i;
    for (i = 0; i < arr.length; i++) {
      if (k === 'essay' ? !s.rev[i] : s.ans[i] == null) return i;
    }
    return 0;
  }

  /* ---------- الهيكل ---------- */
  root.innerHTML =
    '<div class="tb-pills" role="tablist" aria-label="المحاضرات"></div>' +
    '<div class="tb-panel">' +
      '<div class="tb-lechead">' +
        '<div class="tb-lecname"><span class="tb-lecnum"></span><h3></h3><small class="tb-lecmeta"></small></div>' +
        '<div class="tb-lecprog"><div class="tb-lecbar"><span></span></div><small class="tb-lecptext"></small><button type="button" class="tb-btn ghost tb-resume" hidden>ابدأ من حيث وقفت</button></div>' +
      '</div>' +
      '<div class="tb-types" role="tablist" aria-label="نوع الأسئلة"></div>' +
      '<div class="tb-card" aria-live="polite"></div>' +
    '</div>';

  var elPills = root.querySelector('.tb-pills');
  var elNum = root.querySelector('.tb-lecnum');
  var elTitle = root.querySelector('.tb-lechead h3');
  var elMeta = root.querySelector('.tb-lecmeta');
  var elBar = root.querySelector('.tb-lecbar span');
  var elPText = root.querySelector('.tb-lecptext');
  var elResume = root.querySelector('.tb-resume');
  var elTypes = root.querySelector('.tb-types');
  var elCard = root.querySelector('.tb-card');

  function renderPills() {
    var html = '';
    DATA.lectures.forEach(function (L, i) {
      var tot = totalOf(L), done = doneCount(i);
      html += '<button type="button" class="tb-pill' + (i === st.lec ? ' is-on' : '') + '" role="tab" data-lec="' + i + '" aria-selected="' + (i === st.lec) + '">' +
        '<span class="tb-pill-n">محاضرة ' + L.num + '</span>' +
        '<span class="tb-pill-t">' + esc(L.title) + '</span>' +
        '<span class="tb-pill-p">' + ar(done) + ' / ' + ar(tot) + '</span>' +
      '</button>';
    });
    elPills.innerHTML = html;
  }

  function renderHead() {
    var L = DATA.lectures[st.lec], tot = totalOf(L), done = doneCount(st.lec);
    elNum.textContent = 'محاضرة ' + L.num;
    elTitle.textContent = L.title;
    elMeta.textContent = L.meta;
    elBar.style.width = (tot ? Math.round(done / tot * 100) : 0) + '%';
    elPText.textContent = done ? ('حليت ' + ar(done) + ' من ' + ar(tot) + ' سؤال') : ('لسه مبدئتش — ' + ar(tot) + ' سؤال في المحاضرة دي');
    elResume.hidden = done === 0;
  }

  function renderTypes() {
    var html = '';
    TYPES.forEach(function (T) {
      var n = items(st.lec, T.k).length;
      html += '<button type="button" class="tb-type-btn is-' + T.k + (st.type === T.k ? ' is-on' : '') + '" role="tab" data-type="' + T.k + '" aria-selected="' + (st.type === T.k) + '">' +
        '<span>' + T.label + '</span><b>' + ar(n) + '</b></button>';
    });
    elTypes.innerHTML = html;
  }

  /* ---------- الكارت ---------- */
  function renderCard() {
    var arr = items(st.lec, st.type), s = setStore(st.lec, st.type);
    if (!arr.length) {
      elCard.innerHTML = '<div class="tb-empty"><p>مفيش أسئلة من النوع ده في المحاضرة دي.</p><p class="tb-empty-sub">جرّب تبويب تاني فوق.</p></div>';
      return;
    }
    if (st.idx >= arr.length) { renderDone(arr, s); return; }
    if (st.idx < 0) st.idx = 0;
    s.pos = st.idx;
    save();
    var q = arr[st.idx];
    var T = TYPES.filter(function (t) { return t.k === st.type; })[0];
    var gradable = arr.length;
    var right = 0, answered = 0;
    if (st.type === 'essay') {
      answered = Object.keys(s.rev).length;
    } else {
      Object.keys(s.ans).forEach(function (k) { answered++; if (s.ans[k] === 1) right++; });
    }
    var counter = st.type === 'essay'
      ? ('كشفت ' + ar(answered) + ' من ' + ar(gradable))
      : ('صح ' + ar(right) + ' من ' + ar(answered));
    var pct = Math.round((st.idx / arr.length) * 100);

    var head = '<div class="tb-top">' +
      '<span class="tb-qnum">سؤال ' + ar(st.idx + 1) + ' من ' + ar(arr.length) + '</span>' +
      '<div class="tb-track"><span style="width:' + pct + '%"></span></div>' +
      '<span class="tb-score">' + counter + '</span>' +
    '</div><span class="tb-badge is-' + st.type + '">' + T.label + '</span>';

    var body;
    if (st.type === 'essay') {
      var revealed = !!s.rev[st.idx];
      body = '<h4 class="tb-q">' + esc(q.q) + '</h4>' +
        '<button type="button" class="tb-btn tb-reveal"' + (revealed ? ' hidden' : '') + '>شوف الإجابة</button>' +
        '<div class="tb-answer"' + (revealed ? '' : ' hidden') + '><span class="tb-answer-l">إجابة البنك</span><div class="tb-answer-t" dir="auto">' + esc(q.a) + '</div></div>';
    } else {
      var chosen = s.ans[st.idx];
      var opts = (st.type === 'tf' ? ['صح', 'خطأ'] : q.opts);
      var list = '';
      opts.forEach(function (o, i) {
        var cls = 'tb-opt';
        if (chosen != null) {
          if (i === q.a) cls += ' is-right';
          else if (i === chosen) cls += ' is-wrong';
          else cls += ' is-dim';
        }
        list += '<li><button type="button" class="' + cls + '" data-opt="' + i + '"' + (chosen != null ? ' disabled' : '') + '>' +
          '<span class="tb-opt-k">' + (st.type === 'tf' ? (i === 0 ? '✓' : '✗') : 'أبجد'[i]) + '</span><span class="tb-opt-t" dir="auto">' + esc(o) + '</span></button></li>';
      });
      var fb = '';
      if (chosen != null) {
        var ok = chosen === q.a;
        var correctTxt = st.type === 'tf' ? (q.a === 0 ? 'صح' : 'خطأ') : (q.opts[q.a] || '');
        fb = '<div class="tb-fb ' + (ok ? 'is-right' : 'is-wrong') + '">' +
          '<span class="tb-fb-head">' + (ok ? '✓ صح عليك' : '✗ غلط') + '</span>' +
          '<span class="tb-fb-line">الإجابة الصحيحة: <b dir="auto">' + esc(correctTxt) + '</b></span>' +
          (q.why ? '<span class="tb-fb-why" dir="auto">' + esc(q.why) + '</span>' : '') +
        '</div>';
      }
      body = '<h4 class="tb-q">' + esc(q.q) + '</h4>' +
        '<ul class="tb-opts">' + list + '</ul>' + fb;
    }

    var foot = '<div class="tb-foot">' +
      '<button type="button" class="tb-btn ghost tb-prev"' + (st.idx === 0 ? ' disabled' : '') + '>السابق</button>' +
      '<button type="button" class="tb-btn tb-next">' + (st.idx === arr.length - 1 ? 'خلصت المجموعة' : 'التالي') + '</button>' +
      '<button type="button" class="tb-btn ghost tb-reset">ابدأ من الأول</button>' +
    '</div>';

    elCard.innerHTML = head + body + foot;
    var qEl = elCard.querySelector('.tb-q');
    if (qEl) qEl.setAttribute('dir', 'auto');
  }

  function renderDone(arr, s) {
    var gradable = st.type === 'essay' ? 0 : arr.length;
    var right = 0, answered = 0;
    if (st.type === 'essay') {
      answered = Object.keys(s.rev).length;
    } else {
      Object.keys(s.ans).forEach(function (k) { answered++; if (s.ans[k] === 1) right++; });
    }
    var nextT = TYPES.filter(function (t) { return t.k !== st.type && items(st.lec, t.k).length; })[0];
    var html = '<div class="tb-done">' +
      '<span class="tb-done-label">خلصت ' + TYPES.filter(function (t) { return t.k === st.type; })[0].label + ' — محاضرة ' + DATA.lectures[st.lec].num + '</span>' +
      (st.type === 'essay'
        ? '<p class="tb-big">' + ar(answered) + ' <span>من ' + ar(arr.length) + '</span></p><p class="tb-done-msg">دي الأسئلة المقالية اللي كشفت إجاباتها.</p>'
        : '<p class="tb-big">' + ar(right) + ' <span>من ' + ar(gradable) + '</span></p><p class="tb-done-msg">' + (gradable ? Math.round(right / gradable * 100) + '٪ صح' : '') + '</p>') +
      '<div class="tb-done-actions">' +
        '<button type="button" class="tb-btn tb-reset">أعد من الأول</button>' +
        (nextT ? '<button type="button" class="tb-btn ghost tb-go-type" data-type="' + nextT.k + '">' + nextT.label + '</button>' : '') +
        (st.lec < DATA.lectures.length - 1 ? '<button type="button" class="tb-btn ghost tb-go-lec">المحاضرة اللي بعدها</button>' : '') +
      '</div></div>';
    elCard.innerHTML = html;
  }

  /* ---------- الأحداث ---------- */
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || !root.contains(t)) return;

    if (t.classList.contains('tb-pill')) {
      st.lec = +t.getAttribute('data-lec');
      if (!items(st.lec, st.type).length) {
        var alt = TYPES.filter(function (x) { return items(st.lec, x.k).length; })[0];
        if (alt) st.type = alt.k;
      }
      st.idx = setStore(st.lec, st.type).pos || 0;
      if (st.idx >= items(st.lec, st.type).length) st.idx = firstEmpty(st.lec, st.type);
      renderAll();
      return;
    }
    if (t.classList.contains('tb-resume')) {
      var pick = TYPES.filter(function (x) { return items(st.lec, x.k).length && !isDone(st.lec, x.k); })[0];
      if (pick) { st.type = pick.k; st.idx = firstEmpty(st.lec, pick.k); }
      renderAll();
      return;
    }
    if (t.classList.contains('tb-type-btn')) {
      st.type = t.getAttribute('data-type');
      st.idx = setStore(st.lec, st.type).pos || 0;
      if (st.idx >= items(st.lec, st.type).length) st.idx = firstEmpty(st.lec, st.type);
      renderTypes(); renderCard();
      return;
    }
    if (t.classList.contains('tb-opt')) {
      var i = +t.getAttribute('data-opt');
      var s = setStore(st.lec, st.type);
      if (s.ans[st.idx] != null) return;
      var q = items(st.lec, st.type)[st.idx];
      s.ans[st.idx] = (i === q.a) ? 1 : 0;
      save();
      renderCard();
      return;
    }
    if (t.classList.contains('tb-reveal')) {
      var se = setStore(st.lec, st.type);
      se.rev[st.idx] = true;
      save();
      renderCard();
      return;
    }
    if (t.classList.contains('tb-next')) {
      st.idx = Math.min(st.idx + 1, items(st.lec, st.type).length);
      renderCard(); renderHead(); renderPills();
      return;
    }
    if (t.classList.contains('tb-prev')) {
      st.idx = Math.max(0, st.idx - 1);
      renderCard();
      return;
    }
    if (t.classList.contains('tb-reset')) {
      var s2 = lecStore(st.lec);
      delete s2[st.type];
      st.idx = 0;
      save();
      renderAll();
      return;
    }
    if (t.classList.contains('tb-go-type')) {
      st.type = t.getAttribute('data-type');
      st.idx = 0;
      renderTypes(); renderCard();
      return;
    }
    if (t.classList.contains('tb-go-lec')) {
      st.lec = Math.min(st.lec + 1, DATA.lectures.length - 1);
      st.idx = 0;
      if (!items(st.lec, st.type).length) {
        var a2 = TYPES.filter(function (x) { return items(st.lec, x.k).length; })[0];
        if (a2) st.type = a2.k;
      }
      renderAll();
      return;
    }
  });

  function renderAll() {
    renderPills(); renderHead(); renderTypes(); renderCard();
  }

  (function boot() {
    var last = store._last;
    if (last && typeof last.lec === 'number' && DATA.lectures[last.lec]) {
      st.lec = last.lec;
      if (items(st.lec, last.type || '').length) st.type = last.type;
      var s = setStore(st.lec, st.type);
      st.idx = (typeof last.idx === 'number') ? Math.min(last.idx, items(st.lec, st.type).length) : (s.pos || 0);
      if (!items(st.lec, st.type).length) {
        var alt = TYPES.filter(function (x) { return items(st.lec, x.k).length; })[0];
        if (alt) { st.type = alt.k; st.idx = 0; }
      }
    } else if (!items(st.lec, st.type).length) {
      var a0 = TYPES.filter(function (x) { return items(st.lec, x.k).length; })[0];
      if (a0) st.type = a0.k;
    }
    renderAll();
  })();

  root.addEventListener('click', function () { store._last = { lec: st.lec, type: st.type, idx: st.idx }; save(); });
})();
