/* Partitioned log with a consumer group: lag, idle consumers and per-team ordering (2026-12-10).
   Self-contained widget for the Lecture 10 slide "Simulator: particije i grupa potrošača"; no libraries, no network.
   Usage: <div class="st-widget"></div><script src="assets/stream.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (after the Kafka introduction and design docs; shown in the footer): 60 simulated seconds. A producer
   appends events of 20 teams (each team numbers its events 1, 2, 3, ...) to P partitions, chosen by team key or
   at random. Partitions are assigned round-robin to the consumers of one group; each partition has exactly one
   consumer, so extra consumers stay idle. Each consumer processes 5 events/s, taking its partitions in turn.
   An order violation is counted when a team's event is processed after a later event of the same team.
   Pseudo-random with a fixed seed. */
(function () {
  'use strict';

  const CSS = `
.st-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:9px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.st-widget *{box-sizing:border-box}
.st-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.st-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.st-lbl:first-child{margin-left:0}
.st-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.st-widget button:hover{background:#e7f3fb}
.st-widget button.st-on{background:#18344b;border-color:#18344b;color:#fff}
.st-widget button.st-act{background:#3886ad;border-color:#3886ad;color:#fff;font-weight:700}
.st-widget button:disabled{opacity:.35;cursor:default}
.st-widget button:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.st-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.st-tile{background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px;padding:6px 12px}
.st-tile small{display:block;font-size:14px;color:#546573}
.st-tile b{font-size:24px}
.st-tile.st-bad{border-left-color:#b33e44}.st-tile.st-warn{border-left-color:#b56a21}
.st-parts{display:grid;gap:5px;min-height:150px;align-content:start}
.st-part{display:grid;grid-template-columns:44px 150px 1fr 90px;align-items:center;gap:8px;font-size:15px}
.st-part b{font-size:16px}
.st-bar{height:20px;background:#eef5fa;border:1px solid #c6dbe8;border-radius:6px;overflow:hidden}
.st-bar i{display:block;height:100%;background:#3886ad}
.st-bar i.st-hot{background:#b56a21}
.st-cons{font-size:14.5px;color:#546573}
.st-foot{font-size:13.5px;color:#546573}
`;

  const TEAMS = 20, CAP = 5, DT = 0.1, END = 60;

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  function sim(st) {
    const rand = rng(11);
    const parts = Array.from({ length: st.parts }, () => []);
    const owner = parts.map((_, i) => i % st.cons);
    const mine = Array.from({ length: st.cons }, (_, c) => parts.map((_, i) => i).filter((i) => owner[i] === c));
    const nextSeq = new Array(TEAMS).fill(1), lastDone = new Array(TEAMS).fill(0);
    const budget = new Array(st.cons).fill(0), turn = new Array(st.cons).fill(0);
    const s = { t: 0, acc: 0, done: 0, bad: 0, parts, owner, mine, maxLag: 0 };
    s.step = () => {
      s.acc += st.rate * DT;
      while (s.acc >= 1) {
        s.acc -= 1;
        const team = Math.floor(rand() * TEAMS);
        const p = st.byKey ? team % st.parts : Math.floor(rand() * st.parts);
        parts[p].push([team, nextSeq[team]]); nextSeq[team] += 1;
      }
      for (let c = 0; c < st.cons; c += 1) {
        if (!mine[c].length) continue;
        budget[c] = Math.min(budget[c] + CAP * DT, 2);
        while (budget[c] >= 1) {
          let p = -1;
          for (let k = 0; k < mine[c].length; k += 1) {
            const q = mine[c][(turn[c] + k) % mine[c].length];
            if (parts[q].length) { p = q; turn[c] = (turn[c] + k + 1) % mine[c].length; break; }
          }
          if (p < 0) break;
          budget[c] -= 1;
          const [team, seq] = parts[p].shift();
          if (seq < lastDone[team]) s.bad += 1; else lastDone[team] = seq;
          s.done += 1;
        }
      }
      s.t += DT;
      s.maxLag = Math.max(s.maxLag, ...parts.map((q) => q.length));
    };
    return s;
  }

  function init(root) {
    const st = { parts: 2, cons: 2, byKey: true, rate: 8 };
    const opt = (key, vals) => vals.map(([v, t]) => `<button type="button" data-${key}="${v}">${t}</button>`).join('');
    root.innerHTML = `
<div class="st-row"><span class="st-lbl">Particije:</span>${opt('parts', [[1, '1'], [2, '2'], [4, '4']])}
 <span class="st-lbl">Potrošači u grupi:</span>${opt('cons', [[1, '1'], [2, '2'], [3, '3'], [4, '4']])}</div>
<div class="st-row"><span class="st-lbl">Ključ:</span>${opt('key', [[1, 'tim'], [0, 'nasumično']])}
 <span class="st-lbl">Proizvođač:</span>${opt('rate', [[8, '8 događaja/s'], [14, '14 događaja/s']])}
 <button type="button" class="st-act" data-run>Pokreni 60 s ▶</button></div>
<div class="st-tiles">
 <div class="st-tile"><small>vrijeme</small><b data-t="t"></b></div>
 <div class="st-tile"><small>obrađeno</small><b data-t="done"></b></div>
 <div class="st-tile st-warn"><small>zaostatak (neobrađeno)</small><b data-t="lag"></b></div>
 <div class="st-tile st-bad"><small>događaji tima izvan redoslijeda</small><b data-t="bad"></b></div></div>
<div class="st-parts"></div>
<div class="st-cons" data-idle></div>
<div class="st-foot">Model: 60 s; proizvođač upisuje događaje 20 timova (svaki tim ih numerira 1, 2, 3…). Particija se bira ključem tima ili nasumično. Svaku particiju čita točno jedan potrošač grupe; potrošač obradi 5 događaja/s i redom uzima svoje particije. Prema dokumentaciji Kafke.</div>`;
    let s = sim(st), timer = null;
    function draw() {
      const lag = s.parts.reduce((a, q) => a + q.length, 0);
      const set = (k, v) => { root.querySelector(`[data-t="${k}"]`).textContent = v; };
      set('t', `${Math.round(s.t)} s`); set('done', s.done); set('lag', lag); set('bad', s.bad);
      const scale = Math.max(40, s.maxLag);
      root.querySelector('.st-parts').innerHTML = s.parts.map((q, i) => `<div class="st-part"><b>P${i}</b><span>potrošač ${s.owner[i] + 1}</span>
<div class="st-bar"><i class="${q.length > 20 ? 'st-hot' : ''}" style="width:${Math.min(100, (q.length / scale) * 100)}%"></i></div><span>čeka: ${q.length}</span></div>`).join('');
      const idle = s.mine.map((m, c) => (m.length ? null : c + 1)).filter(Boolean);
      const cap = s.mine.filter((m) => m.length).length * CAP;
      root.querySelector('[data-idle]').textContent = `Kapacitet grupe: ${cap} događaja/s za ${st.rate} događaja/s.` + (idle.length ? ` Bez particije, ne radi: potrošač ${idle.join(', ')}.` : '');
      root.querySelectorAll('[data-parts]').forEach((b) => b.classList.toggle('st-on', Number(b.dataset.parts) === st.parts));
      root.querySelectorAll('[data-cons]').forEach((b) => b.classList.toggle('st-on', Number(b.dataset.cons) === st.cons));
      root.querySelectorAll('[data-key]').forEach((b) => b.classList.toggle('st-on', (b.dataset.key === '1') === st.byKey));
      root.querySelectorAll('[data-rate]').forEach((b) => b.classList.toggle('st-on', Number(b.dataset.rate) === st.rate));
      root.querySelector('[data-run]').textContent = timer ? 'Zaustavi ■' : 'Pokreni 60 s ▶';
    }
    const stop = () => { clearInterval(timer); timer = null; };
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.run !== undefined) {
        if (timer) stop();
        else {
          if (s.t >= END - 1e-9) s = sim(st);
          timer = setInterval(() => { for (let k = 0; k < 5 && s.t < END - 1e-9; k += 1) s.step(); if (s.t >= END - 1e-9) stop(); draw(); }, 50);
        }
      } else {
        stop();
        if (b.dataset.parts) st.parts = Number(b.dataset.parts);
        if (b.dataset.cons) st.cons = Number(b.dataset.cons);
        if (b.dataset.key) st.byKey = b.dataset.key === '1';
        if (b.dataset.rate) st.rate = Number(b.dataset.rate);
        s = sim(st);
      }
      draw();
    });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'BUTTON') e.stopPropagation(); });
    draw();
  }

  if (!document.getElementById('st-style')) {
    const style = document.createElement('style');
    style.id = 'st-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.st-widget').forEach(init);
})();
