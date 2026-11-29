/* ===== extras.js : add AFTER script.js. Nothing else needs to change. ===== */
(() => {
  const D = document, root = D.documentElement;
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const set = (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} };

  /* ---- Intro sound: plays ONLY during the opening, nowhere else ---- */
  const T0 = performance.now();
  let ac = null, introDone = false, soundStarted = false, hint = null;
  const tone = (f1, f2, d, type, v, delay) => {
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * .25); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d);
  };
  const SOUND = [                      // [start second, from Hz, to Hz, length, type, volume]
    [.45, 140, 420, 1.6, 'sine', .07],     // lid opening
    [2.1, 880, 1320, .5, 'sine', .07],     // screen on
    [2.15, 1320, 1760, .6, 'sine', .04],
    [4.95, 300, 1100, .8, 'sine', .09],    // website opening
    [4.95, 200, 70, .14, 'square', .05]
  ];
  const playIntro = () => {
    if (soundStarted || introDone) return; soundStarted = true;
    if (hint) hint.remove();
    const el = (performance.now() - T0) / 1000;
    SOUND.forEach(s => { if (s[0] >= el - .05) tone(s[1], s[2], s[3], s[4], s[5], Math.max(0, s[0] - el)); });
  };
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'running') playIntro();
    else {                              // browser blocks sound until the first tap
      hint = D.createElement('div'); hint.className = 'sndhint'; hint.textContent = '🔊 Tap for sound';
      D.body.appendChild(hint);
      const go = () => ac.resume().then(playIntro);
      ['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, go, { once: true, passive: true }));
    }
  } catch (e) {}

  /* ---- 1. Laptop intro (automatic, no button) ---- */
  const OPEN_SITE_AT = 5000;           // ms: when the laptop zooms into the website
  const SIGNATURE = 'Rakesh Upreti';
  const fl = D.createElement('link');
  fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&display=swap';
  D.head.appendChild(fl);
  const pre = D.createElement('div');
  pre.id = 'pre';
  pre.innerHTML = `<div class="stage"><div class="lp">
    <div class="lid"><div class="scr"><div class="wall"></div>
      <div class="win"><small>DIGITAL MARKETER · SEO SPECIALIST</small><h2>Rakesh Upreti</h2><p>Digital Marketing Portfolio</p>
      <div class="tags"><span>SEO</span><span>Google Ads</span><span>Meta Ads</span><span>WordPress</span></div></div>
      <div class="sgw"><div class="sg">${SIGNATURE}</div><svg viewBox="0 0 200 14" preserveAspectRatio="none"><path pathLength="1" d="M4 9C50 2 120 12 196 4"/></svg></div>
    </div><div class="bk"><i></i></div></div>
    <div class="deck"><div class="kb"></div><div class="tp"></div></div></div></div>`;
  D.body.appendChild(pre);
  root.classList.add('ex-ready');
  Promise.race([
    D.fonts ? D.fonts.load('80px "Mrs Saint Delafield"') : Promise.resolve(),
    new Promise(r => setTimeout(r, 600))
  ]).then(() => pre.classList.add('go'));

  setTimeout(() => {
    pre.classList.add('zoom');
    setTimeout(() => {
      pre.classList.add('done'); introDone = true; if (hint) hint.remove();
      const b = D.getElementById('enter'); if (b) b.click();   // unlocks scroll + starts the site
      setTimeout(() => { pre.remove(); try { ac && ac.close(); } catch (e) {} }, 1200);
    }, 800);
  }, OPEN_SITE_AT);

  /* ---- 2. Theme toggle + dim slider ---- */
  const ctl = D.createElement('div');
  ctl.id = 'ctl'; ctl.className = 'glass';
  ctl.innerHTML = '<button id="thm" title="Dark / light mode">🌙</button><input id="dm" type="range" min="0" max="70" value="0" title="Make the site darker">';
  const dim = D.createElement('div'); dim.id = 'dim';
  D.body.append(ctl, dim);
  const thm = D.getElementById('thm'), dm = D.getElementById('dm');
  const paintTheme = () => thm.textContent = root.classList.contains('light') ? '☀️' : '🌙';
  if (get('th') === 'light') root.classList.add('light');
  thm.onclick = () => { root.classList.toggle('light'); set('th', root.classList.contains('light') ? 'light' : 'dark'); paintTheme(); };
  paintTheme();
  const dv = get('dim'); if (dv) dm.value = dv;
  const paintDim = () => { dim.style.opacity = dm.value / 100; set('dim', dm.value); };
  dm.oninput = paintDim; paintDim();

  /* ---- 3. Search button in the top bar (press / or Ctrl+K too) ---- */
  const navEl = D.querySelector('.nav nav');
  const sbtn = D.createElement('button'); sbtn.id = 'sbtn'; sbtn.title = 'Search (/)'; sbtn.textContent = '🔍';
  navEl.insertBefore(sbtn, navEl.querySelector('.btn'));
  const sr = D.createElement('div'); sr.id = 'srch';
  sr.innerHTML = '<div class="sbox glass"><input type="search" placeholder="Search skills, projects, tools, FAQ…"><ul></ul></div>';
  D.body.appendChild(sr);
  const inp = sr.querySelector('input'), ul = sr.querySelector('ul');
  const items = []; let shown = [], sel = 0;
  const build = () => {
    if (items.length) return;
    const secOf = el => { const s = el.closest('.sec'), e = s && s.querySelector('.eyebrow'); return e ? e.textContent.replace(/^\d+\s*·\s*/, '') : 'Home'; };
    D.querySelectorAll('.sec h2').forEach(h => items.push({ t: h.textContent.trim(), s: 'Section', el: h, k: h.textContent.toLowerCase() + ' ' + secOf(h).toLowerCase() }));
    D.querySelectorAll('.card,.ti,.fq').forEach(el => items.push({ t: el.querySelector('h3').textContent.trim(), s: secOf(el), el, k: el.textContent.toLowerCase() }));
    const m = [...D.querySelectorAll('#m1 span')];
    m.slice(0, m.length / 2).forEach(el => items.push({ t: el.textContent, s: 'Tools', el, k: el.textContent.toLowerCase() }));
    const c = D.getElementById('links');
    if (c) items.push({ t: 'Contact: email, phone, LinkedIn', s: 'Contact', el: c, k: ('contact email phone linkedin hire ' + c.textContent).toLowerCase() });
  };
  const render = () => {
    const terms = inp.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    shown = (terms.length ? items.filter(i => terms.every(w => i.k.includes(w))) : items.filter(i => i.s === 'Section')).slice(0, 8);
    sel = 0;
    ul.innerHTML = shown.length ? shown.map((i, n) => `<li class="${n ? '' : 'sel'}" data-n="${n}"><span>${i.t}</span><small>${i.s}</small></li>`).join('') : '<div class="none">No results. Try SEO, Google Ads, WordPress…</div>';
  };
  const openS = () => { build(); sr.classList.add('on'); inp.value = ''; render(); setTimeout(() => inp.focus(), 30); };
  const closeS = () => sr.classList.remove('on');
  const go = i => {
    if (!i) return; closeS();
    i.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    i.el.classList.add('hit'); setTimeout(() => i.el.classList.remove('hit'), 2000);
  };
  const mark = () => ul.querySelectorAll('li').forEach((li, n) => li.classList.toggle('sel', n === sel));
  sbtn.onclick = openS;
  sr.addEventListener('click', e => { if (e.target === sr) closeS(); const li = e.target.closest('li'); if (li) go(shown[+li.dataset.n]); });
  inp.addEventListener('input', render);
  addEventListener('keydown', e => {
    const on = sr.classList.contains('on');
    if (!on && (e.key === '/' || (e.key === 'k' && (e.ctrlKey || e.metaKey))) && !/INPUT|TEXTAREA/.test(D.activeElement.tagName)) { e.preventDefault(); openS(); }
    else if (on && e.key === 'Escape') closeS();
    else if (on && e.key === 'Enter') go(shown[sel]);
    else if (on && e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, shown.length - 1); mark(); }
    else if (on && e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); mark(); }
  });

  /* ---- 4. Computer mouse: moves ONLY while the page scrolls ---- */
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const holder = D.createElement('div');
  holder.innerHTML = `<svg id="cord"><path d="" fill="none" stroke="#7d82a3" stroke-width="3" stroke-linecap="round"/></svg>
  <div id="rat"><svg viewBox="0 0 40 70"><defs>
    <linearGradient id="mb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfbff"/><stop offset="1" stop-color="#aab0cf"/></linearGradient>
    <linearGradient id="mw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b82ff"/><stop offset="1" stop-color="#5b3fe0"/></linearGradient></defs>
    <rect x="16.5" y="0" width="7" height="6" rx="1.5" fill="#4a4e70"/>
    <path d="M20 4C10 4 5 13 4 26L3 50C3 63 10 69 20 69S37 63 37 50L36 26C35 13 30 4 20 4z" fill="url(#mb)" stroke="#6a6f94" stroke-width="1.3"/>
    <path d="M20 4v28" stroke="#7a7fa3" stroke-width="1.2" fill="none"/>
    <path d="M4.2 32Q20 38 35.8 32" stroke="#7a7fa3" stroke-width="1.2" fill="none"/>
    <rect x="17.8" y="14" width="4.4" height="12" rx="2.2" fill="url(#mw)"/>
    <rect x="1.6" y="38" width="3" height="9" rx="1.5" fill="#8a8fb0"/>
    <ellipse cx="14" cy="52" rx="9" ry="12" fill="#fff" opacity=".32"/></svg></div>`;
  const cord = holder.querySelector('#cord path'), rat = holder.querySelector('#rat');
  while (holder.firstChild) D.body.appendChild(holder.firstChild);
  const spot = () => ({
    x: innerWidth * (.5 + .38 * Math.sin(scrollY / 380 + 1.2)),
    y: innerHeight * (.55 + .28 * Math.sin(scrollY / 260 + 1))
  });
  let t = spot(), x = t.x, y = t.y, tilt = 0, idle;
  const ripple = () => {
    const r = D.createElement('div'); r.className = 'rip'; r.style.left = x + 'px'; r.style.top = y + 'px';
    D.body.appendChild(r); setTimeout(() => r.remove(), 750);
  };
  addEventListener('scroll', () => { t = spot(); clearTimeout(idle); idle = setTimeout(ripple, 260); }, { passive: true });
  addEventListener('resize', () => { t = spot(); });
  (function loop() {
    const dx = t.x - x, dy = t.y - y;
    x += dx * .07; y += dy * .07;
    tilt += (Math.max(-14, Math.min(14, dx * .12)) - tilt) * .12;
    const r = tilt / 57.3, h = rat.offsetHeight / 2;
    rat.style.transform = `translate(${x - rat.offsetWidth / 2}px,${y - h}px) rotate(${tilt}deg)`;
    const nx = x + Math.sin(r) * h, ny = y - Math.cos(r) * h, ax = innerWidth / 2, ay = -40;
    cord.setAttribute('d', `M${ax} ${ay} C${ax} ${ay + (ny - ay) * .55} ${nx} ${ny - (ny - ay) * .3} ${nx} ${ny}`);
    requestAnimationFrame(loop);
  })();
})();
