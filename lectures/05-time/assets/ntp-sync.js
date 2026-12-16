/* NTP offset estimate with symmetric and asymmetric network delays (2026-12-09).
   Self-contained widget for the Lecture 05 slide "Simulator: NTP i nesimetrična mreža"; no libraries, no network.
   Usage: <div class="ns-widget"></div><script src="assets/ntp-sync.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (shown in the footer): one request-response exchange. The server clock is ahead of the client clock by
   the true offset; the request takes d1 ms, the server processes for 2 ms, the response takes d2 ms.
   t1, t4 are read on the client clock; t2, t3 on the server clock. As in RFC 5905:
   delta = (t4 - t1) - (t3 - t2), theta = ((t2 - t1) + (t3 - t4)) / 2. The estimate error is (d1 - d2) / 2,
   so at most delta / 2. Correction follows the ntpd defaults quoted by Kleppmann (2021/22), slide 56:
   |theta| < 125 ms slew; 125 ms to 1000 s step; at least 1000 s panic (do nothing). */
(function () {
  'use strict';

  const PROC = 2, T1 = 1000;
  const OFFSETS = [[40, '40 ms'], [300, '300 ms'], [1200000, '20 min']];
  const DELAYS = [5, 20, 80];

  const CSS = `
.ns-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:9px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.ns-widget *{box-sizing:border-box}
.ns-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ns-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.ns-lbl:first-child{margin-left:0}
.ns-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.ns-widget button:hover{background:#e7f3fb}
.ns-widget button.ns-on{background:#18344b;border-color:#18344b;color:#fff}
.ns-widget button:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.ns-svg{display:block;width:1026px;height:200px;background:#fff;border:1.2px solid #c6dbe8;border-radius:10px}
.ns-svg text{font-family:Arial,sans-serif}
.ns-res{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
.ns-tile{padding:6px 12px;background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px;min-width:0}
.ns-tile small{display:block;font-size:14px;color:#546573}
.ns-tile b{display:block;font-size:22px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ns-tile.ns-good{border-left-color:#3d7f4f;background:#f1f8f3}
.ns-tile.ns-bad{border-left-color:#b33e44;background:#fdf3f3}
.ns-tile.ns-warn{border-left-color:#b56a21;background:#fff6ea}
.ns-foot{font-size:13.5px;color:#546573}
`;

  const fmt = (ms) => {
    const a = Math.abs(ms);
    const s = a >= 60000 ? `${(a / 60000).toFixed(1).replace('.0', '').replace('.', ',')} min`
      : a >= 1000 ? `${(a / 1000).toFixed(2).replace('.', ',')} s` : `${String(+a.toFixed(1)).replace('.', ',')} ms`;
    return (ms < 0 ? '−' : '') + s;
  };
  const big = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  function compute(off, d1, d2) {
    const t1 = T1, t2 = T1 + d1 + off, t3 = t2 + PROC, t4 = T1 + d1 + PROC + d2;
    const delta = (t4 - t1) - (t3 - t2);
    const theta = ((t2 - t1) + (t3 - t4)) / 2;
    const a = Math.abs(theta);
    const action = a < 125 ? ['postupno (slew)', 'ns-good'] : a < 1000000 ? ['skok sata (step)', 'ns-warn'] : ['panika: ne dira sat', 'ns-bad'];
    return { t1, t2, t3, t4, delta, theta, err: theta - off, action };
  }

  function init(root) {
    const st = { off: 40, d1: 20, d2: 20 };
    const btns = (key, list) => list.map((v) => Array.isArray(v)
      ? `<button type="button" data-${key}="${v[0]}">${v[1]}</button>`
      : `<button type="button" data-${key}="${v}">${v} ms</button>`).join('');
    root.innerHTML = `
<div class="ns-row"><span class="ns-lbl">Poslužitelj ispred:</span>${btns('off', OFFSETS)}
 <span class="ns-lbl">Zahtjev:</span>${btns('d1', DELAYS)}
 <span class="ns-lbl">Odgovor:</span>${btns('d2', DELAYS)}</div>
<svg class="ns-svg" viewBox="0 0 1026 200" role="img" aria-label="Razmjena poruka NTP-a između klijenta i poslužitelja"></svg>
<div class="ns-res">
 <div class="ns-tile" data-tile="delta"><small>kašnjenje δ (oba smjera)</small><b>…</b></div>
 <div class="ns-tile" data-tile="theta"><small>procjena odstupanja θ</small><b>…</b></div>
 <div class="ns-tile" data-tile="true"><small>stvarno odstupanje</small><b>…</b></div>
 <div class="ns-tile" data-tile="err"><small>greška procjene</small><b>…</b></div>
 <div class="ns-tile" data-tile="act"><small>ispravak sata</small><b>…</b></div>
</div>
<div class="ns-foot">Model: jedna razmjena, obrada na poslužitelju 2 ms. δ = (t4 − t1) − (t3 − t2); θ = ((t2 − t1) + (t3 − t4)) / 2 (RFC 5905). Greška je (zahtjev − odgovor) / 2, dakle najviše δ/2. Pragovi ntpd-a: ispod 125 ms postupno, do 1000 s skok, iznad toga panika (Kleppmann).</div>`;
    const svg = root.querySelector('svg');
    const NS = 'http://www.w3.org/2000/svg';
    const el = (n, a, txt) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (txt !== undefined) e.textContent = txt; return e; };

    function draw() {
      const r = compute(st.off, st.d1, st.d2);
      svg.replaceChildren();
      const yc = 50, ys = 150, X0 = 150, X1 = 1000;
      // Real time axis: 0 .. d1 + PROC + d2 (+ margins), scaled to the lane width.
      const span = st.d1 + PROC + st.d2;
      const x = (t) => X0 + 40 + (X1 - X0 - 80) * t / span;
      [[yc, 'Klijent'], [ys, 'NTP poslužitelj']].forEach(([y, lab]) => {
        svg.appendChild(el('line', { x1: X0, y1: y, x2: X1, y2: y, stroke: '#8a99a6', 'stroke-width': 2 }));
        svg.appendChild(el('text', { x: 12, y: y + 5, 'font-size': 16, 'font-weight': 700, fill: '#18344b' }, lab));
      });
      const ev = [[0, yc, 't1', r.t1, -14], [st.d1, ys, 't2', r.t2, 28], [st.d1 + PROC, ys, 't3', r.t3, 28], [span, yc, 't4', r.t4, -14]];
      svg.appendChild(el('line', { x1: x(0), y1: yc, x2: x(st.d1), y2: ys, stroke: '#3886ad', 'stroke-width': 2.6 }));
      svg.appendChild(el('line', { x1: x(st.d1 + PROC), y1: ys, x2: x(span), y2: yc, stroke: '#3886ad', 'stroke-width': 2.6 }));
      svg.appendChild(el('text', { x: (x(0) + x(st.d1)) / 2 - 8, y: 100, 'font-size': 14, 'font-weight': 700, fill: '#3886ad', 'text-anchor': 'end' }, `zahtjev ${st.d1} ms`));
      svg.appendChild(el('text', { x: (x(st.d1 + PROC) + x(span)) / 2 + 8, y: 100, 'font-size': 14, 'font-weight': 700, fill: '#3886ad' }, `odgovor ${st.d2} ms`));
      ev.forEach(([t, y, lab, val, dy], i) => {
        svg.appendChild(el('circle', { cx: x(t), cy: y, r: 6, fill: '#18344b' }));
        const anchor = i === 1 ? 'end' : (i === 2 ? 'start' : 'middle');
        svg.appendChild(el('text', { x: x(t) + (i === 1 ? -6 : i === 2 ? 6 : 0), y: y + dy, 'font-size': 14.5, 'font-weight': 700, fill: '#18344b', 'text-anchor': anchor, 'font-family': 'Menlo, Consolas, monospace' }, `${lab} = ${big(val)}`));
      });
      svg.appendChild(el('text', { x: 1016, y: 192, 'font-size': 12.5, fill: '#546573', 'text-anchor': 'end' }, 't1 i t4 po satu klijenta, t2 i t3 po satu poslužitelja (ms)'));

      tile('delta', fmt(r.delta));
      tile('theta', fmt(r.theta));
      tile('true', fmt(st.off));
      tile('err', fmt(r.err), Math.abs(r.err) < 1e-9 ? 'ns-good' : 'ns-warn');
      tile('act', r.action[0], r.action[1]);
    }

    function tile(name, value, cls) {
      const t = root.querySelector(`[data-tile="${name}"]`);
      t.querySelector('b').textContent = value;
      t.classList.remove('ns-good', 'ns-bad', 'ns-warn');
      if (cls) t.classList.add(cls);
    }

    function sync() {
      ['off', 'd1', 'd2'].forEach((k) => root.querySelectorAll(`[data-${k}]`).forEach((b) => b.classList.toggle('ns-on', Number(b.dataset[k]) === st[k])));
      draw();
    }

    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      ['off', 'd1', 'd2'].forEach((k) => { if (b.dataset[k] !== undefined) st[k] = Number(b.dataset[k]); });
      sync();
    });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'BUTTON') e.stopPropagation(); });
    sync();
  }

  if (!document.getElementById('ns-style')) {
    const style = document.createElement('style');
    style.id = 'ns-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.ns-widget').forEach(init);
})();
