/* Circuit breaker in front of a failing dependency: worker pool, timeouts and fail-fast (2026-12-09).
   Self-contained widget for the Lecture 08 slide "Simulator: prekidač"; no libraries, no network.
   Usage: <div class="cb-widget"></div><script src="assets/breaker.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (shown in the footer): 60 s, 10 submissions per second, each handled by one of 8 portal workers.
   Each submission calls the plagiarism service: 0.2 s when it works; between 15 s and 40 s it does not answer
   and the call ends with a 3 s timeout. No free worker: the portal rejects the submission. With the breaker:
   after N consecutive timeouts it opens; while open, calls fail at once and the submission is accepted with
   "provjera kasnije" (fallback); after the pause one trial call is let through (half-open); success closes it,
   failure opens it again. Simplification after Fowler (2014). */
(function () {
  'use strict';

  const T = 60, RATE = 10, POOL = 8, OK_T = 0.2, TIMEOUT = 3, DOWN = [15, 40], DT = 0.1;
  const KIND = { ok: ['#3d7f4f', 'predaja i provjera'], fb: ['#b56a21', 'provjera kasnije'], to: ['#7a2328', 'greška nakon 3 s'], rej: ['#e3a5a9', 'odbijeno (nema radnika)'] };

  const CSS = `
.cb-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:8px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.cb-widget *{box-sizing:border-box}
.cb-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cb-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.cb-lbl:first-child{margin-left:0}
.cb-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.cb-widget button:hover{background:#e7f3fb}
.cb-widget button.cb-on{background:#18344b;border-color:#18344b;color:#fff}
.cb-widget button:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.cb-svg{display:block;width:1026px;height:250px;background:#fff;border:1.2px solid #c6dbe8;border-radius:10px}
.cb-svg text{font-family:Arial,sans-serif}
.cb-res{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.cb-tile{padding:6px 12px;background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px}
.cb-tile small{display:block;font-size:14px;color:#546573}
.cb-tile b{display:block;font-size:22px;line-height:1.15}
.cb-foot{font-size:13.5px;color:#546573}
`;

  function simulate(st) {
    const down = (t) => t >= DOWN[0] && t < DOWN[1];
    const bins = [...Array(T)].map(() => ({ ok: 0, fb: 0, to: 0, rej: 0 }));
    const busy = [], state = [];
    let workers = []; // end times
    let br = 'C', fails = 0, openedAt = 0, trial = null;
    const pending = []; // calls to resolve: {end, ok, isTrial}
    for (let i = 0; i < T / DT; i += 1) {
      const t = i * DT;
      // resolve finished calls
      for (let k = pending.length - 1; k >= 0; k -= 1) {
        const c = pending[k];
        if (c.end > t + 1e-9) continue;
        pending.splice(k, 1);
        const b = bins[Math.min(T - 1, Math.floor(c.start))];
        if (c.ok) { b.ok += 1; fails = 0; if (c.isTrial) { br = 'C'; trial = null; } }
        else { b.to += 1; fails += 1; if (c.isTrial) { br = 'O'; openedAt = t; trial = null; } else if (st.breaker && br === 'C' && fails >= st.n) { br = 'O'; openedAt = t; } }
      }
      workers = workers.filter((e) => e > t + 1e-9);
      if (st.breaker && br === 'O' && t - openedAt >= st.pause - 1e-9) br = 'H';
      // arrivals: RATE per second, evenly
      const arrivals = Math.round((i + 1) * DT * RATE) - Math.round(i * DT * RATE);
      for (let a = 0; a < arrivals; a += 1) {
        const b = bins[Math.min(T - 1, Math.floor(t))];
        const failFast = st.breaker && (br === 'O' || (br === 'H' && trial));
        if (failFast) { b.fb += 1; continue; }
        if (workers.length >= POOL) { b.rej += 1; continue; }
        const ok = !down(t);
        const end = t + (ok ? OK_T : TIMEOUT);
        workers.push(end);
        const isTrial = st.breaker && br === 'H';
        if (isTrial) trial = true;
        pending.push({ start: t, end, ok, isTrial });
      }
      busy.push(workers.length);
      state.push(st.breaker ? br : 'C');
    }
    return { bins, busy, state };
  }

  function init(root) {
    const st = { breaker: false, n: 5, pause: 5 };
    root.innerHTML = `
<div class="cb-row"><span class="cb-lbl">Prekidač:</span><button type="button" data-br="0">bez prekidača</button><button type="button" data-br="1">s prekidačem</button>
 <span class="cb-lbl">Otvori nakon:</span>${[3, 5, 10].map((v) => `<button type="button" data-n="${v}">${v} grešaka</button>`).join('')}
 <span class="cb-lbl">Pauza:</span>${[2, 5, 10].map((v) => `<button type="button" data-p="${v}">${v} s</button>`).join('')}</div>
<svg class="cb-svg" viewBox="0 0 1026 250" role="img" aria-label="Ishodi predaja po sekundama, zauzeti radnici i stanje prekidača"></svg>
<div class="cb-res">
 <div class="cb-tile" data-t="ok"><small>predaja s provjerom</small><b>…</b></div>
 <div class="cb-tile" data-t="fb"><small>predaja, provjera kasnije</small><b>…</b></div>
 <div class="cb-tile" data-t="to"><small>greška nakon čekanja</small><b>…</b></div>
 <div class="cb-tile" data-t="rej"><small>odbijeno (nema radnika)</small><b>…</b></div>
</div>
<div class="cb-foot">Model: 10 predaja u sekundi, 8 radnika portala; svaka predaja poziva provjeru plagijata (0,2 s). Od 15. do 40. s provjera ne odgovara, a poziv završava istekom od 3 s. S prekidačem: nakon N uzastopnih isteka otvara se; dok je otvoren, predaja se prima uz „provjera kasnije”; nakon pauze pušta jedan probni poziv. Pojednostavljeno prema Fowleru (2014).</div>`;
    const svg = root.querySelector('svg');
    const NS = 'http://www.w3.org/2000/svg';
    const el = (n, a, txt) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (txt !== undefined) e.textContent = txt; return e; };
    const X0 = 60, X1 = 1010, W = (X1 - X0) / T, Y0 = 170, H = 130;

    function draw() {
      const r = simulate(st);
      svg.replaceChildren();
      svg.appendChild(el('rect', { x: X0 + DOWN[0] * W, y: 20, width: (DOWN[1] - DOWN[0]) * W, height: Y0 - 20, fill: '#fdf3f3' }));
      svg.appendChild(el('text', { x: X0 + (DOWN[0] + DOWN[1]) / 2 * W, y: 16, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#b33e44' }, 'provjera plagijata ne odgovara'));
      r.bins.forEach((b, s) => {
        let y = Y0;
        ['ok', 'fb', 'to', 'rej'].forEach((k) => {
          const h = (b[k] / RATE) * H;
          if (h > 0) { y -= h; svg.appendChild(el('rect', { x: X0 + s * W + 1, y, width: W - 2, height: h, fill: KIND[k][0] })); }
        });
      });
      // busy workers line
      const pts = r.busy.map((v, i) => `${X0 + i * DT * W},${Y0 - (v / POOL) * H}`).join(' ');
      svg.appendChild(el('polyline', { points: pts, fill: 'none', stroke: '#18344b', 'stroke-width': 1.6, opacity: 0.75 }));
      svg.appendChild(el('text', { x: X0 - 6, y: Y0 - H + 4, 'text-anchor': 'end', 'font-size': 11.5, fill: '#546573' }, '10/s'));
      svg.appendChild(el('text', { x: X0 - 6, y: Y0 + 4, 'text-anchor': 'end', 'font-size': 11.5, fill: '#546573' }, '0'));
      // breaker band
      const col = { C: '#d7eedd', O: '#f6d6d8', H: '#fbe3c6' };
      let start = 0;
      for (let i = 1; i <= r.state.length; i += 1) {
        if (i === r.state.length || r.state[i] !== r.state[start]) {
          svg.appendChild(el('rect', { x: X0 + start * DT * W, y: Y0 + 8, width: (i - start) * DT * W, height: 14, fill: st.breaker ? col[r.state[start]] : '#eef2f5' }));
          start = i;
        }
      }
      svg.appendChild(el('text', { x: X0 - 6, y: Y0 + 19, 'text-anchor': 'end', 'font-size': 11.5, fill: '#546573' }, 'prekidač'));
      for (let t = 0; t <= T; t += 10) svg.appendChild(el('text', { x: X0 + t * W, y: Y0 + 38, 'text-anchor': 'middle', 'font-size': 12, fill: '#546573' }, `${t} s`));
      const lg = [...Object.values(KIND).map(([c, t]) => [c, t]), ['#18344b', 'zauzeti radnici (od 8)']];
      if (st.breaker) lg.push(['#f6d6d8', 'otvoren'], ['#fbe3c6', 'poluotvoren']);
      let lx = X0;
      lg.forEach(([c, t]) => { svg.appendChild(el('rect', { x: lx, y: 230, width: 11, height: 11, fill: c, rx: 2 })); svg.appendChild(el('text', { x: lx + 15, y: 240, 'font-size': 12, fill: '#546573' }, t)); lx += 28 + t.length * 6.4; });
      const sum = (k) => r.bins.reduce((a, b) => a + b[k], 0);
      ['ok', 'fb', 'to', 'rej'].forEach((k) => { root.querySelector(`[data-t="${k}"] b`).textContent = String(sum(k)); });
      root.querySelectorAll('[data-br]').forEach((b) => b.classList.toggle('cb-on', (b.dataset.br === '1') === st.breaker));
      root.querySelectorAll('[data-n]').forEach((b) => { b.classList.toggle('cb-on', Number(b.dataset.n) === st.n); b.disabled = !st.breaker; });
      root.querySelectorAll('[data-p]').forEach((b) => { b.classList.toggle('cb-on', Number(b.dataset.p) === st.pause); b.disabled = !st.breaker; });
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.br) st.breaker = b.dataset.br === '1';
      if (b.dataset.n) st.n = Number(b.dataset.n);
      if (b.dataset.p) st.pause = Number(b.dataset.p);
      draw();
    });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'BUTTON') e.stopPropagation(); });
    draw();
  }

  if (!document.getElementById('cb-style')) {
    const style = document.createElement('style');
    style.id = 'cb-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.cb-widget').forEach(init);
})();
