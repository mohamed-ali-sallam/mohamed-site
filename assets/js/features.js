/* محمد سلام — أدوات المذاكرة: تقدم، ملاحظات، مؤقت، بطاقات، غلطاتي، مصطلحات، خطة، وضع ليلي */
(function () {
  var ROOT = document.documentElement.getAttribute('data-root') || '';
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function store(key, val) {
    try {
      if (val === undefined) { var v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }
      if (val === null) { localStorage.removeItem(key); return null; }
      localStorage.setItem(key, JSON.stringify(val)); return val;
    } catch (e) { return null; }
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* ---------- الوضع الليلي وحجم الخط ---------- */
  var prefs = $('#prefs-sheet');
  function applyMode(m) {
    if (m === 'dark') document.documentElement.setAttribute('data-mode', 'dark');
    else document.documentElement.removeAttribute('data-mode');
    var b = $('[data-mode-toggle]');
    if (b) b.setAttribute('aria-pressed', m === 'dark' ? 'true' : 'false');
  }
  function applyFs(f) {
    if (!f || f === 'md') document.documentElement.removeAttribute('data-fs');
    else document.documentElement.setAttribute('data-fs', f);
    $$('[data-fs]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-fs') === (f || 'md') ? 'true' : 'false'); });
  }
  applyMode(store('ms.mode') || 'dark');
  applyFs(store('ms.fs') || 'md');
  var tg = $('[data-mode-toggle]');
  if (tg) tg.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-mode') === 'dark' ? 'light' : 'dark';
    store('ms.mode', next); applyMode(next);
  });
  $$('[data-fs]').forEach(function (b) {
    b.addEventListener('click', function () { var f = b.getAttribute('data-fs'); store('ms.fs', f); applyFs(f); });
  });
  function openPrefs() { if (!prefs) return; prefs.classList.add('is-open'); prefs.setAttribute('aria-hidden', 'false'); }
  function closePrefs() { if (!prefs) return; prefs.classList.remove('is-open'); prefs.setAttribute('aria-hidden', 'true'); }
  $$('[data-prefs-open]').forEach(function (b) { b.addEventListener('click', openPrefs); });
  $$('[data-prefs-close]').forEach(function (b) { b.addEventListener('click', closePrefs); });
  if (prefs) prefs.addEventListener('click', function (e) { if (e.target === prefs) closePrefs(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePrefs(); });

  /* ---------- التقدم والملاحظات ---------- */
  var progress = store('ms.progress') || {};
  var notes = store('ms.notes') || {};
  function totalDone() { return Object.keys(progress).filter(function (k) { return progress[k]; }).length; }

  function paintSlot(id, btn) {
    var on = !!progress[id];
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.classList.toggle('is-done', on);
    var card = btn.closest('[data-slot]');
    if (card) card.classList.toggle('is-done', on);
    var nb = $('[data-note="' + id + '"]');
    if (nb) nb.classList.toggle('has-note', !!notes[id]);
  }

  $$('[data-done]').forEach(function (btn) {
    var id = btn.getAttribute('data-done');
    paintSlot(id, btn);
    btn.addEventListener('click', function () {
      progress[id] = !progress[id];
      if (!progress[id]) delete progress[id];
      store('ms.progress', progress);
      paintSlot(id, btn);
      updateProgressUI();
    });
  });

  $$('[data-note]').forEach(function (btn) {
    var id = btn.getAttribute('data-note');
    var wrap = $('[data-note-wrap="' + id + '"]');
    var input = $('[data-note-input="' + id + '"]');
    if (input && notes[id]) input.value = notes[id];
    if (btn && notes[id]) btn.classList.add('has-note');
    btn.addEventListener('click', function () {
      if (!wrap) return;
      var open = wrap.hidden;
      wrap.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && input) input.focus();
    });
    if (input) {
      var t = null;
      input.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(function () {
          var v = input.value.trim();
          if (v) notes[id] = v; else delete notes[id];
          store('ms.notes', notes);
          if (btn) btn.classList.toggle('has-note', !!v);
        }, 350);
      });
    }
  });

  function updateProgressUI() {
    // صفحة المادة
    $$('[data-subj-progress]').forEach(function (box) {
      var slug = box.getAttribute('data-subj-progress');
      var all = $$('[data-slot]').filter(function (el) { return el.getAttribute('data-slot').split(':')[1] === slug; });
      var done = all.filter(function (el) { return progress[el.getAttribute('data-slot')]; }).length;
      var pct = all.length ? Math.round((done / all.length) * 100) : 0;
      var bar = $('.sp-bar span', box);
      if (bar) bar.style.width = pct + '%';
      var txt = $('.sp-text', box);
      if (txt) txt.textContent = done ? (ar(done) + ' من ' + ar(all.length) + ' خلصت — فاضل ' + ar(all.length - done)) : 'لسه مفيش حاجة متعلّمة';
    });
    // كروت المواد
    $$('[data-subj]').forEach(function (badge) {
      var slug = badge.getAttribute('data-subj');
      var ids = Object.keys(progress).filter(function (k) { return k.indexOf(':' + slug + ':') !== -1 && progress[k]; });
      if (!ids.length) { badge.hidden = true; return; }
      badge.hidden = false;
      badge.textContent = ar(ids.length) + ' خلصت';
    });
  }
  updateProgressUI();

  /* ---------- الاستمرارية والشارات ---------- */
  var streak = store('ms.streak') || { last: null, count: 0 };
  var t = today();
  if (streak.last !== t) {
    var y = new Date(); y.setDate(y.getDate() - 1);
    var ystr = y.getFullYear() + '-' + ('0' + (y.getMonth() + 1)).slice(-2) + '-' + ('0' + y.getDate()).slice(-2);
    streak.count = (streak.last === ystr) ? (streak.count || 0) + 1 : 1;
    streak.last = t;
    store('ms.streak', streak);
  }
  function badges() {
    var done = totalDone(), list = [];
    if (done >= 1) list.push('أول خطوة');
    if (done >= 10) list.push('١٠ أماكن');
    if (done >= 25) list.push('نص الطريق');
    if ((streak.count || 0) >= 3) list.push('٣ أيام ورا بعض');
    if ((streak.count || 0) >= 7) list.push('أسبوع كامل');
    return list;
  }
  $$('[data-streak]').forEach(function (box) {
    var bs = badges();
    box.innerHTML = '<div class="streak-row"><span class="streak-flame">🔥</span><strong>' +
      ar(streak.count || 0) + ' يوم متواصل</strong><span class="streak-sub">— على الموقع</span></div>' +
      '<div class="badges">' + (bs.length ? bs.map(function (b) { return '<span class="badge">' + b + '</span>'; }).join('') : '<span class="badge is-off">لسه مفيش شارات — علّم أول حاجة خلصتها</span>') + '</div>';
  });

  /* ---------- المؤقت ---------- */
  var timerBox = $('#timer');
  if (timerBox) {
    var W = 25 * 60, B = 5 * 60;
    var st = store('ms.timer') || { mode: 'work', left: W, running: false, round: 1, ts: null };
    if (st.running && st.ts) {
      var elapsed = Math.floor((Date.now() - st.ts) / 1000);
      st.left = Math.max(0, st.left - elapsed);
      if (st.left === 0) { st.running = false; st.left = st.mode === 'work' ? B : W; st.mode = st.mode === 'work' ? 'break' : 'work'; }
    }
    var tick = null;
    function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return ('0' + m).slice(-2) + ':' + ('0' + r).slice(-2); }
    function paintTimer() {
      $('[data-timer-time]', timerBox).textContent = fmt(st.left);
      $('[data-timer-mode]', timerBox).textContent = st.mode === 'work' ? 'وقت الشغل' : 'وقت البريك';
      $('[data-timer-round]', timerBox).textContent = 'جولة ' + ar(st.round);
      $('[data-timer-start]', timerBox).hidden = st.running;
      $('[data-timer-pause]', timerBox).hidden = !st.running;
      timerBox.classList.toggle('is-break', st.mode === 'break');
    }
    function saveTimer() { st.ts = st.running ? Date.now() : null; store('ms.timer', st); }
    function run() {
      clearInterval(tick);
      tick = setInterval(function () {
        st.left--;
        if (st.left <= 0) {
          clearInterval(tick);
          var wasWork = st.mode === 'work';
          st.mode = wasWork ? 'break' : 'work';
          st.left = wasWork ? B : W;
          if (!wasWork) st.round++;
          st.running = false;
          saveTimer(); paintTimer();
          return;
        }
        paintTimer(); if (st.left % 5 === 0) saveTimer();
      }, 1000);
    }
    $('[data-timer-start]', timerBox).addEventListener('click', function () { st.running = true; saveTimer(); paintTimer(); run(); });
    $('[data-timer-pause]', timerBox).addEventListener('click', function () { st.running = false; clearInterval(tick); saveTimer(); paintTimer(); });
    $('[data-timer-reset]', timerBox).addEventListener('click', function () {
      clearInterval(tick); st = { mode: 'work', left: W, running: false, round: 1, ts: null }; saveTimer(); paintTimer();
    });
    $('[data-timer-switch]', timerBox).addEventListener('click', function () {
      clearInterval(tick); st.running = false; st.mode = st.mode === 'work' ? 'break' : 'work'; st.left = st.mode === 'work' ? W : B; saveTimer(); paintTimer();
    });
    paintTimer();
    if (st.running) run();
  }

  /* ---------- تسجيل الغلطات ---------- */
  function slugName(slug) {
    var d = (window.QUIZ_DATA || {})[slug];
    return (d && d.subject) || slug;
  }
  function plainQ(html) {
    return String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function addMistake(rec) {
    var list = store('ms.mistakes') || [];
    var key = rec.qt || plainQ(rec.q);
    for (var i = 0; i < list.length; i++) if ((list[i].qt || plainQ(list[i].q)) === key) return;
    list.unshift(rec);
    store('ms.mistakes', list.slice(0, 300));
  }
  $$('[data-quiz]').forEach(function (box) {
    var slug = box.getAttribute('data-quiz');
    var seen = null;
    var mo = new MutationObserver(function () {
      var fb = $('.quiz-fb.is-wrong', box);
      if (!fb) return;
      var qEl = $('.quiz-q', box);
      if (!qEl) return;
      var qHtml = qEl.innerHTML.trim();
      var q = qEl.textContent.replace(/\s+/g, ' ').trim();
      if (seen === q) return;
      seen = q;
      var wrong = $('.opt.is-wrong .opt-t', box);
      var right = $('.opt.is-right .opt-t', box);
      var why = fb.textContent.replace($('.fb-head', fb) ? $('.fb-head', fb).textContent : '', '').trim();
      addMistake({ q: qHtml, qt: q, right: right ? right.textContent.trim() : '', wrong: wrong ? wrong.textContent.trim() : '', why: why, slug: slug, subject: slugName(slug), at: Date.now() });
    });
    mo.observe(box, { childList: true, subtree: true });
  });

  /* ---------- صفحة غلطاتي ---------- */
  var mBox = $('[data-mistakes]');
  if (mBox) {
    var list = store('ms.mistakes') || [];
    if (!list.length) {
      mBox.innerHTML = '<div class="empty-panel"><h3>لسه مفيش غلطات</h3><p>أول ما تغلط في سؤال في أي كويز، هيتجمع هنا لوحده مع الإجابة الصحيحة والشرح.</p><a class="btn btn-primary" href="' + ROOT + 'quizzes.html">ابدأ كويز</a></div>';
    } else {
      mBox.innerHTML = '<div class="mk-head"><span>' + ar(list.length) + ' سؤال</span><button type="button" class="btn btn-ghost" data-clear-mistakes>امسح الكل</button></div>' +
        '<ul class="mk-list">' + list.map(function (m) {
          return '<li class="mk-item"><p class="mk-q">' + m.q + '</p>' +
            '<p class="mk-line mk-right"><span>الصح</span><bdi>' + m.right + '</bdi></p>' +
            (m.wrong ? '<p class="mk-line mk-wrong"><span>اللي اخترته</span><bdi>' + m.wrong + '</bdi></p>' : '') +
            (m.why ? '<p class="mk-why">' + m.why + '</p>' : '') +
            '<p class="mk-src">' + m.subject + ' · <a href="' + ROOT + 'quizzes/' + m.slug + '.html">صفحة الأسئلة</a></p></li>';
        }).join('') + '</ul>';
      var clr = $('[data-clear-mistakes]', mBox);
      if (clr) clr.addEventListener('click', function () {
        store('ms.mistakes', null); mBox.innerHTML = '<div class="empty-panel"><h3>اتمسحت</h3><p>القائمة فاضية دلوقتي.</p></div>';
      });
    }
  }

  /* ---------- البطاقات ---------- */
  var fc = $('[data-cards]');
  if (fc) {
    var all = window.CARDS || [];
    var filter = 'all', idx = 0, flipped = false;
    var qEl = $('[data-fc-q]', fc), aEl = $('[data-fc-a]', fc), wEl = $('[data-fc-why]', fc), cEl = $('[data-fc-count]', fc), cardEl = $('[data-fc-card]', fc);
    var subjects = [];
    all.forEach(function (c) { if (subjects.indexOf(c.subject) === -1) subjects.push(c.subject); });
    $('[data-fc-filters]', fc).innerHTML = ['كل المواد'].concat(subjects).map(function (s, i) {
      return '<button type="button" class="fc-chip' + (i === 0 ? ' is-on' : '') + '" data-fc-filter="' + (i === 0 ? 'all' : s) + '">' + s + '</button>';
    }).join('');
    function pool() { return filter === 'all' ? all : all.filter(function (c) { return c.subject === filter; }); }
    function paint() {
      var p = pool();
      if (!p.length) { qEl.textContent = 'مفيش بطاقات'; return; }
      if (idx >= p.length) idx = 0;
      var c = p[idx];
      qEl.textContent = c.q;
      aEl.textContent = c.a;
      wEl.textContent = c.why || '';
      cEl.textContent = ar(idx + 1) + ' / ' + ar(p.length);
      cardEl.classList.remove('is-flipped'); flipped = false;
    }
    cardEl.addEventListener('click', function () { flipped = !flipped; cardEl.classList.toggle('is-flipped', flipped); });
    $('[data-fc-next]', fc).addEventListener('click', function () { idx++; paint(); });
    $('[data-fc-prev]', fc).addEventListener('click', function () { idx = Math.max(0, idx - 1); paint(); });
    $('[data-fc-filters]', fc).addEventListener('click', function (e) {
      var b = e.target.closest('[data-fc-filter]'); if (!b) return;
      filter = b.getAttribute('data-fc-filter'); idx = 0;
      $$('.fc-chip', fc).forEach(function (x) { x.classList.toggle('is-on', x === b); });
      paint();
    });
    paint();
  }

  /* ---------- المصطلحات ---------- */
  var gl = $('[data-glossary]');
  if (gl) {
    var terms = window.GLOSSARY || [];
    var empty = $('[data-gl-empty]');
    function paintGl(q) {
      var n = (q || '').toLowerCase().trim();
      var rows = terms.filter(function (t) {
        if (!n) return true;
        return (t.en + ' ' + t.ar + ' ' + t.note).toLowerCase().indexOf(n) !== -1;
      });
      gl.innerHTML = rows.map(function (t) {
        return '<li class="gl-item"><strong class="gl-en" dir="ltr">' + t.en + '</strong><span class="gl-ar">' + t.ar + '</span><p class="gl-note">' + t.note + '</p></li>';
      }).join('');
      if (empty) empty.hidden = rows.length > 0;
    }
    var gi = $('#gl-input');
    if (gi) gi.addEventListener('input', function () { paintGl(gi.value); });
    paintGl('');
  }

  /* ---------- الخطة والعدّاد ---------- */
  var exBox = $('[data-exams]');
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function todayStamp() { var n = new Date(); return n.getFullYear() + '-' + pad2(n.getMonth() + 1) + '-' + pad2(n.getDate()); }
  function dayStart(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }
  function daysUntil(dateStr) {
    var p = String(dateStr).split('-');
    var target = new Date(+p[0], (+p[1]) - 1, +p[2]).getTime();
    return Math.round((target - dayStart(new Date())) / 86400000);
  }
  function examTimeLabel(hhmm) {
    var parts = String(hhmm || '13:00').split(':');
    var h = parseInt(parts[0], 10); if (isNaN(h)) h = 13;
    var m = parseInt(parts[1], 10); if (isNaN(m)) m = 0;
    var suffix = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return ar(h12) + ':' + (m < 10 ? '٠' + ar(m) : ar(m)) + ' ' + suffix;
  }
  if (exBox) {
    var cfg = window.SITE_CONFIG || {};
    var exams = cfg.exams || {};
    var totals = cfg.totals || {};
    var examTimes = cfg.examTimes || {};
    var note = $('[data-exam-note]');
    var any = false;
    var rows = Object.keys(totals).sort(function (a, b) {
      return String(exams[a] || '9999').localeCompare(String(exams[b] || '9999'));
    }).map(function (slug) {
      var name = (window.SUBJECTS_NAMES || {})[slug] || slug;
      var date = exams[slug];
      if (!date) return '<li class="exam-row is-off"><span class="exam-name">' + name + '</span><span class="exam-days">لسه مش محدد</span></li>';
      any = true;
      var days = daysUntil(date);
      var title = (cfg.examTitles || {})[slug] || name;
      var months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
      var dd = new Date(date + 'T00:00:00');
      var dateStr = ar(dd.getDate()) + ' ' + months[dd.getMonth()];
      return '<li class="exam-row"><span class="exam-main"><span class="exam-name">' + title + '</span> ' +
        '<span class="exam-date">' + dateStr + (examTimes[slug] ? ' · ' + examTimeLabel(examTimes[slug]) : '') + '</span></span>' +
        '<span class="exam-days">' + (days === 0 ? 'النهاردة' : (days > 0 ? ar(days) + ' يوم' : 'عدّى')) + ' <small>' + name + '</small></span></li>';
    });
    exBox.innerHTML = rows.join('');
    if (note) note.textContent = any ? (cfg.examNote || 'العدّاد بيتحدّث لوحده، والتواريخ من ملف الإعدادات.') : 'التواريخ لسه مش متحددة — أول ما توصل بتتكتب في assets/data/config.js في مكان واحد.';
  }
  var planBox = $('[data-plan]');
  if (planBox) {
    var cfg2 = window.SITE_CONFIG || {};
    var rows2 = [];
    Object.keys(cfg2.totals || {}).forEach(function (slug) {
      var date = (cfg2.exams || {})[slug];
      if (!date) return;
      var total = cfg2.totals[slug];
      var done = Object.keys(progress).filter(function (k) { return k.indexOf(':' + slug + ':') !== -1 && progress[k]; }).length;
      var left = Math.max(0, total - done);
      var days = Math.max(1, daysUntil(date));
      var perDay = Math.ceil(left / days);
      rows2.push('<li class="plan-row"><strong>' + ((window.SUBJECTS_NAMES || {})[slug] || slug) + '</strong><span>' + ar(left) + ' فاضل</span><span>' + ar(days) + ' يوم</span><span class="plan-per">' + (left ? ar(perDay) + ' في اليوم' : 'خلصت') + '</span></li>');
    });
    planBox.innerHTML = rows2.length ? '<ul class="plan-list">' + rows2.join('') + '</ul>' : '<div class="empty-panel"><h3>الخطة بتتظبط لما التواريخ توصل</h3><p>أول ما تتحدد تواريخ الامتحانات، هنا هتلاقي كل مادة وباقي كام مكان وتقسيمهم على الأيام.</p></div>';
  }
  var weekBox = $('[data-week]');
  if (weekBox) {
    var sch = (window.SITE_CONFIG || {}).schedule || [];
    if (!sch.length) {
      weekBox.innerHTML = '<div class="empty-panel"><h3>الجدول لسه فاضي</h3><p>الجدول بيتكتب في ملف واحد: assets/data/config.js — سطر لكل محاضرة (اليوم، الوقت، المادة، العنوان).</p></div>';
    } else {
      weekBox.innerHTML = '<ul class="week-list">' + sch.map(function (s) {
        return '<li class="week-item"><span class="week-day">' + s.day + '</span><span class="week-time">' + (s.time || '') + '</span><strong>' + (s.title || '') + '</strong></li>';
      }).join('') + '</ul>';
    }
  }

  /* ---------- مشاركة الملفات ---------- */
  $$('[data-share-file]').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = new URL(b.getAttribute('data-share-file'), location.href).href;
      var text = (b.getAttribute('data-share-title') || 'ملف') + ' — ' + url;
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
    });
  });

  /* ---------- أوفلاين ---------- */
  var bar = $('#offline-bar');
  function paintNet() { if (bar) bar.hidden = navigator.onLine; }
  window.addEventListener('online', paintNet);
  window.addEventListener('offline', paintNet);
  paintNet();
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register(ROOT + 'sw.js').catch(function () {});
  }
})();
