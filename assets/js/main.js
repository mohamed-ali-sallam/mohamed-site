/* محمد سلام — تفاعلات الموقع (نسخة ٢) */
(function () {
  var ROOT = document.documentElement.getAttribute('data-root') || '';
  var AR_D = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR_D[+d]; }); }

  /* ---------- القائمة ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- توست ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    var s = toastEl.querySelector('span');
    if (s) s.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2400);
  }

  /* ---------- الذكر: شريط صغير بيدور كل ٧ ثواني ---------- */
  var DHIKR = [
    'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
    'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    'رَبِّ زِدْنِي عِلْمًا'
  ];
  var box = document.getElementById('dhikr');
  var text = document.getElementById('dhikr-text');
  if (box) {
    var slot = document.createElement('div');
    slot.className = 'dhikr-slot wrap';
    slot.appendChild(box);
    var main = document.getElementById('main');
    if (main && main.firstChild) main.insertBefore(slot, main.firstChild);
    else if (main) main.appendChild(slot);
    else { var hd = document.querySelector('.site-header'); if (hd && hd.parentNode) hd.parentNode.insertBefore(slot, hd.nextSibling); }
  }
  if (box && text) {
    var idx = -1, timer = null, shown = false;
    var ROTATE_MS = 15000;  /* كل ١٥ ثانية ذكر مختلف */

    function step() {
      idx = (idx + 1) % DHIKR.length;
      text.textContent = DHIKR[idx];
    }
    function startRotate() {
      if (timer) return;
      timer = setInterval(function () {
        if (!document.hidden) step();
      }, ROTATE_MS);
    }
    function stopRotate() {
      clearInterval(timer);
      timer = null;
    }
    function show() {
      shown = true;
      box.classList.add('is-strip', 'is-open');
      document.body.classList.add('dhikr-open');
      box.setAttribute('aria-hidden', 'false');
      if (idx < 0) step();
      startRotate();
      try { sessionStorage.removeItem('ms.dhikrDismissed'); } catch (err) {}
    }
    function hide() {
      shown = false;
      stopRotate();
      box.classList.remove('is-open');
      document.body.classList.remove('dhikr-open');
      box.setAttribute('aria-hidden', 'true');
      try { sessionStorage.setItem('ms.dhikrDismissed', '1'); } catch (err) {}
    }

    var close = box.querySelector('.dhikr-close');
    if (close) close.addEventListener('click', hide);
    var nextBtn = box.querySelector('.dhikr-next');
    if (nextBtn) nextBtn.addEventListener('click', step);
    box.addEventListener('mouseenter', stopRotate);
    box.addEventListener('mouseleave', function () { if (shown) startRotate(); });
    box.addEventListener('focusin', stopRotate);
    box.addEventListener('focusout', function () { if (shown) startRotate(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && shown) hide();
    });

    var dismissed = false;
    try { dismissed = sessionStorage.getItem('ms.dhikrDismissed') === '1'; } catch (err) {}
    if (!dismissed) setTimeout(show, 900);

    Array.prototype.forEach.call(document.querySelectorAll('[data-dhikr-open]'), function (b) {
      b.addEventListener('click', function () { show(); });
    });
    window.showDhikr = function () { show(); };
  }

  /* ---------- الظهور عند التمرير ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reveals.length) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var ticking = false;
      var checkReveals = function () {
        ticking = false;
        var vh = window.innerHeight || 800;
        for (var k = 0; k < reveals.length; k++) {
          var el = reveals[k];
          if (el.classList.contains('is-in')) continue;
          var r = el.getBoundingClientRect();
          if (r.top < vh * 0.94) {
            var parent = el.parentElement;
            var i = 0;
            if (parent) {
              var sibs = Array.prototype.filter.call(parent.children, function (c) {
                return c.classList && c.classList.contains('reveal');
              });
              i = sibs.indexOf(el);
            }
            el.style.setProperty('--d', String(Math.min(i < 0 ? 0 : i, 5)));
            el.classList.add('is-in');
          }
        }
      };
      var onRevealScroll = function () {
        if (ticking) return;
        ticking = true;
        (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(checkReveals);
      };
      window.addEventListener('scroll', onRevealScroll, { passive: true });
      window.addEventListener('resize', onRevealScroll);
      window.addEventListener('load', checkReveals);
      checkReveals();
    }
  }

  /* ---------- بنك الأسئلة ---------- */
  var KEYS = ['أ', 'ب', 'ج', 'د', 'هـ'];
  var QSTATE = {};

  function setsOf(data) {
    if (data.sets && data.sets.length) return data.sets;
    return [{ id: 'main', title: 'الأسئلة', questions: data.questions || [], essays: data.essays || [] }];
  }
  function bestKey(slug) { return 'quizBest:' + slug; }
  function getBest(slug) {
    try { var v = localStorage.getItem(bestKey(slug)); return v === null ? null : parseInt(v, 10); }
    catch (e) { return null; }
  }
  function setBest(slug, score) {
    var b = getBest(slug);
    if (b !== null && b >= score) return b;
    try { localStorage.setItem(bestKey(slug), String(score)); } catch (e) {}
    return score;
  }
  function stateKey(slug) { return 'quizState:' + slug; }
  function loadState(slug) {
    try { var v = localStorage.getItem(stateKey(slug)); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function saveState(slug, o) {
    try { localStorage.setItem(stateKey(slug), JSON.stringify(o)); } catch (e) {}
  }
  function clearState(slug) {
    try { localStorage.removeItem(stateKey(slug)); } catch (e) {}
  }
  function verdict(pct) {
    if (pct >= 80) return 'ماشي صح — المادة دي في جيبك.';
    if (pct >= 60) return 'كويس، ومحتاج مراجعة بسيطة على اللي غلطت فيه.';
    if (pct >= 40) return 'لسه بدري — راجع الملخص وجرّب تاني.';
    return 'متقلش، دي أسئلة نموذجية — ابدأ بالشرح وبعدين ارجع.';
  }

  /* ---------- الأسئلة المقالية (بتتبع المجموعة المفتوحة) ---------- */
  function renderEssays(slug) {
    var box = document.querySelector('[data-essays="' + slug + '"]');
    if (!box) return;
    var st = QSTATE[slug];
    var list = (st && st.sets[st.idx] && st.sets[st.idx].essays) || [];
    if (!list.length) { box.innerHTML = ''; return; }
    var n = 0, prevSec = null;
    box.innerHTML = list.map(function (e) {
      var out = '';
      if (e.sec && e.sec !== prevSec) { out += '<li class="essay-sec"><h3>' + e.sec + '</h3></li>'; n = 0; prevSec = e.sec; }
      n++;
      return out + '<li class="essay"><h3><span class="essay-n">' + ar(n) + '</span><span>' + e.q + '</span></h3>' +
        '<button type="button" class="essay-btn" aria-expanded="false">شوف الإجابة النموذجية</button>' +
        '<div class="essay-a" hidden>' + e.answer + '</div></li>';
    }).join('');
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-essays]'), function (box) {
    var slug = box.getAttribute('data-essays');
    var data = (window.QUIZ_DATA || {})[slug];
    if (data && !QSTATE[slug]) QSTATE[slug] = { sets: setsOf(data), idx: 0 };
    renderEssays(slug);
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('.essay-btn');
      if (!b) return;
      var a = b.nextElementSibling;
      var opening = a.hidden;
      a.hidden = !opening;
      b.setAttribute('aria-expanded', opening ? 'true' : 'false');
      b.textContent = opening ? 'اخفي الإجابة' : 'شوف الإجابة النموذجية';
    });
  });

  /* ---------- محرك الكويز ---------- */
  function initQuiz(root) {
    var slug = root.getAttribute('data-quiz');
    var data = (window.QUIZ_DATA || {})[slug];
    if (!data) { root.innerHTML = '<p class="quiz-empty">الأسئلة هتتضاف هنا قريب.</p>'; return; }
    var sets = setsOf(data);
    var si = 0, qs = [], i = 0, score = 0, locked = false, choices = [];
    var answers = {}, saved = loadState(slug), restored = false, eggShown = false;
    try {
      var wantSet = (new URLSearchParams(location.search)).get('set');
      if (wantSet) for (var ws = 0; ws < sets.length; ws++) if (sets[ws].id === wantSet) { si = ws; break; }
    } catch (e) {}
    QSTATE[slug] = { sets: sets, idx: si };

    function setBestShown() { return getBest(slug); }

    function eggFor(i) {
      var raw = root.getAttribute('data-eggs');
      if (!raw) return null;
      var list;
      try { list = JSON.parse(raw); } catch (e) { return null; }
      if (!list || !list.length) return null;
      for (var n = 0; n < list.length; n++) {
        var item = list[n];
        if (!item || !item.src || i !== (item.at | 0)) continue;
        var key = 'eggSeen:' + slug + ':' + (item.at | 0);
        try { if (sessionStorage.getItem(key)) return null; sessionStorage.setItem(key, '1'); } catch (e) {}
        return item;
      }
      return null;
    }

    function renderEgg(item) {
      root.innerHTML =
        '<div class="quiz-top">' +
          '<span class="quiz-progress">سؤال ' + ar(i + 1) + ' من ' + ar(qs.length) + '</span>' +
          '<div class="quiz-track"><span style="width:' + Math.round((i / qs.length) * 100) + '%"></span></div>' +
          '<span class="quiz-score">' + ar(score) + ' صح</span>' +
        '</div>' +
        '<div class="quiz-egg" role="note" style="position:relative;margin:0 0 1rem;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,.16);background:#0f1412">' +
          '<img src="' + item.src + '" alt="بالغلط" style="display:block;width:100%;height:auto;max-height:56vh;object-fit:contain;background:#0f1412">' +
          '<span style="position:absolute;top:.55rem;right:.55rem;background:#ffd166;color:#111;font-weight:700;font-size:.8rem;padding:.15rem .55rem;border-radius:999px">بالغلط</span>' +
        '</div>' +
        '<div class="quiz-foot"><button type="button" class="btn btn-primary quiz-next">السؤال التالي</button>' +
          '<button type="button" class="essay-btn quiz-reset">ابدأ من الأول</button></div>';
      locked = false;
      eggShown = true;
    }

    function renderQuestion() {
      if (!eggShown) {
        var egg = eggFor(i);
        if (egg) { renderEgg(egg); return; }
      }
      eggShown = false;
      var q = qs[i];
      if (q.t === 'open') {
        root.innerHTML =
          '<div class="quiz-top">' +
            '<span class="quiz-progress">سؤال ' + ar(i + 1) + ' من ' + ar(qs.length) + '</span>' +
            '<div class="quiz-track"><span style="width:' + Math.round((i / qs.length) * 100) + '%"></span></div>' +
            '<span class="quiz-score">' + ar(score) + ' صح</span>' +
          '</div>' +
          '<span class="quiz-type">' + (q.label || 'مقالي') + '</span>' +
          '<h3 class="quiz-q">' + q.q + '</h3>' +
          '<button type="button" class="essay-btn quiz-reveal" aria-expanded="false">اعرض الإجابة</button>' +
          '<div class="essay-a" hidden>' + q.answer + '</div>' +
          '<div class="quiz-foot"><button type="button" class="btn btn-primary quiz-next">' +
            (i === qs.length - 1 ? 'شوف نتيجتك' : 'السؤال التالي') + '</button>' +
            '<button type="button" class="essay-btn quiz-reset">ابدأ من الأول</button></div>';
        locked = false;
        return;
      }
      choices = q.t === 'tf' ? ['صح', 'غلط'] : q.opts;
      var typeTxt = q.t === 'tf' ? 'صح / غلط' : (root.closest('#questions') ? 'اختيار من متعدد' : '');
      if (q.topic) typeTxt = typeTxt ? typeTxt + ' · ' + q.topic : q.topic;
      var opts = choices.map(function (o, k) {
        return '<li><button type="button" class="opt" data-i="' + k + '">' +
          '<span class="opt-key">' + KEYS[k] + '</span><span class="opt-t" dir="auto">' + o + '</span></button></li>';
      }).join('');
      root.innerHTML =
        '<div class="quiz-top">' +
          '<span class="quiz-progress">سؤال ' + ar(i + 1) + ' من ' + ar(qs.length) + '</span>' +
          '<div class="quiz-track"><span style="width:' + Math.round((i / qs.length) * 100) + '%"></span></div>' +
          '<span class="quiz-score">' + ar(score) + ' صح</span>' +
        '</div>' +
        (q.img ? '<figure class="quiz-figure"><img src="' + q.img + '" alt="' + (q.imgAlt || 'صورة السؤال') + '" decoding="async"></figure>' : '') +
        (typeTxt ? '<span class="quiz-type">' + typeTxt + '</span>' : '') +
        '<h3 class="quiz-q">' + q.q + '</h3>' +
        '<ul class="quiz-opts">' + opts + '</ul>' +
        '<div class="quiz-fb" hidden aria-live="polite"></div>' +
        '<div class="quiz-foot"><button type="button" class="btn btn-primary quiz-next" disabled>السؤال التالي</button>' +
          '<button type="button" class="essay-btn quiz-reset">ابدأ من الأول</button></div>';
      locked = false;
    }

    function paint(k) {
      locked = true;
      var q = qs[i];
      var opts = root.querySelectorAll('.opt');
      Array.prototype.forEach.call(opts, function (b) {
        var bi = +b.getAttribute('data-i');
        b.disabled = true;
        if (bi === q.a) b.classList.add('is-right');
        else if (bi === k) b.classList.add('is-wrong');
        else b.classList.add('is-dim');
      });
      var right = k === q.a;
      var sc = root.querySelector('.quiz-score');
      if (sc) sc.textContent = ar(score) + ' صح';
      var fb = root.querySelector('.quiz-fb');
      if (fb) {
        fb.hidden = false;
        fb.className = 'quiz-fb ' + (right ? 'is-right' : 'is-wrong');
        fb.innerHTML = '<span class="fb-head">' + (right ? 'صح ✔' : 'الإجابة الصحيحة: <bdi>' + choices[q.a] + '</bdi>') + '</span>' +
          (q.why ? q.why : '');
      }
      var nx = root.querySelector('.quiz-next');
      if (nx) {
        nx.disabled = false;
        nx.textContent = (i === qs.length - 1) ? 'شوف نتيجتك' : 'السؤال التالي';
        nx.focus({ preventScroll: true });
      }
    }

    function answer(k) {
      if (locked) return;
      answers[i] = k;
      if (k === qs[i].a) score++;
      saveState(slug, { si: si, i: i, n: qs.length, ans: answers });
      paint(k);
    }

    function finish() {
      clearState(slug);
      var gradable = qs.filter(function (q) { return q.t !== 'open'; }).length;
      var pct = gradable ? Math.round((score / gradable) * 100) : 0;
      var best = setBest(slug, score);
      var setName = sets.length > 1 ? '<p class="quiz-setname">' + sets[si].title + '</p>' : '';
      root.innerHTML =
        '<div class="quiz-done">' +
          '<span class="quiz-done-label">نتيجتك</span>' +
          setName +
          '<p class="quiz-score-big">' + ar(score) + ' <span>من ' + ar(gradable) + '</span></p>' +
          '<p class="quiz-msg">' + verdict(pct) + '</p>' +
          '<p class="quiz-best">' + (best > score ? 'أحسن نتيجة ليك: ' + ar(best) + ' من ' + ar(gradable) : 'دي أحسن نتيجة ليك لحد دلوقتي.') + '</p>' +
          '<div class="quiz-actions">' +
            '<button type="button" class="btn btn-primary" data-again>جرّب تاني</button>' +
            '<a class="btn btn-ghost" href="' + ROOT + 'quizzes.html">كل بنوك الأسئلة</a>' +
          '</div>' +
        '</div>';
    }

    function startSet(keep) {
      qs = sets[si].questions || [];
      QSTATE[slug] = { sets: sets, idx: si };
      i = 0; score = 0; answers = {};
      renderEssays(slug);
      if (!qs.length) { root.innerHTML = '<p class="quiz-empty">الأسئلة هتتضاف هنا قريب.</p>'; return; }
      if (keep && saved && saved.si === si && saved.n === qs.length) {
        var a = saved.ans || {};
        Object.keys(a).forEach(function (k) {
          var qi = parseInt(k, 10);
          var q = qs[qi];
          if (q && q.t !== 'open' && a[k] === q.a) score++;
          answers[qi] = a[k];
        });
        i = Math.min(Math.max(parseInt(saved.i, 10) || 0, 0), qs.length - 1);
        restored = (i > 0 || Object.keys(answers).length > 0);
      }
      try {
        var wantQ = parseInt((new URLSearchParams(location.search)).get('q'), 10);
        if (wantQ > 0) { i = Math.min(wantQ - 1, qs.length - 1); restored = false; }
      } catch (e) {}
      saved = null;
      renderQuestion();
      if (restored) {
        restored = false;
        if (answers[i] !== undefined && qs[i].t !== 'open') paint(answers[i]);
      }
    }

    if (sets.length > 1) {
      var tabs = document.createElement('div');
      tabs.className = 'quiz-tabs';
      tabs.setAttribute('role', 'tablist');
      tabs.innerHTML = sets.map(function (st, k) {
        return '<button type="button" class="quiz-tab" role="tab" data-set="' + k + '" aria-selected="' + (k === si) + '">' +
          '<strong>' + st.title + '</strong><span>' + ar((st.questions || []).length) + ' سؤال</span></button>';
      }).join('');
      root.parentNode.insertBefore(tabs, root);
      tabs.addEventListener('click', function (e) {
        var b = e.target.closest('.quiz-tab');
        if (!b) return;
        var k = +b.getAttribute('data-set');
        if (k === si) return;
        si = k;
        Array.prototype.forEach.call(tabs.children, function (c, idx) {
          c.setAttribute('aria-selected', idx === k ? 'true' : 'false');
        });
        startSet();
      });
    }

    root.addEventListener('click', function (e) {
      var rev = e.target.closest('.quiz-reveal');
      if (rev && root.contains(rev)) {
        var ansEl = rev.nextElementSibling;
        var opening = ansEl.hidden;
        ansEl.hidden = !opening;
        rev.setAttribute('aria-expanded', opening ? 'true' : 'false');
        rev.textContent = opening ? 'اخفي الإجابة' : 'اعرض الإجابة';
        return;
      }
      var rs = e.target.closest('.quiz-reset');
      if (rs && root.contains(rs)) { clearState(slug); saved = null; startSet(); return; }
      var opt = e.target.closest('.opt');
      if (opt && root.contains(opt)) { answer(+opt.getAttribute('data-i')); return; }
      var nx = e.target.closest('.quiz-next');
      if (nx) {
        if (eggShown) { eggShown = false; renderQuestion(); return; }
        if (i === qs.length - 1) finish();
        else { i++; saveState(slug, { si: si, i: i, n: qs.length, ans: answers }); renderQuestion(); }
        return;
      }
      if (e.target.closest('[data-again]')) { startSet(); }
    });

    startSet(true);
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-quiz]'), initQuiz);

  /* ---------- البحث ---------- */
  var sheet = document.getElementById('search-sheet');
  var sInput = document.getElementById('search-input');
  var sList = document.getElementById('search-results');
  var INDEX = window.SITE_INDEX || [];

  function norm(s) {
    return String(s).toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ').trim();
  }
  var NORM = INDEX.map(function (it) {
    return { t: it.t, s: it.s, u: it.u, n: norm(it.t + ' ' + it.s + ' ' + (it.k || '')) };
  });

  function renderResults(q) {
    if (!sList) return;
    var nq = norm(q);
    if (!nq) {
      sList.innerHTML = '<li><p class="search-empty">اكتب اسم مادة أو موضوع — وراثة، كيمياء، أسئلة، سكاشن…</p></li>';
      return;
    }
    var hits = NORM.map(function (it) {
      var tt = norm(it.t), ss = norm(it.s);
      var rank = tt.indexOf(nq) === 0 ? 0 : (tt.indexOf(nq) !== -1 ? 1 : (ss.indexOf(nq) !== -1 ? 2 : 3));
      return { it: it, rank: rank };
    }).filter(function (x) { return x.it.n.indexOf(nq) !== -1; })
      .sort(function (a, b) { return a.rank - b.rank; })
      .slice(0, 12)
      .map(function (x) { return x.it; });
    if (!hits.length) {
      sList.innerHTML = '<li><p class="search-empty">مفيش نتايج لـ«' + q + '». جرّب كلمة تانية.</p></li>';
      return;
    }
    sList.innerHTML = hits.map(function (it) {
      return '<li><a href="' + ROOT + it.u + '"><span class="r-t">' + it.t + '</span><span class="r-s">' + it.s + '</span></a></li>';
    }).join('');
  }

  function openSearch() {
    if (!sheet) return;
    sheet.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    renderResults('');
    if (sInput) { sInput.value = ''; sInput.focus(); }
  }
  function closeSearch() {
    if (!sheet) return;
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-search-open]'), function (b) {
    b.addEventListener('click', openSearch);
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-search-close]'), function (b) {
    b.addEventListener('click', closeSearch);
  });
  if (sheet) {
    sheet.addEventListener('click', function (e) {
      if (e.target === sheet) closeSearch();
      var a = e.target.closest('a');
      if (a) closeSearch();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet.classList.contains('is-open')) closeSearch();
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault(); openSearch();
      }
    });
  }
  if (sInput) sInput.addEventListener('input', function () { renderResults(sInput.value); });

  /* ---------- مشاركة ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-share]'), function (b) {
    b.addEventListener('click', function () {
      var url = location.href.split('#')[0];
      var title = document.title;
      if (navigator.share) {
        navigator.share({ title: title, url: url }).catch(function () {});
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { toast('اتنسخ الرابط'); })
          .catch(function () { toast('الرابط: ' + url); });
      } else {
        toast('الرابط: ' + url);
      }
    });
  });

  /* ---------- فوق + شريط القراءة ---------- */
  var toTop = document.querySelector('[data-to-top]');
  var bar = document.querySelector('.read-bar span');
  function onScroll() {
    var sy = window.scrollY || document.documentElement.scrollTop;
    if (toTop) toTop.classList.toggle('is-on', sy > 700);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (sy / h) * 100) : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- كمّل من حيث وقفت ---------- */
  var cont = document.querySelector('[data-continue]');
  if (cont) {
    var last = null;
    try { last = JSON.parse(localStorage.getItem('lastSubject') || 'null'); } catch (e) {}
    if (last && last.n && last.u) {
      cont.href = ROOT + last.u;
      var nm = cont.querySelector('strong');
      if (nm) nm.textContent = last.n;
      cont.hidden = false;
    }
  }
  var cur = document.querySelector('[data-last-subject]');
  if (cur) {
    try {
      localStorage.setItem('lastSubject', JSON.stringify({
        n: cur.getAttribute('data-last-subject'),
        u: cur.getAttribute('data-last-url')
      }));
    } catch (e) {}
  }
  /* ---------- عدّاد الزيارات (GoatCounter) ---------- */
  (function () {
    try {
      var host = location.hostname, proto = location.protocol;
      if (proto === 'file:' || !host) return;
      if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || /\.local$/.test(host)) return;
      if (document.querySelector('script[data-goatcounter]')) return;
      var gc = document.createElement('script');
      gc.async = true;
      gc.setAttribute('data-goatcounter', 'https://mohamed-site.goatcounter.com/count');
      gc.src = 'https://gc.zgo.at/count.js';
      document.body.appendChild(gc);
    } catch (e) {}
  })();
})();
