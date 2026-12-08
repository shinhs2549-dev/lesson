/* 사이트 공용 시계·타이머
 * - 페이지에 <span data-ct-slot="timer|clock|both" data-ct-theme="light|dark"></span> 자리가 있으면 그 자리에 버튼을 넣음
 *   (index.html: 첫 화면 머리말과 PDF 뷰어 위쪽 막대)
 * - 자리가 하나도 없는 페이지에서는 오른쪽 아래에 떠 있는 버튼으로 보여 줌
 * - 오래된 칠판 브라우저에서도 돌도록 ES5 문법만 사용
 */
(function(){
  if (window.ClockTimer) return;

  var CSS = ''
  + ':root{--ct-panel:#fffdf8;--ct-line:#e2ddd2;--ct-ink:#1d2a33;--ct-muted:#55636d;--ct-chip:#f4f1ea;--ct-accent:#1f6f5c;--ct-warn:#d9572b;--ct-font:"Pretendard Variable",Pretendard,"Malgun Gothic","Apple SD Gothic Neo",sans-serif}'
  + '.ct-slot{display:inline-flex;align-items:stretch;gap:8px;vertical-align:middle}'
  + '.ct-btn{font-family:var(--ct-font);font-weight:800;font-variant-numeric:tabular-nums;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;line-height:1}'
  /* 밝은 자리 (첫 화면 머리말) */
  + '.ct-light .ct-btn{border:2px solid var(--ct-line);background:var(--ct-panel);color:var(--ct-ink);border-radius:12px;padding:12px 18px;font-size:20px}'
  /* 어두운 자리 (PDF 뷰어 막대) */
  + '.ct-dark .ct-btn{border:0;background:#2f373c;color:#e9eef0;border-radius:12px;height:52px;padding:0 16px;font-size:19px}'
  + '.ct-btn.run{background:var(--ct-accent)!important;border-color:var(--ct-accent)!important;color:#fff!important}'
  + '.ct-btn.warn{background:var(--ct-warn)!important;border-color:var(--ct-warn)!important;color:#fff!important}'
  + '.ct-btn.done{background:#c62828!important;border-color:#c62828!important;color:#fff!important;-webkit-animation:ctBlink 1s steps(2) infinite;animation:ctBlink 1s steps(2) infinite}'
  + '@-webkit-keyframes ctBlink{50%{opacity:.45}}@keyframes ctBlink{50%{opacity:.45}}'
  /* 자리가 없는 페이지: 오른쪽 아래 */
  + '.ct-float{position:fixed;right:12px;bottom:12px;z-index:40;box-shadow:0 4px 16px rgba(0,0,0,.15);border-radius:12px}'
  + '.ct-float .ct-btn{border:1.5px solid var(--ct-line);background:var(--ct-panel);color:var(--ct-ink);border-radius:12px;padding:9px 14px;font-size:16px}'
  /* 설정 창 */
  + '.ct-panel{position:fixed;z-index:61;width:330px;max-width:94vw;background:var(--ct-panel);border:1.5px solid var(--ct-line);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.25);padding:16px;font-family:var(--ct-font);color:var(--ct-ink);box-sizing:border-box}'
  + '.ct-panel>*+*{margin-top:12px}'
  + '.ct-big{font-weight:800;font-size:56px;line-height:1;text-align:center;font-variant-numeric:tabular-nums}'
  + '.ct-big.warn{color:var(--ct-warn)}.ct-big.done{color:#c62828}'
  + '.ct-sub{text-align:center;color:var(--ct-muted);font-size:14px;margin-top:6px!important}'
  + '.ct-row{display:flex;flex-wrap:wrap;justify-content:center;margin-left:-3px;margin-right:-3px}'
  + '.ct-row button{margin:3px;border:1.5px solid var(--ct-line);background:var(--ct-chip);color:var(--ct-ink);border-radius:10px;padding:9px 12px;font-weight:700;font-size:15px;font-family:var(--ct-font);cursor:pointer}'
  + '.ct-row button.on{background:var(--ct-accent);border-color:var(--ct-accent);color:#fff}'
  + '.ct-row .ct-main{flex:1;padding:13px;font-size:17px;background:var(--ct-accent);border-color:var(--ct-accent);color:#fff}'
  /* 크게 띄우기 */
  + '.ct-full{position:fixed;top:0;right:0;bottom:0;left:0;z-index:70;background:#0f1a22;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--ct-font);padding:16px;box-sizing:border-box}'
  + '.ct-full>*+*{margin-top:2vh}'
  + '.ct-full .f-clock{font-size:3vw;opacity:.75;font-variant-numeric:tabular-nums}'
  + '.ct-full .f-time{font-weight:800;font-size:24vw;line-height:1;font-variant-numeric:tabular-nums}'
  + '.ct-full .f-time.warn{color:#ffb347}.ct-full .f-time.done{color:#ff6b5c;-webkit-animation:ctBlink 1s steps(2) infinite;animation:ctBlink 1s steps(2) infinite}'
  + '.ct-full .f-msg{font-size:3.4vw;font-weight:800;min-height:1.3em}'
  + '.ct-full .f-bar{width:86vw;max-width:900px;height:14px;border-radius:7px;background:rgba(255,255,255,.15);overflow:hidden}'
  + '.ct-full .f-bar i{display:block;height:100%;background:#4cc27e;transition:width 1s linear}'
  + '.ct-full .f-btns{display:flex;flex-wrap:wrap;justify-content:center}'
  + '.ct-full .f-btns button{margin:5px;border:0;border-radius:12px;padding:14px 24px;font-size:20px;font-weight:800;background:rgba(255,255,255,.14);color:#fff;font-family:var(--ct-font);cursor:pointer}'
  + '.ct-full .f-btns button.pri{background:#4cc27e;color:#0f1a22}'
  + '.ct-panel[hidden],.ct-full[hidden],.ct-full [hidden]{display:none!important}'
  + '@media (max-width:760px){.ct-dark .ct-clockbtn{display:none}.ct-full .f-clock{font-size:20px}.ct-full .f-msg{font-size:22px}}';

  var PANEL = ''
  + '<div class="ct-big" id="ctBig">10:00</div>'
  + '<div class="ct-sub" id="ctSub">시간을 고르고 시작하세요</div>'
  + '<div class="ct-row" id="ctPresets"></div>'
  + '<div class="ct-row"><button type="button" data-adj="-60">−1분</button><button type="button" data-adj="-10">−10초</button><button type="button" data-adj="10">+10초</button><button type="button" data-adj="60">+1분</button></div>'
  + '<div class="ct-row"><button type="button" class="ct-main" id="ctGo">▶ 시작</button><button type="button" id="ctReset">초기화</button></div>'
  + '<div class="ct-row"><button type="button" id="ctFullBtn">⛶ 칠판에 크게 띄우기</button><button type="button" id="ctSound">🔔 종료음 켬</button></div>';
  var FULL = ''
  + '<div class="f-clock" id="ctFClock"></div>'
  + '<div class="f-time" id="ctFTime">10:00</div>'
  + '<div class="f-bar" id="ctFBarBox"><i id="ctFBar"></i></div>'
  + '<div class="f-msg" id="ctFMsg"></div>'
  + '<div class="f-btns"><button type="button" class="pri" id="ctFGo">▶ 시작</button><button type="button" id="ctFReset">초기화</button><button type="button" id="ctFClose">작게 보기 (Esc)</button></div>';

  var TKEY = 'siteTimer:v1', PRESETS = [3,5,10,15,20,30], DAYS = ['일','월','화','수','목','금','토'];
  var T = { dur:600, end:0, left:600, sound:true };
  try { var saved = JSON.parse(localStorage.getItem(TKEY)); if (saved && saved.dur) { for (var k in saved) T[k] = saved[k]; } } catch(e){}
  function save(){ try { localStorage.setItem(TKEY, JSON.stringify(T)); } catch(e){} }
  var rang = false, fullMode = 'timer', actx = null, panel, full, slots = [];

  function $(id){ return document.getElementById(id); }
  function two(n){ return (n<10?'0':'') + n; }
  function running(){ return T.end > 0; }
  function remain(){ return running() ? Math.max(0, Math.ceil((T.end - Date.now())/1000)) : T.left; }
  function fmt(s){ s = Math.max(0, s); var h = Math.floor(s/3600), m = Math.floor(s%3600/60), x = s%60;
    return (h ? h + ':' + two(m) : m) + ':' + two(x); }
  function hhmm(d){ return two(d.getHours()) + ':' + two(d.getMinutes()); }

  /* 종료음 */
  function unlockAudio(){ try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch(e){} }
  function chime(){
    if (!T.sound || !actx) return;
    try {
      [0, 0.45, 0.9].forEach(function(t, i){
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine'; o.frequency.value = i === 2 ? 1046 : 880;
        g.gain.setValueAtTime(0.0001, actx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.35, actx.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t + 0.4);
        o.connect(g); g.connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + 0.42);
      });
    } catch(e){}
  }

  /* 조작 */
  function start(){ unlockAudio(); if (running()) return; if (remain() <= 0) T.left = T.dur; T.end = Date.now() + T.left*1000; rang = false; save(); draw(); }
  function pause(){ if (!running()) return; T.left = remain(); T.end = 0; save(); draw(); }
  function toggle(){ if (running()) pause(); else start(); }
  function reset(){ T.end = 0; T.left = T.dur; rang = false; save(); draw(); }
  function setDur(sec){ sec = Math.max(10, Math.min(3*3600, sec)); T.dur = sec; if (!running()) T.left = sec; rang = false; save(); draw(); }
  function adjust(d){
    if (running()) { T.end = Math.max(Date.now() + 1000, T.end + d*1000); T.dur = Math.max(T.dur, remain()); }
    else { T.left = Math.max(10, Math.min(3*3600, T.left + d)); T.dur = T.left; }
    rang = false; save(); draw();
  }

  /* 버튼 자리 만들기 */
  function buildSlot(el, floating){
    var kind = el.getAttribute('data-ct-slot') || 'both';
    el.className += ' ct-slot ' + (floating ? 'ct-float' : (el.getAttribute('data-ct-theme') === 'dark' ? 'ct-dark' : 'ct-light'));
    var html = '';
    if (kind !== 'timer') html += '<button type="button" class="ct-btn ct-clockbtn" title="시계 크게 보기">🕐 <span class="ct-clocktxt">--:--</span></button>';
    if (kind !== 'clock') html += '<button type="button" class="ct-btn ct-timerbtn" title="타이머">⏱ <span class="ct-timertxt">타이머</span></button>';
    el.innerHTML = html;
    var c = el.querySelector('.ct-clockbtn'), t = el.querySelector('.ct-timerbtn');
    if (c) c.addEventListener('click', function(){ openFull('clock'); });
    if (t) t.addEventListener('click', function(e){ e.stopPropagation(); togglePanel(t); });
    slots.push(el);
  }
  function togglePanel(anchor){
    if (!panel.hidden) { panel.hidden = true; return; }
    panel.hidden = false; draw();
    var r = anchor.getBoundingClientRect(), pw = panel.offsetWidth, ph = panel.offsetHeight;
    var vw = window.innerWidth, vh = window.innerHeight;
    var left = Math.min(Math.max(8, r.right - pw), vw - pw - 8);
    var top = (r.bottom + 8 + ph <= vh) ? r.bottom + 8 : Math.max(8, r.top - ph - 8);
    panel.style.left = left + 'px'; panel.style.top = top + 'px';
  }

  /* 화면 갱신 */
  function draw(){
    var now = new Date(), r = remain(), run = running(), done = r <= 0 && (run || T.left === 0);
    var warn = !done && r <= 60 && (run || r < T.dur), i, els;
    els = document.querySelectorAll('.ct-clocktxt'); for (i = 0; i < els.length; i++) els[i].textContent = hhmm(now);
    els = document.querySelectorAll('.ct-timerbtn');
    for (i = 0; i < els.length; i++) {
      var b = els[i], txt = b.querySelector('.ct-timertxt');
      b.classList.remove('run'); b.classList.remove('warn'); b.classList.remove('done');
      if (done) { b.classList.add('done'); txt.textContent = '시간 끝!'; }
      else if (run) { b.classList.add(warn ? 'warn' : 'run'); txt.textContent = fmt(r); }
      else if (r < T.dur) txt.textContent = fmt(r) + ' ⏸';
      else txt.textContent = '타이머';
    }
    if (!panel.hidden) {
      var big = $('ctBig'); big.textContent = fmt(r); big.className = 'ct-big' + (done ? ' done' : warn ? ' warn' : '');
      $('ctSub').textContent = done ? '시간이 끝났어요' : run ? (fmt(T.dur) + ' 중 진행 중') : (r < T.dur ? '일시정지' : '시간을 고르고 시작하세요');
      $('ctGo').textContent = run ? '⏸ 일시정지' : (r < T.dur && r > 0 ? '▶ 이어서' : '▶ 시작');
      els = document.querySelectorAll('#ctPresets button');
      for (i = 0; i < els.length; i++) els[i].classList.toggle('on', +els[i].getAttribute('data-min')*60 === T.dur);
      $('ctSound').textContent = T.sound ? '🔔 종료음 켬' : '🔕 종료음 끔'; $('ctSound').classList.toggle('on', T.sound);
    }
    if (!full.hidden) {
      var date = (now.getMonth()+1) + '월 ' + now.getDate() + '일 ' + DAYS[now.getDay()] + '요일';
      if (fullMode === 'clock') {
        $('ctFTime').textContent = hhmm(now); $('ctFTime').className = 'f-time';
        $('ctFClock').textContent = date; $('ctFMsg').textContent = '';
        $('ctFBarBox').hidden = true; $('ctFGo').hidden = true; $('ctFReset').hidden = true;
      } else {
        $('ctFClock').textContent = date + ' · ' + hhmm(now);
        $('ctFTime').textContent = fmt(r); $('ctFTime').className = 'f-time' + (done ? ' done' : warn ? ' warn' : '');
        $('ctFBarBox').hidden = false; $('ctFBar').style.width = (T.dur ? r/T.dur*100 : 0) + '%';
        $('ctFMsg').textContent = done ? '⏰ 시간 끝! 펜을 내려놓으세요' : run ? '집중해서 풀어 봐요' : '';
        $('ctFGo').hidden = false; $('ctFReset').hidden = false;
        $('ctFGo').textContent = run ? '⏸ 일시정지' : (r < T.dur && r > 0 ? '▶ 이어서' : '▶ 시작');
      }
    }
    if (run && r <= 0) { T.end = 0; T.left = 0; save(); if (!rang) { rang = true; chime(); setTimeout(chime, 1600); } }
  }
  function openFull(mode){ fullMode = mode; full.hidden = false; panel.hidden = true; draw(); }
  function closeFull(){ full.hidden = true; }

  function init(){
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    panel = document.createElement('div'); panel.className = 'ct-panel'; panel.hidden = true; panel.innerHTML = PANEL; document.body.appendChild(panel);
    full = document.createElement('div'); full.className = 'ct-full'; full.hidden = true; full.innerHTML = FULL; document.body.appendChild(full);
    $('ctPresets').innerHTML = PRESETS.map(function(m){ return '<button type="button" data-min="' + m + '">' + m + '분</button>'; }).join('');

    var found = document.querySelectorAll('[data-ct-slot]');
    for (var i = 0; i < found.length; i++) buildSlot(found[i], false);
    if (!found.length) {   // 자리가 없는 페이지 → 오른쪽 아래
      var f = document.createElement('div'); f.setAttribute('data-ct-slot', 'both'); document.body.appendChild(f); buildSlot(f, true);
      document.body.style.paddingBottom = '72px';
    }

    $('ctPresets').addEventListener('click', function(e){ var x = e.target.closest('button'); if (x) setDur(+x.getAttribute('data-min')*60); });
    var adj = panel.querySelectorAll('[data-adj]');
    for (var j = 0; j < adj.length; j++) (function(x){ x.addEventListener('click', function(){ adjust(+x.getAttribute('data-adj')); }); })(adj[j]);
    $('ctGo').addEventListener('click', toggle);
    $('ctReset').addEventListener('click', reset);
    $('ctSound').addEventListener('click', function(){ T.sound = !T.sound; if (T.sound) unlockAudio(); save(); draw(); });
    $('ctFullBtn').addEventListener('click', function(){ openFull('timer'); });
    $('ctFGo').addEventListener('click', toggle);
    $('ctFReset').addEventListener('click', reset);
    $('ctFClose').addEventListener('click', closeFull);
    full.addEventListener('click', function(e){ if (fullMode === 'clock' && e.target === full) closeFull(); });
    document.addEventListener('click', function(e){ if (!panel.hidden && !e.target.closest('.ct-panel,.ct-timerbtn')) panel.hidden = true; });
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape') { if (!full.hidden) { closeFull(); e.stopImmediatePropagation(); } else if (!panel.hidden) { panel.hidden = true; e.stopImmediatePropagation(); } }
    }, true);
    window.addEventListener('resize', function(){ panel.hidden = true; });
    document.addEventListener('pointerdown', unlockAudio);

    draw(); setInterval(draw, 250);
  }

  window.ClockTimer = { openFull: function(m){ openFull(m || 'timer'); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
