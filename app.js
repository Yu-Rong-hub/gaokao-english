// 高考英文單字練習（舊裝置相容版）— 原始碼，以 Babel 轉成 ES5 後輸出到 ../site/app.js
(function () {
  var WORDS = window.WORDS || [],
    QS = window.QUESTIONS || [];
  var LS = 'gk-vocab-lite-v1';
  var INT = [0, 1, 3, 7, 14, 30, 60];
  var $ = function $(id) {
    return document.getElementById(id);
  };
  var esc = function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[c];
    });
  };
  var two = function two(n) {
    return (n < 10 ? '0' : '') + n;
  };
  var dstr = function dstr(d) {
    return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
  };
  var today = function today() {
    return dstr(new Date());
  };
  var addDays = function addDays(n) {
    var d = new Date();
    d.setDate(d.getDate() + n);
    return dstr(d);
  };
  var key = function key(w) {
    return w.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };
  var has = function has(a, x) {
    return a.indexOf(x) >= 0;
  };
  var shuffle = function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  };
  var up = function up(el, sel) {
    // closest() for old browsers
    while (el && el.nodeType === 1) {
      if (sel === 'button' ? el.tagName === 'BUTTON' : el.getAttribute(sel) != null) return el;
      el = el.parentNode;
    }
    return null;
  };
  var show = function show(el, on) {
    if (on) el.className = el.className.replace(/\s*\bhide\b/g, '');else if (!/\bhide\b/.test(el.className)) el.className += ' hide';
  };

  // ---------- storage (this device only)
  var ST = {
    w: {},
    q: {},
    days: []
  };
  try {
    var s0 = JSON.parse(localStorage.getItem(LS) || 'null');
    if (s0 && s0.w) ST = s0;
  } catch (e) {}
  if (!ST.days) ST.days = [];
  var noStore = false;
  var save = function save() {
    try {
      localStorage.setItem(LS, JSON.stringify(ST));
    } catch (e) {
      if (!noStore) {
        noStore = true;
        $('sync').innerHTML = '這個瀏覽器不能存進度（可能是無痕模式），關掉頁面後進度會消失。';
      }
    }
  };
  var markDay = function markDay() {
    var t = today();
    if (!has(ST.days, t)) {
      ST.days.push(t);
      ST.days.sort();
    }
  };

  // ---------- speech
  var canSpeak = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  var speak = function speak(text) {
    if (!canSpeak) return;
    try {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) {}
  };
  var SPK = canSpeak ? '<button class="icon" data-say="1" aria-label="發音">&#128264;</button>' : '';

  // ---------- SRS
  var ws = function ws(w) {
    return ST.w[key(w.w)];
  };
  var level = function level(w) {
    var s = ws(w);
    return !s || !s.b ? 0 : s.b >= 4 ? 2 : 1;
  };
  var grade = function grade(w, g) {
    var k = key(w.w);
    var s = ST.w[k] || {
      b: 0,
      r: 0,
      x: 0,
      s: false
    };
    if (g === 0) {
      s.b = 1;
      s.d = today();
      s.x = (s.x || 0) + 1;
    } else if (g === 1) {
      s.b = Math.max(1, s.b || 0);
      s.d = addDays(1);
      s.r = (s.r || 0) + 1;
    } else {
      s.b = Math.min(6, (s.b || 0) + 1);
      s.d = addDays(INT[s.b]);
      s.r = (s.r || 0) + 1;
    }
    s.t = new Date().getTime();
    ST.w[k] = s;
    markDay();
    save();
    stats();
  };
  var toggleStar = function toggleStar(w) {
    var k = key(w.w);
    var s = ST.w[k] || {
      b: 0,
      r: 0,
      x: 0
    };
    s.s = !s.s;
    s.t = new Date().getTime();
    ST.w[k] = s;
    save();
  };

  // ---------- filters
  var pool = function pool() {
    var c = $('fCat').value,
      m = +$('fMin').value,
      y = +$('fYear').value || 0,
      o = $('fOnly').value;
    return WORDS.filter(function (w) {
      var s = ws(w);
      if (c && w.cat !== c) return false;
      if (w.n < m) return false;
      if (y && !has(w.y, y)) return false;
      if (o === 'new' && s && s.b) return false;
      if (o === 'weak' && !(s && s.x)) return false;
      if (o === 'star' && !(s && s.s)) return false;
      if (o === 'nomaster' && s && s.b >= 4) return false;
      return true;
    });
  };
  var stats = function stats() {
    var t = today(),
      due = 0,
      learn = 0,
      done = 0;
    WORDS.forEach(function (w) {
      var s = ws(w);
      if (!s || !s.b) return;
      if (s.b >= 4) done++;else learn++;
      if (s.d && s.d <= t) due++;
    });
    $('sDue').innerHTML = due;
    $('sLearn').innerHTML = learn;
    $('sDone').innerHTML = done;
    $('sDays').innerHTML = ST.days.length;
  };
  var chip = function chip(w) {
    return '<span class="chip ' + w.cat + '">' + esc(w.mk) + '</span>';
  };
  var stemRe = function stemRe(w) {
    var st = w.w.split(' ')[0].toLowerCase().replace(/[^a-z-]/g, '');
    return new RegExp('\\b(' + st.slice(0, Math.max(3, st.length - 2)) + '[a-z]*)', 'gi');
  };
  var hl = function hl(text, w) {
    var t = esc(text).replace(/【(.+?)】/g, '<mark>$1</mark>');
    if (t.indexOf('<mark>') < 0 && w.w.indexOf(' ') < 0) t = t.replace(stemRe(w), '<mark>$1</mark>');
    return t;
  };
  var FAM = {};
  var fam = function fam(w) {
    var out = [];
    w.f.split('；').forEach(function (g) {
      (FAM[g] || []).forEach(function (x) {
        if (x !== w.w && !has(out, x)) out.push(x);
      });
    });
    return out;
  };
  var details = function details(w) {
    var ex = w.ex.filter(function (e) {
      return e;
    }).map(function (e) {
      return '<p class="en">' + hl(e, w) + '</p>';
    }).join('');
    return '<div class="zh">' + esc(w.z) + '</div>' + '<div class="detail">' + '<div class="ex"><h4>考題原句</h4>' + ex + '</div>' + '<div class="half"><h4>同義字／易混淆字</h4><p>' + (esc(w.s) || '—') + '</p></div>' + '<div class="half"><h4>常見搭配</h4><p class="en">' + (esc(w.c) || '—') + '</p></div>' + '<div><h4>出現年份與題號（共 ' + w.n + ' 次，★＝正解）</h4><p>' + esc(w.loc) + '</p></div>' + (w.f ? '<div><h4>同字根</h4><p>' + esc(w.f) + '：' + esc(fam(w).join('、')) + '</p></div>' : '') + '</div>';
  };

  // ---------- flashcards
  var cq = [],
    ci = 0,
    flipped = false,
    cdone = 0;
  var buildCards = function buildCards() {
    var t = today(),
      p = pool(),
      due = [],
      fresh = [],
      later = [];
    p.forEach(function (w) {
      var s = ws(w);
      if (s && s.b && s.d <= t) due.push(w);else if (!s || !s.b) fresh.push(w);else later.push(w);
    });
    cq = shuffle(due).concat(fresh, later);
    ci = 0;
    flipped = false;
    cdone = 0;
    drawCard();
  };
  var drawCard = function drawCard() {
    var w = cq[ci];
    if (!w) {
      $('cBody').innerHTML = '<div class="empty">這個範圍沒有單字，換個篩選條件試試。</div>';
      $('cProg').innerHTML = '';
      return;
    }
    var s = ws(w) || {};
    var t = today();
    $('cPos').innerHTML = s.b && s.d <= t ? '今天要複習' : !s.b ? '新單字' : '提前複習';
    $('cProg').innerHTML = '本輪已背 ' + cdone + '・剩 ' + (cq.length - ci);
    var next = INT[Math.min(6, (s.b || 0) + 1)];
    $('cBody').innerHTML = '<div class="headrow"><h2 class="word en">' + esc(w.w) + '</h2><div class="tools">' + SPK + '<button class="icon' + (s.s ? ' on' : '') + '" data-star="1" aria-label="加星號">&#9733;</button></div></div>' + '<div class="meta"><span>' + esc(w.p) + '</span> ' + chip(w) + ' <span>出現 ' + w.n + ' 次・' + w.y.length + ' 個年度</span></div>' + (flipped ? details(w) + '<div class="rate"><button class="btn" data-g="0">不記得<small>今天再出現</small></button>' + '<button class="btn" data-g="1">模糊<small>明天複習</small></button>' + '<button class="btn ok" data-g="2">記得<small>' + next + ' 天後</small></button></div>' : '<div class="rate one"><button class="btn pri" data-flip="1">想一想，再翻面看答案</button></div>');
  };
  var rateCard = function rateCard(g) {
    var w = cq[ci];
    if (!w || !flipped) return;
    grade(w, g);
    cdone++;
    if (g === 0) cq.splice(Math.min(cq.length, ci + 4), 0, w);
    ci++;
    flipped = false;
    drawCard();
    window.scrollTo(0, $('cards').offsetTop - 10);
  };
  $('cBody').addEventListener('click', function (e) {
    var b = up(e.target, 'button');
    if (!b) return;
    var w = cq[ci];
    if (b.getAttribute('data-flip')) {
      flipped = true;
      drawCard();
    } else if (b.getAttribute('data-say')) speak(w.w);else if (b.getAttribute('data-star')) {
      toggleStar(w);
      drawCard();
    } else if (b.getAttribute('data-g') != null) rateCard(+b.getAttribute('data-g'));
  });

  // ---------- past exam questions
  var eq = [],
    ei = 0,
    eans = null,
    eright = 0,
    edone = 0;
  var buildExam = function buildExam() {
    var y = +$('eYear').value || 0,
      t = $('eType').value,
      o = $('eOrder').value;
    eq = QS.filter(function (q) {
      return (!y || q.y === y) && (!t || q.t === t) && (o !== 'wrong' || (ST.q[q.y + '-' + q.q] || {}).x);
    });
    if (o === 'rnd') shuffle(eq);
    ei = 0;
    eans = null;
    eright = 0;
    edone = 0;
    drawExam();
  };
  var optHtml = function optHtml(opts, ans, picked, label, sub) {
    return '<div class="opts">' + opts.map(function (o, i) {
      var cls = picked === null ? '' : i === ans ? ' right' : i === picked ? ' wrong' : '';
      return '<button class="opt' + cls + '" data-i="' + i + '"><span class="bub">' + label[i] + '</span><span class="otx">' + o.main + (picked !== null && o.sub ? '<span class="oz">' + o.sub + '</span>' : '') + '</span></button>';
    }).join('') + '</div>';
  };
  var drawExam = function drawExam() {
    var q = eq[ei];
    if (!q) {
      $('eBody').innerHTML = '<div class="empty">' + (edone ? '這一輪做完了：答對 ' + eright + ' / ' + edone + ' 題。' : '沒有符合條件的題目。') + '</div>';
      $('eHead').innerHTML = '';
      $('eProg').innerHTML = '';
      return;
    }
    $('eHead').innerHTML = q.y + ' 年 第 ' + q.q + ' 題・' + q.t;
    $('eProg').innerHTML = ei + 1 + ' / ' + eq.length + '・答對 ' + eright;
    var opts = q.o.map(function (o) {
      return {
        main: '<span class="ot en">' + esc(o.t) + '</span>',
        sub: esc(o.z)
      };
    });
    $('eBody').innerHTML = '<p class="sent en">' + esc(q.s).replace('_____', '<mark>　____　</mark>') + '</p>' + optHtml(opts, q.a, eans, ['A', 'B', 'C', 'D']) + '<div class="fb ' + (eans === null ? '' : eans === q.a ? 'good' : 'bad') + '">' + (eans === null ? '' : eans === q.a ? '答對了！' : '正解是 (' + 'ABCD'.charAt(q.a) + ') ' + esc(q.o[q.a].t)) + '</div>' + (eans !== null ? '<div class="next"><button class="btn pri" data-next="1">下一題</button></div>' : '');
  };
  var answerExam = function answerExam(i) {
    var q = eq[ei];
    if (!q || eans !== null) return;
    eans = i;
    edone++;
    var k = q.y + '-' + q.q;
    var s = ST.q[k] || {
      r: 0,
      x: 0
    };
    if (i === q.a) {
      eright++;
      s.r++;
    } else s.x++;
    s.t = new Date().getTime();
    ST.q[k] = s;
    markDay();
    save();
    stats();
    drawExam();
  };
  $('eBody').addEventListener('click', function (e) {
    var b = up(e.target, 'button');
    if (!b) return;
    if (b.getAttribute('data-next')) {
      ei++;
      eans = null;
      drawExam();
      window.scrollTo(0, $('exam').offsetTop - 10);
    } else if (b.getAttribute('data-i') != null) answerExam(+b.getAttribute('data-i'));
  });

  // ---------- multiple choice
  var qw = null,
    qopts = [],
    qans = null,
    qn = 0,
    qr = 0;
  var nextQuiz = function nextQuiz() {
    var p = pool();
    if (!p.length) {
      qw = null;
      drawQuiz();
      return;
    }
    var t = today();
    var due = p.filter(function (w) {
      var s = ws(w);
      return s && s.b && s.d <= t;
    });
    var src = due.length && Math.random() < 0.6 ? due : p;
    qw = src[Math.floor(Math.random() * src.length)];
    var others = shuffle(WORDS.filter(function (w) {
      return w !== qw && w.z !== qw.z && w.p.charAt(0) === qw.p.charAt(0);
    })).slice(0, 3);
    while (others.length < 3) {
      var r = WORDS[Math.floor(Math.random() * WORDS.length)];
      if (r !== qw && !has(others, r)) others.push(r);
    }
    qopts = shuffle([qw].concat(others));
    qans = null;
    drawQuiz();
  };
  var drawQuiz = function drawQuiz() {
    if (!qw) {
      $('qBody').innerHTML = '<div class="empty">這個範圍沒有單字。</div>';
      return;
    }
    var ez = $('qDir').value === 'ez';
    var a = qopts.indexOf(qw);
    $('qProg').innerHTML = qn ? '答對 ' + qr + ' / ' + qn : '';
    var opts = qopts.map(function (o) {
      return ez ? {
        main: esc(o.z),
        sub: '<span class="en">' + esc(o.w) + '</span>'
      } : {
        main: '<span class="ot en">' + esc(o.w) + '</span>',
        sub: esc(o.z)
      };
    });
    $('qBody').innerHTML = '<div class="headrow">' + (ez ? '<h2 class="word en">' + esc(qw.w) + '</h2><div class="tools">' + SPK + '</div>' : '<h2 class="zh big">' + esc(qw.z) + '</h2>') + '</div>' + '<div class="meta"><span>' + esc(qw.p) + '</span> ' + chip(qw) + '</div>' + optHtml(opts, a, qans, ['1', '2', '3', '4']) + '<div class="fb ' + (qans === null ? '' : qans === a ? 'good' : 'bad') + '">' + (qans === null ? '' : qans === a ? '答對了！' : '答錯了，這個字排回近期複習。') + '</div>' + (qans !== null ? (qans !== a ? details(qw) : '') + '<div class="next"><button class="btn pri" data-next="1">下一題</button></div>' : '');
  };
  $('qBody').addEventListener('click', function (e) {
    var b = up(e.target, 'button');
    if (!b) return;
    if (b.getAttribute('data-next')) {
      nextQuiz();
      window.scrollTo(0, $('quiz').offsetTop - 10);
    } else if (b.getAttribute('data-say')) speak(qw.w);else if (b.getAttribute('data-i') != null && qans === null) {
      qans = +b.getAttribute('data-i');
      qn++;
      var ok = qopts[qans] === qw;
      if (ok) qr++;
      grade(qw, ok ? 2 : 0);
      drawQuiz();
    }
  });
  $('qDir').addEventListener('change', drawQuiz);

  // ---------- spelling
  var sw = null,
    sdone = null,
    sn = 0,
    sr = 0,
    shint = 0;
  var maskEx = function maskEx(w) {
    var e = '';
    for (var i = 0; i < w.ex.length; i++) if (w.ex[i].indexOf('【') >= 0) {
      e = w.ex[i];
      break;
    }
    if (!e) e = w.ex[0] || '';
    var t = esc(e.replace(/（本字.*?）$/, ''));
    var B = '<mark>　____　</mark>';
    if (t.indexOf('【') >= 0) return t.replace(/【(.+?)】/g, B);
    if (w.w.indexOf(' ') >= 0) return t.replace(new RegExp(w.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), B);
    return t.replace(stemRe(w), B);
  };
  var nextSpell = function nextSpell() {
    var p = pool();
    sw = p.length ? p[Math.floor(Math.random() * p.length)] : null;
    sdone = null;
    shint = 0;
    drawSpell();
  };
  var drawSpell = function drawSpell(keep) {
    if (!sw) {
      $('sBody').innerHTML = '<div class="empty">這個範圍沒有單字。</div>';
      return;
    }
    $('sProg').innerHTML = sn ? '答對 ' + sr + ' / ' + sn : '';
    var ans = sw.w;
    $('sBody').innerHTML = '<h2 class="zh big">' + esc(sw.z) + '</h2>' + '<div class="meta"><span>' + esc(sw.p) + '</span> <span>' + ans.length + ' 個字元' + (ans.indexOf(' ') >= 0 ? '（片語）' : '') + '</span>' + (shint ? ' <span>提示：<b class="en">' + esc(ans.slice(0, shint)) + '…</b></span>' : '') + '</div>' + '<p class="sent en small">' + maskEx(sw) + '</p>' + '<form id="sForm" class="spell"><input type="text" id="sIn" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="輸入英文"' + (sdone !== null ? ' disabled' : '') + '>' + (sdone === null ? '<button class="btn pri" type="submit">確認</button><button class="btn" type="button" data-hint="1">提示一個字母</button><button class="btn" type="button" data-give="1">看答案</button>' : '') + '</form>' + '<div class="fb ' + (sdone === null ? '' : sdone ? 'good' : 'bad') + '">' + (sdone === null ? '' : sdone ? '拼對了！' : '正確拼法：<span class="en">' + esc(ans) + '</span>') + '</div>' + (sdone !== null ? '<div class="next">' + SPK + ' <button class="btn pri" data-next="1">下一個</button></div>' : '');
    if (keep != null) $('sIn').value = keep;
  };
  $('sBody').addEventListener('submit', function (e) {
    e.preventDefault();
    if (sdone !== null) return;
    var v = $('sIn').value.replace(/^\s+|\s+$/g, '').toLowerCase().replace(/\s+/g, ' ');
    if (!v) return;
    sdone = v === sw.w.toLowerCase();
    sn++;
    if (sdone) sr++;
    grade(sw, sdone ? shint ? 1 : 2 : 0);
    drawSpell();
  });
  $('sBody').addEventListener('click', function (e) {
    var b = up(e.target, 'button');
    if (!b) return;
    if (b.getAttribute('data-hint')) {
      shint = Math.min(sw.w.length - 1, shint + 1);
      drawSpell($('sIn').value);
    } else if (b.getAttribute('data-give')) {
      sdone = false;
      sn++;
      grade(sw, 0);
      drawSpell();
    } else if (b.getAttribute('data-next')) nextSpell();else if (b.getAttribute('data-say')) speak(sw.w);
  });

  // ---------- list
  var lp = 0,
    lopen = null,
    PER = 30;
  var drawList = function drawList() {
    var q = $('lQ').value.replace(/^\s+|\s+$/g, '').toLowerCase();
    var p = pool().filter(function (w) {
      return !q || w.w.toLowerCase().indexOf(q) >= 0 || w.z.indexOf(q) >= 0;
    });
    var so = $('lSort').value;
    if (so === 'a') p.sort(function (a, b) {
      return a.w.toLowerCase() < b.w.toLowerCase() ? -1 : 1;
    });
    if (so === 'weak') p.sort(function (a, b) {
      var A = ws(a) || {},
        B = ws(b) || {};
      return (B.x || 0) - (A.x || 0) || (A.b || 0) - (B.b || 0);
    });
    var pages = Math.max(1, Math.ceil(p.length / PER));
    if (lp > pages - 1) lp = pages - 1;
    var slice = p.slice(lp * PER, lp * PER + PER);
    $('lList').innerHTML = slice.length ? slice.map(function (w) {
      var lv = level(w),
        k = key(w.w),
        open = lopen === k;
      return '<div class="item"><button class="ib" data-k="' + esc(k) + '"><i class="dot' + (lv === 1 ? ' l' : lv === 2 ? ' m' : '') + '"></i>' + '<span class="iw"><b class="en">' + esc(w.w) + '</b> <small>' + esc(w.p) + '</small><span class="iz">' + esc(w.z) + '</span></span>' + '<span class="in">' + (w.cat === 'c' ? '★ ' : '') + w.n + ' 次</span></button>' + (open ? '<div class="more"><div class="meta">' + chip(w) + ' ' + (canSpeak ? '<button class="icon" data-sayk="' + esc(k) + '" aria-label="發音">&#128264;</button>' : '') + '</div>' + details(w) + '</div>' : '') + '</div>';
    }).join('') : '<div class="empty">找不到符合的單字。</div>';
    $('lPage').innerHTML = lp + 1 + ' / ' + pages + '・' + p.length + ' 字';
    $('lPrev').disabled = lp === 0;
    $('lNext').disabled = lp >= pages - 1;
  };
  $('lList').addEventListener('click', function (e) {
    var s = up(e.target, 'data-sayk');
    if (s) {
      var kk = s.getAttribute('data-sayk');
      WORDS.forEach(function (w) {
        if (key(w.w) === kk) speak(w.w);
      });
      return;
    }
    var b = up(e.target, 'data-k');
    if (!b) return;
    var k = b.getAttribute('data-k');
    lopen = lopen === k ? null : k;
    drawList();
  });
  $('lQ').addEventListener('input', function () {
    lp = 0;
    drawList();
  });
  $('lSort').addEventListener('change', function () {
    lp = 0;
    drawList();
  });
  $('lPrev').addEventListener('click', function () {
    lp--;
    drawList();
    window.scrollTo(0, $('list').offsetTop - 10);
  });
  $('lNext').addEventListener('click', function () {
    lp++;
    drawList();
    window.scrollTo(0, $('list').offsetTop - 10);
  });

  // ---------- backup: move progress between devices
  $('bMake').addEventListener('click', function () {
    var t = $('bText');
    t.value = JSON.stringify(ST);
    t.focus();
    t.select();
    try {
      t.setSelectionRange(0, t.value.length);
    } catch (e) {}
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {}
    $('bMsg').innerHTML = ok ? '已複製進度碼。到另一台裝置貼上，按「匯入進度」。' : '進度碼已選取，請長按或按右鍵複製，再到另一台裝置貼上。';
  });
  var mergeIn = function mergeIn(v) {
    var n = 0;
    ['w', 'q'].forEach(function (kind) {
      var src = v[kind] || {};
      for (var k in src) if (src.hasOwnProperty(k)) {
        var a = ST[kind][k],
          b = src[k];
        if (!a || (b.t || 0) > (a.t || 0)) {
          ST[kind][k] = b;
          n++;
        }
      }
    });
    (v.days || []).forEach(function (d) {
      if (!has(ST.days, d)) {
        ST.days.push(d);
        n++;
      }
    });
    ST.days.sort();
    return n;
  };
  $('bLoad').addEventListener('click', function () {
    var v;
    try {
      v = JSON.parse($('bText').value);
    } catch (e) {
      v = null;
    }
    if (!v || !v.w || !v.q) {
      $('bMsg').innerHTML = '進度碼格式不對，請貼上完整的一整段。';
      return;
    }
    var n = mergeIn(v);
    save();
    stats();
    $('bMsg').innerHTML = '匯入完成，更新了 ' + n + ' 筆紀錄（兩邊合併，保留比較新的）。';
    $('bText').value = '';
    sync.later(2000);
  });

  // ---------- GitHub sync: progress.json in the user's own private repo
  var GH_LS = 'gk-vocab-lite-gh';
  var GH = {
    token: '',
    repo: 'Yu-Rong-hub/gaokao-progress'
  };
  try {
    var g0 = JSON.parse(localStorage.getItem(GH_LS) || 'null');
    if (g0 && g0.token) GH = g0;
  } catch (e) {}
  var b64enc = function b64enc(str) {
    return window.btoa(unescape(encodeURIComponent(str)));
  };
  var b64dec = function b64dec(str) {
    return decodeURIComponent(escape(window.atob(str.replace(/\s/g, ''))));
  };
  var hm = function hm() {
    var d = new Date();
    return two(d.getHours()) + ':' + two(d.getMinutes());
  };
  var gh = function gh(method, body, cb) {
    var x = new XMLHttpRequest();
    var url = 'https://api.github.com/repos/' + GH.repo + '/contents/progress.json';
    if (method === 'GET') url += '?t=' + new Date().getTime();
    x.open(method, url, true);
    x.setRequestHeader('Authorization', 'token ' + GH.token);
    x.setRequestHeader('Accept', 'application/vnd.github+json');
    if (body) x.setRequestHeader('Content-Type', 'application/json');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var j = null;
      try {
        j = JSON.parse(x.responseText);
      } catch (e) {}
      cb(x.status, j);
    };
    x.send(body ? JSON.stringify(body) : null);
  };
  var summary = function summary() {
    var m = 0,
      l = 0,
      tried = 0,
      ok = 0;
    for (var k in ST.w) if (ST.w.hasOwnProperty(k)) {
      var b = ST.w[k].b || 0;
      if (b >= 4) m++;else if (b > 0) l++;
    }
    for (var q in ST.q) if (ST.q.hasOwnProperty(q)) {
      var s = ST.q[q];
      tried += (s.r || 0) + (s.x || 0);
      ok += s.r || 0;
    }
    return {
      更新時間: today() + ' ' + hm(),
      已熟記: m,
      學習中: l,
      總字數: WORDS.length,
      練習天數: ST.days.length,
      考古題作答次數: tried,
      考古題正確率: tried ? Math.round(ok * 100 / tried) + '%' : '-'
    };
  };
  var setSync = function setSync(html) {
    $('sync').innerHTML = html;
    $('ghState').innerHTML = html;
  };
  var sync = {
    busy: false,
    again: false,
    timer: null,
    lastSent: '',
    later: function later(ms) {
      if (!GH.token) return;
      if (sync.timer) clearTimeout(sync.timer);
      sync.timer = setTimeout(function () {
        sync.timer = null;
        sync.run();
      }, ms || 15000);
    },
    run: function run(tries) {
      if (!GH.token) return;
      if (sync.busy) {
        sync.again = true;
        return;
      }
      sync.busy = true;
      tries = tries || 0;
      var done = function done(msg) {
        sync.busy = false;
        setSync(msg);
        if (sync.again) {
          sync.again = false;
          sync.later(3000);
        }
      };
      gh('GET', null, function (st, j) {
        var sha = null,
          remote = null;
        if (st === 200 && j && j.content) {
          sha = j.sha;
          try {
            remote = JSON.parse(b64dec(j.content));
          } catch (e) {
            remote = null;
          }
        } else if (st !== 404) {
          return done(st === 401 ? '同步失敗：金鑰不對或已過期，請到「同步」頁重新輸入。' : st === 403 ? '同步失敗：金鑰沒有寫入這個 repo 的權限。' : st === 0 ? '暫時連不上 GitHub（沒有網路？），進度先存在這台裝置，之後會自動補傳。' : '同步失敗（' + st + '），進度先存在這台裝置。');
        }
        var before = JSON.stringify(ST);
        if (remote) mergeIn(remote);
        var changed = JSON.stringify(ST) !== before;
        if (changed) {
          origSave();
          stats();
          if (view === 'list') drawList();
        }
        var out = JSON.stringify({
          summary: summary(),
          w: ST.w,
          q: ST.q,
          days: ST.days
        }, null, 1);
        var same = remote && JSON.stringify({
          w: remote.w,
          q: remote.q,
          days: remote.days
        }) === JSON.stringify({
          w: ST.w,
          q: ST.q,
          days: ST.days
        });
        if (same) return done('已同步 ' + hm() + '（GitHub 上已是最新）');
        var body = {
          message: '學習進度 ' + today() + ' ' + hm() + '：熟記 ' + summary().已熟記 + ' 字',
          content: b64enc(out)
        };
        if (sha) body.sha = sha;
        gh('PUT', body, function (st2) {
          if (st2 === 200 || st2 === 201) return done('已同步 ' + hm() + '（已記錄到 GitHub）');
          if ((st2 === 409 || st2 === 422) && tries < 2) {
            sync.busy = false;
            return sync.run(tries + 1);
          }
          done('上傳失敗（' + st2 + '），進度先存在這台裝置，之後會自動補傳。');
        });
      });
    }
  };
  var drawGh = function drawGh() {
    $('ghToken').value = GH.token ? '••••••••' + GH.token.slice(-4) : '';
    $('ghRepo').value = GH.repo;
    show($('ghOff'), !!GH.token);
    if (!GH.token) setSync('還沒開啟自動同步：進度只存在這台裝置。到「同步」頁輸入同步金鑰即可。');
  };
  $('ghSave').addEventListener('click', function () {
    var t = $('ghToken').value.replace(/\s/g, ''),
      r = $('ghRepo').value.replace(/\s/g, '').replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, '');
    if (t.indexOf('••') === 0) t = GH.token;
    if (!t || !/^[\w.-]+\/[\w.-]+$/.test(r)) {
      $('ghState').innerHTML = '請貼上金鑰，repo 格式是「帳號/名稱」。';
      return;
    }
    GH = {
      token: t,
      repo: r
    };
    try {
      localStorage.setItem(GH_LS, JSON.stringify(GH));
    } catch (e) {}
    drawGh();
    setSync('同步中…');
    sync.run();
  });
  $('ghOff').addEventListener('click', function () {
    GH = {
      token: '',
      repo: GH.repo
    };
    try {
      localStorage.removeItem(GH_LS);
    } catch (e) {}
    drawGh();
    $('ghState').innerHTML = '已關閉這台裝置的自動同步（GitHub 上的紀錄不受影響）。';
  });
  $('ghNow').addEventListener('click', function () {
    if (GH.token) {
      setSync('同步中…');
      sync.run();
    }
  });
  var origSave = save;
  save = function save() {
    origSave();
    sync.later();
  };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && sync.timer) {
      clearTimeout(sync.timer);
      sync.timer = null;
      sync.run();
    } else if (!document.hidden) sync.later(500);
  });
  window.addEventListener('pagehide', function () {
    if (sync.timer) {
      clearTimeout(sync.timer);
      sync.timer = null;
      sync.run();
    }
  });
  setInterval(function () {
    if (!document.hidden) sync.later(500);
  }, 5 * 60 * 1000);

  // ---------- routing
  var VIEWS = ['cards', 'exam', 'quiz', 'spell', 'list', 'backup'],
    view = 'cards';
  var route = function route() {
    var h = (location.hash || '').replace('#', '');
    view = has(VIEWS, h) ? h : 'cards';
    VIEWS.forEach(function (v) {
      show($(v), v === view);
    });
    var as = $('nav').getElementsByTagName('a');
    for (var i = 0; i < as.length; i++) as[i].className = as[i].getAttribute('href') === '#' + view ? 'cur' : '';
    show($('filters'), view !== 'exam' && view !== 'backup');
    refresh();
  };
  var refresh = function refresh() {
    $('fCount').innerHTML = '符合 ' + pool().length + ' 字';
    stats();
    if (view === 'cards') buildCards();else if (view === 'exam') buildExam();else if (view === 'quiz') nextQuiz();else if (view === 'spell') nextSpell();else if (view === 'list') drawList();
  };
  window.addEventListener('hashchange', route);
  ['fCat', 'fMin', 'fYear', 'fOnly'].forEach(function (id) {
    $(id).addEventListener('change', function () {
      lp = 0;
      refresh();
    });
  });
  ['eYear', 'eType', 'eOrder'].forEach(function (id) {
    $(id).addEventListener('change', buildExam);
  });
  document.addEventListener('keydown', function (e) {
    var tg = e.target.tagName;
    if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = (e.key || String.fromCharCode(e.keyCode)).toLowerCase();
    if (e.keyCode === 32) k = ' ';
    if (e.keyCode === 13) k = 'enter';
    if (view === 'cards') {
      if (k === ' ') {
        e.preventDefault();
        if (!flipped && cq[ci]) {
          flipped = true;
          drawCard();
        }
      } else if (flipped && (k === '1' || k === '2' || k === '3')) rateCard(+k - 1);else if (k === 's' && cq[ci]) {
        toggleStar(cq[ci]);
        drawCard();
      } else if (k === 'p' && cq[ci]) speak(cq[ci].w);
    } else if (view === 'exam') {
      var i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
      if (k.length === 1 && i >= 0 && eans === null) answerExam(i);else if (k === 'enter' && eans !== null) {
        ei++;
        eans = null;
        drawExam();
      }
    } else if (view === 'quiz') {
      if (k.length === 1 && '1234'.indexOf(k) >= 0 && qans === null) {
        var b = $('qBody').getElementsByTagName('button');
        for (var j = 0; j < b.length; j++) if (b[j].getAttribute('data-i') === String(+k - 1)) b[j].click();
      } else if (k === 'enter' && qans !== null) nextQuiz();
    } else if (view === 'spell' && k === 'enter' && sdone !== null) nextSpell();
  });

  // ---------- start
  if (!WORDS.length) {
    $('loading').innerHTML = '單字資料沒有載入，請重新整理頁面。';
    return;
  }
  WORDS.forEach(function (w) {
    if (w.f) w.f.split('；').forEach(function (g) {
      (FAM[g] = FAM[g] || []).push(w.w);
    });
  });
  var ys = [];
  QS.forEach(function (q) {
    if (!has(ys, q.y)) ys.push(q.y);
  });
  ys.sort();
  var yo = ys.map(function (y) {
    return '<option value="' + y + '">' + y + ' 年</option>';
  }).join('');
  $('fYear').innerHTML += yo;
  $('eYear').innerHTML += yo;
  show($('loading'), false);
  show($('app'), true);
  route();
  drawGh();
  if (GH.token) {
    setSync('同步中…');
    sync.run();
  }
})();
