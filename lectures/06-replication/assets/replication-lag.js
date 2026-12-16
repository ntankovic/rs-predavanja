/* Leader-based replication: replication lag, read routing and synchronous followers (2026-12-09).
   Self-contained widget for the Lecture 06 slide "Simulator: vođa, sljedbenici i zaostajanje"; no libraries, no network.
   Usage: <div class="rl-widget"></div><script src="assets/replication-lag.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (shown in the footer): one leader (V) and two followers (S1, S2). The student saves a new version every
   4 s (1 s, 5 s, ..., 57 s) and reloads the page 0.5 s and 2.5 s later. Follower S1 applies a change 0.3 s after the leader,
   S2 after the chosen lag. Optionally S1 is down from 20 s to 40 s and catches up afterwards. Asynchronous mode:
   the leader confirms at once (5 ms). Synchronous mode: the leader waits for S1 (25 ms); while S1 is down, writes
   wait and count as not confirmed. Other users read every 0.25 s. Read routing: any replica (fixed-seed random
   among the replicas that are up), always the leader, or read-your-writes (the client remembers the version of its
   last write; a replica that is behind it sends the read to the leader). */
(function () {
  'use strict';

  const T_END = 60, LAG1 = 0.3, GAPS = [0.5, 2.5], DOWN = [20, 40];
  const LAGS = [0.2, 1, 5];
  const POLICIES = [['any', 'bilo koja replika'], ['leader', 'uvijek vođa'], ['ryw', 'čitaj vlastite upise']];
  const ROWS = ['Vođa', 'Sljedbenik 1', 'Sljedbenik 2'];

  const CSS = `
.rl-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:8px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.rl-widget *{box-sizing:border-box}
.rl-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rl-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.rl-lbl:first-child{margin-left:0}
.rl-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.rl-widget button:hover{background:#e7f3fb}
.rl-widget button.rl-on{background:#18344b;border-color:#18344b;color:#fff}
.rl-widget button:focus-visible,.rl-widget input:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.rl-check{display:flex;align-items:center;gap:5px;font-size:15px;white-space:nowrap;margin-left:6px}
.rl-check input{margin:0;accent-color:#3886ad}
.rl-svg{display:block;width:1026px;height:200px;background:#fff;border:1.2px solid #c6dbe8;border-radius:10px}
.rl-svg text{font-family:Arial,sans-serif}
.rl-res{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.rl-tile{padding:6px 12px;background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px;min-width:0}
.rl-tile small{display:block;font-size:14px;color:#546573}
.rl-tile b{display:block;font-size:22px;line-height:1.15;white-space:nowrap}
.rl-tile.rl-good{border-left-color:#3d7f4f;background:#f1f8f3}
.rl-tile.rl-bad{border-left-color:#b33e44;background:#fdf3f3}
.rl-tile.rl-warn{border-left-color:#b56a21;background:#fff6ea}
.rl-foot{font-size:13.5px;color:#546573}
`;

  function simulate(st) {
    const down = (t) => st.outage && t >= DOWN[0] && t < DOWN[1];
    const writes = [];
    for (let t = 1; t < T_END; t += 4) {
      const ok = !(st.sync && down(t));
      writes.push({ t, ok, v: 0 });
    }
    let v = 0;
    writes.forEach((w) => { if (w.ok) { v += 1; w.v = v; } });
    const applyAt = (w, r) => {
      if (r === 0) return w.t;
      const lag = r === 1 ? LAG1 : st.lag2;
      let a = w.t + lag;
      if (r === 1 && st.outage && a >= DOWN[0] && a < DOWN[1]) a = DOWN[1] + LAG1; // catch up after the outage
      return a;
    };
    const version = (r, t) => writes.reduce((m, w) => (w.ok && applyAt(w, r) <= t ? Math.max(m, w.v) : m), 0);
    const up = (r, t) => !(r === 1 && down(t));
    let seed = 20261209;
    const rand = () => { seed = (seed + 0x6D2B79F5) | 0; let z = Math.imul(seed ^ (seed >>> 15), 1 | seed); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    const route = (t, token) => {
      if (st.policy === 'leader') return { r: 0, redirected: false };
      const avail = [0, 1, 2].filter((r) => up(r, t));
      const r = avail[Math.floor(rand() * avail.length)];
      if (st.policy === 'ryw' && version(r, t) < token) return { r: 0, redirected: true, from: r };
      return { r, redirected: false };
    };
    const own = [];
    let token = 0;
    writes.forEach((w) => {
      if (w.ok) token = w.v;
      GAPS.forEach((g) => {
        const t = w.t + g;
        const rt = route(t, token);
        const got = version(rt.r, t);
        own.push({ t, r: rt.r, got, want: token, stale: got < token, redirected: rt.redirected, from: rt.from });
      });
    });
    let leaderReads = 0, total = 0;
    for (let t = 0.1; t < T_END; t += 0.25) {
      const rt = route(t, 0);
      total += 1;
      if (rt.r === 0) leaderReads += 1;
    }
    own.forEach((o) => { total += 1; if (o.r === 0) leaderReads += 1; });
    return { writes, own, leaderShare: leaderReads / total, failed: writes.filter((w) => !w.ok).length };
  }

  function init(root) {
    const st = { lag2: 1, policy: 'any', sync: false, outage: false };
    root.innerHTML = `
<div class="rl-row"><span class="rl-lbl">Zaostajanje sljedbenika 2:</span>${LAGS.map((l) => `<button type="button" data-lag="${l}">${String(l).replace('.', ',')} s</button>`).join('')}
 <span class="rl-lbl">Čitanje:</span>${POLICIES.map(([k, t]) => `<button type="button" data-policy="${k}">${t}</button>`).join('')}</div>
<div class="rl-row"><span class="rl-lbl">Replikacija:</span><button type="button" data-sync="0">asinkrona</button><button type="button" data-sync="1">sinkrona (čeka sljedbenika 1)</button>
 <label class="rl-check"><input type="checkbox" data-outage> sljedbenik 1 ispadne od 20. do 40. s</label></div>
<svg class="rl-svg" viewBox="0 0 1026 200" role="img" aria-label="Vremenska crta upisa i čitanja studentice po replikama"></svg>
<div class="rl-res">
 <div class="rl-tile" data-tile="stale"><small>osvježavanja koja ne vide svoju verziju</small><b>…</b></div>
 <div class="rl-tile" data-tile="failed"><small>upisi bez potvrde</small><b>…</b></div>
 <div class="rl-tile" data-tile="lat"><small>trajanje potvrde upisa</small><b>…</b></div>
 <div class="rl-tile" data-tile="load"><small>udio svih čitanja na vođi</small><b>…</b></div>
</div>
<div class="rl-foot">Model: studentica sprema novu verziju svake 4 s i osvježi stranicu 0,5 s i 2,5 s kasnije. Sljedbenik 1 kasni 0,3 s, sljedbenik 2 odabrano vrijeme. Asinkrono: potvrda za 5 ms; sinkrono: vođa čeka sljedbenika 1 (25 ms). Ostali korisnici čitaju svakih 0,25 s. „Čitaj vlastite upise”: klijent pamti verziju svog zadnjeg upisa; replika koja zaostaje šalje čitanje vođi.</div>`;
    const svg = root.querySelector('svg');
    const NS = 'http://www.w3.org/2000/svg';
    const el = (n, a, txt) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (txt !== undefined) e.textContent = txt; return e; };
    const X0 = 130, X1 = 1005, x = (t) => X0 + (X1 - X0) * t / T_END;
    const Y = [38, 92, 146];

    function draw() {
      const run = simulate(st);
      svg.replaceChildren();
      ROWS.forEach((lab, r) => {
        svg.appendChild(el('text', { x: 10, y: Y[r] + 5, 'font-size': 15, 'font-weight': 700, fill: '#18344b' }, lab));
        svg.appendChild(el('line', { x1: X0, y1: Y[r], x2: X1, y2: Y[r], stroke: '#c6dbe8', 'stroke-width': 2 }));
      });
      if (st.outage) {
        svg.appendChild(el('rect', { x: x(DOWN[0]), y: Y[1] - 15, width: x(DOWN[1]) - x(DOWN[0]), height: 30, fill: '#f6d6d8', opacity: 0.8 }));
        svg.appendChild(el('text', { x: (x(DOWN[0]) + x(DOWN[1])) / 2, y: Y[1] + 5, 'font-size': 13, 'font-weight': 700, fill: '#b33e44', 'text-anchor': 'middle' }, 'ispao'));
      }
      run.writes.forEach((w) => {
        if (w.ok) {
          svg.appendChild(el('rect', { x: x(w.t) - 9, y: Y[0] - 24, width: 18, height: 15, rx: 3, fill: '#3886ad' }));
          svg.appendChild(el('text', { x: x(w.t), y: Y[0] - 12, 'font-size': 11, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' }, `v${w.v}`));
        } else {
          svg.appendChild(el('text', { x: x(w.t), y: Y[0] - 11, 'font-size': 16, 'font-weight': 700, fill: '#b33e44', 'text-anchor': 'middle' }, '✕'));
        }
      });
      run.own.forEach((o) => {
        if (o.redirected) svg.appendChild(el('line', { x1: x(o.t), y1: Y[o.from === undefined ? 0 : o.from] , x2: x(o.t), y2: Y[0], stroke: '#b56a21', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }));
        svg.appendChild(el('circle', { cx: x(o.t), cy: Y[o.r], r: 6.5, fill: o.stale ? '#b33e44' : '#3d7f4f', stroke: '#fff', 'stroke-width': 1.5 }));
      });
      for (let t = 0; t <= T_END; t += 10) {
        svg.appendChild(el('line', { x1: x(t), y1: 166, x2: x(t), y2: 172, stroke: '#8a99a6', 'stroke-width': 1.5 }));
        svg.appendChild(el('text', { x: x(t), y: 186, 'font-size': 12.5, fill: '#546573', 'text-anchor': 'middle' }, `${t} s`));
      }
      const lg = [['#3886ad', 'upis potvrđen'], ['#3d7f4f', 'osvježavanje vidi svoju verziju'], ['#b33e44', 'vidi stariju (zastarjelo)']];
      lg.forEach(([c, t], i) => {
        svg.appendChild(el('circle', { cx: 140 + i * 230, cy: 194, r: 5, fill: c }));
        svg.appendChild(el('text', { x: 150 + i * 230, y: 198, 'font-size': 12.5, fill: '#546573' }, t));
      });
      if (st.policy === 'ryw') svg.appendChild(el('text', { x: 860, y: 198, 'font-size': 12.5, fill: '#b56a21' }, '- - preusmjereno vođi'));

      const stale = run.own.filter((o) => o.stale).length;
      tile('stale', `${stale} od ${run.own.length}`, stale ? 'rl-bad' : 'rl-good');
      tile('failed', String(run.failed), run.failed ? 'rl-bad' : 'rl-good');
      tile('lat', st.sync ? '25 ms' : '5 ms', st.sync ? 'rl-warn' : null);
      const share = Math.round(run.leaderShare * 100);
      tile('load', `${share} %`, share > 60 ? 'rl-warn' : null);
    }

    function tile(name, value, cls) {
      const t = root.querySelector(`[data-tile="${name}"]`);
      t.querySelector('b').textContent = value;
      t.classList.remove('rl-good', 'rl-bad', 'rl-warn');
      if (cls) t.classList.add(cls);
    }

    function sync() {
      root.querySelectorAll('[data-lag]').forEach((b) => b.classList.toggle('rl-on', Number(b.dataset.lag) === st.lag2));
      root.querySelectorAll('[data-policy]').forEach((b) => b.classList.toggle('rl-on', b.dataset.policy === st.policy));
      root.querySelectorAll('[data-sync]').forEach((b) => b.classList.toggle('rl-on', (b.dataset.sync === '1') === st.sync));
      root.querySelector('[data-outage]').checked = st.outage;
      draw();
    }

    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.lag) st.lag2 = Number(b.dataset.lag);
      if (b.dataset.policy) st.policy = b.dataset.policy;
      if (b.dataset.sync) st.sync = b.dataset.sync === '1';
      sync();
    });
    root.addEventListener('change', (e) => { if (e.target.matches('[data-outage]')) { st.outage = e.target.checked; sync(); } });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') e.stopPropagation(); });
    sync();
  }

  if (!document.getElementById('rl-style')) {
    const style = document.createElement('style');
    style.id = 'rl-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.rl-widget').forEach(init);
})();
