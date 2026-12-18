/* 高考法學緒論考古題：ES5 only, so old iOS / Android browsers can run it. */
(function () {
  var Q = window.LAW || [];
  var TOPICS = [['b', '法學基礎'], ['m', '民法'], ['p', '刑法'], ['a', '行政法'], ['s', '訴訟法'], ['l', '勞動社會法'], ['c', '憲法']];
  var TNAME = {};
  for (var i = 0; i < TOPICS.length; i++) TNAME[TOPICS[i][0]] = TOPICS[i][1];
  var SRC = {106: '106090&c=201&s=0210', 107: '107090&c=301&s=0210', 108: '108090&c=201&s=0213', 109: '109090&c=301&s=0216',
    110: '110090&c=301&s=0105', 111: '111090&c=301&s=0115', 112: '112090&c=301&s=0118', 113: '113080&c=301&s=0112',
    114: '114080&c=201&s=0401', 115: '115080&c=301&s=0401'};
  var LS = 'faxue.v1', LSV = 'faxue.view.v1';
  var $ = function (id) { return document.getElementById(id); };
  var qid = function (x) { return x.y + '-' + x.n; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var has = function (a, v) { for (var i = 0; i < a.length; i++) if (a[i] === v) return true; return false; };
  var pct = function (a, b) { return b ? Math.round(a / b * 100) + '%' : '—'; };

  // ---------- storage: {q:{id:{c,w,l,t,s}}, days:[]}
  var ST = {q: {}, days: []};
  try { var s0 = JSON.parse(localStorage.getItem(LS) || 'null'); if (s0 && s0.q) ST = s0; } catch (e) {}
  if (!ST.days) ST.days = [];
  var noStore = false;
  function saveLocal() {
    try { localStorage.setItem(LS, JSON.stringify(ST)); } catch (e) { noStore = true; }
  }
  var V = {topic: 'law', year: '', only: '', order: 'seq', pos: 0, seed: 1};
  try { var v0 = JSON.parse(localStorage.getItem(LSV) || 'null'); if (v0) for (var k in v0) if (v0.hasOwnProperty(k)) V[k] = v0[k]; } catch (e) {}
  function saveView() { try { localStorage.setItem(LSV, JSON.stringify(V)); } catch (e) {} }

  // ---------- pool
  var pool = [], picked = null;
  function inTopic(x) {
    if (V.topic === 'all') return true;
    if (V.topic === 'law') return x.t !== 'c';
    return x.t === V.topic;
  }
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  function buildPool(keep) {
    var cur = pool[V.pos] ? qid(pool[V.pos]) : null;
    pool = [];
    for (var i = 0; i < Q.length; i++) {
      var x = Q[i], r = ST.q[qid(x)];
      if (!inTopic(x)) continue;
      if (V.year && x.y !== +V.year) continue;
      if (V.only === 'new' && r && (r.c || r.w)) continue;
      if (V.only === 'wrong' && !(r && r.l === 0)) continue;
      if (V.only === 'star' && !(r && r.s)) continue;
      pool.push(x);
    }
    if (V.order === 'rnd') {
      var g = rnd(V.seed);
      for (var j = pool.length - 1; j > 0; j--) { var m = Math.floor(g() * (j + 1)); var t = pool[j]; pool[j] = pool[m]; pool[m] = t; }
    }
    if (keep && cur) { for (var p = 0; p < pool.length; p++) if (qid(pool[p]) === cur) { V.pos = p; break; } }
    if (V.pos >= pool.length) V.pos = 0;
    picked = null;
    $('fCount').innerHTML = '符合 ' + pool.length + ' 題';
  }

  // ---------- question card
  function drawCard() {
    var x = pool[V.pos];
    if (!x) {
      $('cHead').innerHTML = '練習';
      $('cBody').innerHTML = '<div class="empty">' + (V.only === 'wrong' ? '目前沒有錯題，做得好！' : V.only === 'star' ? '還沒有加星號的題目。' : '這個範圍沒有題目。') + '</div>';
      return;
    }
    var r = ST.q[qid(x)] || {}, ans = picked !== null, h = '';
    $('cHead').innerHTML = esc(x.y) + ' 年・第 ' + esc(x.n) + ' 題・' + esc(TNAME[x.t]) + '<span class="r">' + (V.pos + 1) + ' / ' + pool.length + '</span>';
    h += '<button class="star" id="bStar">' + (r.s ? '★ 已加星號' : '☆ 加星號') + '</button>';
    h += '<p class="q">' + esc(x.q) + '</p>';
    for (var i = 0; i < 4; i++) {
      var cls = ans ? (i === x.a ? ' ok' : i === picked ? ' no' : '') : '';
      h += '<button class="opt' + cls + '" data-i="' + i + '"' + (ans ? ' disabled' : '') + '><span class="k">' + 'ABCD'.charAt(i) + '</span>' + esc(x.o[i]) + '</button>';
    }
    if (ans) {
      h += '<div class="fb ' + (picked === x.a ? 'ok">答對了！' : 'no">答錯了，標準答案是 (' + 'ABCD'.charAt(x.a) + ')') + '</div>';
      var ex = (window.EXP || {})[qid(x)];
      if (ex) h += '<div class="exp"><h3>詳解</h3>' + fmtExp(ex) + '</div>';
      h += '<p class="hist">這題累計作答 ' + ((r.c || 0) + (r.w || 0)) + ' 次，答對 ' + (r.c || 0) + ' 次・<a href="https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx?t=Q&code=' + SRC[x.y] + '&q=1" target="_blank" rel="noopener">看原始試題 PDF</a></p>';
    } else if (r.c || r.w) {
      h += '<p class="hist">之前作答 ' + (r.c + r.w) + ' 次，答對 ' + r.c + ' 次' + (r.l === 0 ? '，上次答錯' : '') + '</p>';
    }
    h += '<div><button class="btn" id="bPrev"' + (V.pos ? '' : ' disabled') + '>上一題</button><button class="btn pri" id="bNext"' + (V.pos + 1 < pool.length ? '' : ' disabled') + '>下一題</button></div>';
    $('cBody').innerHTML = h;
  }
  function fmtExp(t) {
    var ls = String(t).split('\n'), o = '';
    for (var i = 0; i < ls.length; i++) {
      var l = esc(ls[i]).replace(/✔/g, '<span class="ok">✔</span>').replace(/✘/g, '<span class="no">✘</span>');
      o += '<p class="ln">' + l + '</p>';
    }
    return o;
  }
  function answer(i) {
    var x = pool[V.pos];
    if (!x || picked !== null) return;
    picked = i;
    var id = qid(x), r = ST.q[id] || {c: 0, w: 0};
    if (i === x.a) r.c = (r.c || 0) + 1; else r.w = (r.w || 0) + 1;
    r.l = i === x.a ? 1 : 0;
    r.t = new Date().getTime();
    ST.q[id] = r;
    var d = today();
    if (!has(ST.days, d)) { ST.days.push(d); ST.days.sort(); }
    saveLocal();
    drawCard(); stats();
    queueSync();
  }
  function move(dlt) {
    var n = V.pos + dlt;
    if (n < 0 || n >= pool.length) return;
    V.pos = n; picked = null; saveView(); drawCard();
    window.scrollTo(0, $('practice').offsetTop - 8);
  }
  function toggleStar() {
    var x = pool[V.pos]; if (!x) return;
    var id = qid(x), r = ST.q[id] || {c: 0, w: 0};
    r.s = !r.s; r.t = new Date().getTime(); ST.q[id] = r; saveLocal();
    drawCard(); stats(); queueSync();
  }
  $('cBody').onclick = function (e) {
    var b = e.target;
    while (b && b !== this && b.tagName !== 'BUTTON' && b.tagName !== 'A') b = b.parentNode;
    if (!b || b === this || b.tagName === 'A') return;
    if (b.id === 'bNext') move(1);
    else if (b.id === 'bPrev') move(-1);
    else if (b.id === 'bStar') toggleStar();
    else if (b.getAttribute('data-i') !== null) answer(+b.getAttribute('data-i'));
  };

  // ---------- summary (also what goes to GitHub)
  function summary() {
    var s = {localDate: today(), firstDay: ST.days[0] || null, studyDays: ST.days.length, total: Q.length,
      attempted: 0, everCorrect: 0, answers: 0, correct: 0, wrongNow: 0, starred: 0, byYear: {}, byTopic: {}, wrong: []};
    for (var i = 0; i < Q.length; i++) {
      var x = Q[i], r = ST.q[qid(x)], tn = TNAME[x.t];
      var by = s.byYear[x.y] || (s.byYear[x.y] = {questions: 0, attempted: 0, everCorrect: 0, answers: 0, correct: 0});
      var bt = s.byTopic[tn] || (s.byTopic[tn] = {questions: 0, attempted: 0, everCorrect: 0, answers: 0, correct: 0});
      by.questions++; bt.questions++;
      if (!r) continue;
      if (r.s) s.starred++;
      var n = (r.c || 0) + (r.w || 0);
      if (!n) continue;
      s.attempted++; by.attempted++; bt.attempted++;
      s.answers += n; by.answers += n; bt.answers += n;
      s.correct += r.c || 0; by.correct += r.c || 0; bt.correct += r.c || 0;
      if (r.c) { s.everCorrect++; by.everCorrect++; bt.everCorrect++; }
      if (r.l === 0) { s.wrongNow++; s.wrong.push(qid(x)); }
    }
    return s;
  }
  function stats() {
    var s = summary();
    $('stats').innerHTML =
      '<div class="stat"><b>' + s.attempted + '<small style="font-size:15px;font-weight:normal"> / ' + s.total + '</small></b><span>做過的題目</span></div>' +
      '<div class="stat"><b class="g">' + pct(s.correct, s.answers) + '</b><span>累計正確率</span></div>' +
      '<div class="stat"><b>' + s.wrongNow + '</b><span>錯題待複習</span></div>' +
      '<div class="stat"><b>' + s.studyDays + '</b><span>練習天數</span></div>';
    return s;
  }
  function drawProgress() {
    var s = stats(), h = '';
    for (var i = 0; i < TOPICS.length; i++) {
      var t = s.byTopic[TOPICS[i][1]];
      if (!t) continue;
      var w = t.questions ? Math.round(t.everCorrect / t.questions * 100) : 0;
      h += '<div class="bar"><div class="h">' + TOPICS[i][1] + '<span>曾答對 ' + t.everCorrect + ' / ' + t.questions + ' 題・正確率 ' + pct(t.correct, t.answers) + '</span></div><div class="t"><i class="' + (w >= 80 ? 'hi' : '') + '" style="width:' + w + '%"></i></div></div>';
    }
    $('pTopic').innerHTML = h;
    h = '<tr><th>年度</th><th>題數</th><th>做過</th><th>曾答對</th><th>正確率</th></tr>';
    for (var y = 115; y >= 106; y--) {
      var b = s.byYear[y]; if (!b) continue;
      h += '<tr><td>' + y + ' 年</td><td>' + b.questions + '</td><td>' + b.attempted + '</td><td>' + b.everCorrect + '</td><td>' + pct(b.correct, b.answers) + '</td></tr>';
    }
    $('pYear').innerHTML = h;
    var msg = syncMsg || (noStore ? '這個瀏覽器不能存進度（可能是無痕模式），關掉頁面後紀錄會消失。' :
      '進度存在這台裝置的瀏覽器。到「同步」頁輸入同步金鑰，就會自動記到 GitHub 並在各裝置同步。');
    $('sync').innerHTML = esc(msg);
  }
  var resetArm = false;
  $('reset').onclick = function () {
    if (!resetArm) { resetArm = true; this.innerHTML = '再按一次確認清除'; return; }
    ST = {q: {}, days: []}; saveLocal(); resetArm = false; this.innerHTML = '清除這台裝置的作答紀錄';
    buildPool(false); drawCard(); drawProgress();
  };

  // ---------- backup code
  $('bMake').onclick = function () {
    var t = $('bText');
    t.value = JSON.stringify({app: 'faxue', q: ST.q, days: ST.days});
    t.focus(); t.select();
    try { t.setSelectionRange(0, t.value.length); } catch (e) {}
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    $('bMsg').innerHTML = ok ? '已複製進度碼。到另一台裝置貼上，按「匯入進度」。' : '進度碼已選取，請長按選「拷貝」，再到另一台裝置貼上。';
  };
  $('bLoad').onclick = function () {
    var v = null;
    try { v = JSON.parse($('bText').value); } catch (e) {}
    if (!v || !v.q || v.app !== 'faxue') { $('bMsg').innerHTML = '進度碼格式不對，請貼上完整的一整段。'; return; }
    var n = merge(v);
    saveLocal(); buildPool(true); drawCard(); stats(); queueSync(true);
    $('bMsg').innerHTML = '匯入完成，更新了 ' + n + ' 題的紀錄（兩邊合併，保留比較新的）。';
    $('bText').value = '';
  };
  function merge(v) {
    var n = 0;
    for (var k in v.q) if (v.q.hasOwnProperty(k)) {
      var a = ST.q[k], b = v.q[k];
      if (!a || (b.t || 0) > (a.t || 0)) { ST.q[k] = b; n++; }
    }
    var ds = v.days || [];
    for (var i = 0; i < ds.length; i++) if (!has(ST.days, ds[i])) ST.days.push(ds[i]);
    ST.days.sort();
    return n;
  }

  // ---------- claude.ai account sync (only inside claude.ai; old browsers never reach this)
  var db = null, uid = null, busy = false, again = false, timer = null, syncMsg = '';
  function queueSync(now) {
    ghLater(now ? 2000 : 15000);
    if (!db) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(push, now ? 10 : 1500);
  }
  function push() {
    if (!db) return;
    if (busy) { again = true; return; }
    busy = true;
    var s = summary();
    s.st = {q: ST.q, days: ST.days};
    db.doc('progress/' + uid).set(s).then(function () {
      busy = false; syncMsg = '進度已同步到你的 claude.ai 帳號，每天會自動整理到 GitHub（study 的 法學緒論/學習進度.md）。';
      if (again) { again = false; push(); }
    }, function () { busy = false; syncMsg = '這次同步沒有成功，紀錄仍存在這台裝置，下次作答會再試。'; });
  }
  function connect() {
    var c = window.claude;
    if (!c || !c.use || typeof Promise === 'undefined') return;
    Promise.all([c.use('db'), c.use('user')]).then(function (r) {
      var d = r[0], u = r[1];
      if (!d || !u) return null;
      return u.id().then(function (id) {
        if (!id) return null;
        return d.doc('progress/' + id).get().then(function (snap) {
          if (snap.metadata && snap.metadata.fromCache && !snap.exists) return;
          if (snap.exists) { var v = snap.data(); if (v && v.st) merge({q: v.st.q || {}, days: v.st.days || []}); }
          db = d; uid = id; saveLocal(); buildPool(true); drawCard(); stats(); push();
        });
      });
    })['catch'](function () {});
  }

  // ---------- GitHub sync: law-progress.json in the user's private repo.
  // Same key as the vocab page (same site => same localStorage), so one setup serves both.
  var GH_LS = 'gk-vocab-lite-gh';
  var GH = {token: '', repo: 'Yu-Rong-hub/gaokao-progress'};
  try { var g0 = JSON.parse(localStorage.getItem(GH_LS) || 'null'); if (g0 && g0.token) GH = g0; } catch (e) {}
  var GH_FILE = 'law-progress.json';
  var ghBusy = false, ghAgain = false, ghTimer = null;
  function hm() { var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function b64enc(str) { return window.btoa(unescape(encodeURIComponent(str))); }
  function b64dec(str) { return decodeURIComponent(escape(window.atob(str.replace(/\s/g, '')))); }
  function ghReq(method, body, cb) {
    var x = new XMLHttpRequest();
    var url = 'https://api.github.com/repos/' + GH.repo + '/contents/' + GH_FILE;
    if (method === 'GET') url += '?t=' + new Date().getTime();
    x.open(method, url, true);
    x.setRequestHeader('Authorization', 'token ' + GH.token);
    x.setRequestHeader('Accept', 'application/vnd.github+json');
    if (body) x.setRequestHeader('Content-Type', 'application/json');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var j = null; try { j = JSON.parse(x.responseText); } catch (e) {}
      cb(x.status, j);
    };
    x.send(body ? JSON.stringify(body) : null);
  }
  function ghSay(msg) { syncMsg = msg; $('ghState').innerHTML = esc(msg); if ($('progress').className !== 'hide') $('sync').innerHTML = esc(msg); }
  function ghLater(ms) {
    if (!GH.token) return;
    if (ghTimer) clearTimeout(ghTimer);
    ghTimer = setTimeout(function () { ghTimer = null; ghRun(0); }, ms || 15000);
  }
  function ghRun(tries) {
    if (!GH.token) return;
    if (ghBusy) { ghAgain = true; return; }
    ghBusy = true;
    function done(msg) { ghBusy = false; ghSay(msg); if (ghAgain) { ghAgain = false; ghLater(3000); } }
    ghReq('GET', null, function (st, j) {
      var sha = null, remote = null;
      if (st === 200 && j && j.content) {
        sha = j.sha;
        try { remote = JSON.parse(b64dec(j.content)); } catch (e) { remote = null; }
      } else if (st !== 404) {
        return done(st === 401 ? '同步失敗：金鑰不對或已過期，請到「同步」頁重新輸入。'
          : st === 403 ? '同步失敗：金鑰沒有寫入這個 repo 的權限。'
          : st === 0 ? '暫時連不上 GitHub（沒有網路？），紀錄先存在這台裝置，之後會自動補傳。'
          : '同步失敗（' + st + '），紀錄先存在這台裝置。');
      }
      var before = JSON.stringify(ST);
      if (remote && remote.q) merge({q: remote.q, days: remote.days || []});
      if (JSON.stringify(ST) !== before) { saveLocal(); buildPool(true); drawCard(); stats(); }
      if (remote && JSON.stringify({q: remote.q, days: remote.days}) === JSON.stringify({q: ST.q, days: ST.days}))
        return done('已同步 ' + hm() + '（GitHub 上已是最新）');
      var s = summary();
      var out = JSON.stringify({summary: {更新時間: today() + ' ' + hm(), 做過題數: s.attempted, 總題數: s.total,
        累計正確率: pct(s.correct, s.answers), 錯題待複習: s.wrongNow, 練習天數: s.studyDays, 依主題: s.byTopic, 依年度: s.byYear},
        q: ST.q, days: ST.days}, null, 1);
      var body = {message: '法學進度 ' + today() + ' ' + hm() + '：做過 ' + s.attempted + ' 題，正確率 ' + pct(s.correct, s.answers), content: b64enc(out)};
      if (sha) body.sha = sha;
      ghReq('PUT', body, function (st2) {
        if (st2 === 200 || st2 === 201) return done('已同步 ' + hm() + '（已記錄到 GitHub）');
        if ((st2 === 409 || st2 === 422) && tries < 2) { ghBusy = false; return ghRun(tries + 1); }
        done('上傳失敗（' + st2 + '），紀錄先存在這台裝置，之後會自動補傳。');
      });
    });
  }
  function drawGh() {
    $('ghToken').value = GH.token ? '••••••••' + GH.token.slice(-4) : '';
    $('ghRepo').value = GH.repo;
    $('ghOff').className = GH.token ? 'btn' : 'btn hide';
    if (!GH.token) ghSay('還沒開啟自動同步：紀錄只存在這台裝置。到「同步」頁輸入同步金鑰即可。');
  }
  $('ghSave').onclick = function () {
    var t = $('ghToken').value.replace(/\s/g, ''), r = $('ghRepo').value.replace(/\s/g, '').replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, '');
    if (t.indexOf('••') === 0) t = GH.token;
    if (!t || !/^[\w.-]+\/[\w.-]+$/.test(r)) { $('ghState').innerHTML = '請貼上金鑰，repo 格式是「帳號/名稱」。'; return; }
    GH = {token: t, repo: r};
    try { localStorage.setItem(GH_LS, JSON.stringify(GH)); } catch (e) {}
    drawGh(); ghSay('同步中…'); ghRun(0);
  };
  $('ghOff').onclick = function () {
    GH = {token: '', repo: GH.repo}; try { localStorage.removeItem(GH_LS); } catch (e) {}
    drawGh(); $('ghState').innerHTML = '已關閉這台裝置的自動同步（GitHub 上的紀錄不受影響；單字頁也一起關閉）。';
  };
  $('ghNow').onclick = function () { if (GH.token) { ghSay('同步中…'); ghRun(0); } };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && ghTimer) { clearTimeout(ghTimer); ghTimer = null; ghRun(0); }
    else if (!document.hidden) ghLater(500);
  });
  window.addEventListener('pagehide', function () { if (ghTimer) { clearTimeout(ghTimer); ghTimer = null; ghRun(0); } });
  setInterval(function () { if (!document.hidden) ghLater(500); }, 5 * 60 * 1000);

  // ---------- filters
  var tsel = '<option value="law">法學緒論（不含憲法）</option><option value="all">全部法學題（含憲法）</option>';
  for (var ti = 0; ti < TOPICS.length; ti++) tsel += '<option value="' + TOPICS[ti][0] + '">' + TOPICS[ti][1] + '</option>';
  $('fTopic').innerHTML = tsel;
  var ysel = '<option value="">全部年度</option>';
  for (var yy = 115; yy >= 106; yy--) ysel += '<option value="' + yy + '">' + yy + ' 年</option>';
  $('fYear').innerHTML = ysel;
  $('fTopic').value = V.topic; $('fYear').value = V.year; $('fOnly').value = V.only; $('fOrder').value = V.order;
  function onFilter() {
    V.topic = $('fTopic').value; V.year = $('fYear').value; V.only = $('fOnly').value;
    if ($('fOrder').value === 'rnd' && V.order !== 'rnd') V.seed = Math.floor(Math.random() * 233280);
    V.order = $('fOrder').value; V.pos = 0;
    saveView(); buildPool(false); drawCard();
  }
  $('fTopic').onchange = $('fYear').onchange = $('fOnly').onchange = $('fOrder').onchange = onFilter;

  // ---------- views
  var VIEWS = ['practice', 'progress', 'backup'];
  function route() {
    var h = (location.hash || '').replace('#', '');
    var view = has(VIEWS, h) ? h : 'practice';
    for (var i = 0; i < VIEWS.length; i++) $(VIEWS[i]).className = VIEWS[i] === view ? '' : 'hide';
    var as = $('nav').getElementsByTagName('a');
    for (var j = 0; j < as.length; j++) as[j].className = as[j].getAttribute('href') === '#' + view ? 'cur' : '';
    if (view === 'progress') drawProgress();
    if (view === 'practice') { buildPool(true); drawCard(); }
  }
  window.onhashchange = route;

  document.onkeydown = function (e) {
    e = e || window.event;
    var t = e.target || e.srcElement;
    if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if ($('practice').className === 'hide') return;
    var k = e.keyCode;
    var i = k >= 49 && k <= 52 ? k - 49 : k >= 65 && k <= 68 ? k - 65 : -1;
    if (i >= 0 && picked === null) answer(i);
    else if (k === 13 && picked !== null) { if (e.preventDefault) e.preventDefault(); move(1); }
    else if (k === 39) move(1);
    else if (k === 37) move(-1);
  };

  stats();
  route();
  drawGh(); if (GH.token) { ghSay('同步中…'); ghRun(0); }
  connect();
})();
