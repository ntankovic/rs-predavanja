/* Consumer acknowledgements and crashes: what reaches the database once, twice or never (2026-12-10).
   Self-contained widget for the Lecture 10 slide "Simulator: potvrde i rušenja"; no libraries, no network.
   Usage: <div class="dv-widget"></div><script src="assets/delivery.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (after the Kafka design docs and RabbitMQ consumer acknowledgements; shown in the footer): the broker
   delivers 12 events "tema potvrđena" to the consumer Obavijesti. Processing writes one notification row.
   In each delivery the consumer may crash, before both steps or between them. Without an ack the broker
   redelivers. Ack first: a crash between the steps loses the event. Process first: a crash between the steps
   processes it again on redelivery, unless the consumer records processed event IDs in the same local
   transaction as the row (idempotent consumer). Crashes are pseudo-random with a fixed seed per run. */
(function () {
  'use strict';

  const CSS = `
.dv-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:9px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.dv-widget *{box-sizing:border-box}
.dv-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dv-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.dv-lbl:first-child{margin-left:0}
.dv-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.dv-widget button:hover{background:#e7f3fb}
.dv-widget button.dv-on{background:#18344b;border-color:#18344b;color:#fff}
.dv-widget button.dv-act{background:#3886ad;border-color:#3886ad;color:#fff;font-weight:700}
.dv-widget button:focus-visible,.dv-widget input:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.dv-check{display:flex;align-items:center;gap:5px;font-size:15px;white-space:nowrap;margin-left:6px}
.dv-check input{margin:0;accent-color:#3886ad}
.dv-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.dv-tile{background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px;padding:6px 12px}
.dv-tile small{display:block;font-size:14px;color:#546573}
.dv-tile b{font-size:24px}
.dv-tile.dv-bad{border-left-color:#b33e44}.dv-tile.dv-warn{border-left-color:#b56a21}.dv-tile.dv-ok{border-left-color:#3d7f4f}
.dv-events{display:grid;grid-template-columns:repeat(12,1fr);gap:5px}
.dv-ev{background:#fff;border:1.5px solid #c6dbe8;border-top:6px solid #3d7f4f;border-radius:8px;padding:4px 2px;text-align:center;font-size:14px}
.dv-ev b{display:block;font-size:20px}
.dv-ev.dv-lost{border-top-color:#b33e44;background:#fdf3f3}
.dv-ev.dv-dup{border-top-color:#b56a21;background:#fff6ea}
.dv-log{background:#fff;border:1.2px solid #c6dbe8;border-radius:10px;padding:6px 12px;min-height:118px;max-height:118px;overflow:auto;font-size:14.5px;display:grid;gap:1px;align-content:start}
.dv-foot{font-size:13.5px;color:#546573}
`;

  const N = 12;

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // Returns rows written per event, number of deliveries and a log of the interesting deliveries.
  function run(st) {
    const rand = rng(st.seed);
    const rows = new Array(N).fill(0);
    const seen = new Set();
    const log = [];
    let deliveries = 0;
    for (let e = 0; e < N; e += 1) {
      for (let attempt = 1; attempt <= 6; attempt += 1) {
        deliveries += 1;
        const crash = rand() < st.p ? (rand() < 0.5 ? 'before' : 'between') : null;
        const tag = `e${e + 1}${attempt > 1 ? ` (isporuka ${attempt})` : ''}`;
        if (crash === 'before') { log.push(`${tag}: rušenje prije obrade i potvrde → posrednik isporuči ponovno.`); continue; }
        const process = () => {
          if (st.idem && seen.has(e)) { log.push(`${tag}: ID je već u tablici obrađenih → preskoči, samo potvrdi.`); return; }
          rows[e] += 1; seen.add(e);
        };
        if (st.ackFirst) {
          if (crash === 'between') { log.push(`${tag}: potvrđeno, rušenje prije obrade → događaj izgubljen.`); break; }
          process(); break;
        }
        const before = rows[e];
        process();
        if (crash === 'between') {
          log.push(`${tag}: ${rows[e] > before ? 'obrađeno' : 'preskočeno'}, rušenje prije potvrde → posrednik isporuči ponovno.`);
          continue;
        }
        if (rows[e] > 1 && rows[e] > before) log.push(`${tag}: obrađeno ponovno → ${rows[e]} retka za isti događaj.`);
        break;
      }
    }
    return { rows, deliveries, log };
  }

  function init(root) {
    const st = { ackFirst: false, idem: false, p: 0.3, seed: 7 };
    root.innerHTML = `
<div class="dv-row"><span class="dv-lbl">Redoslijed:</span><button type="button" data-ack="1">potvrdi pa obradi</button><button type="button" data-ack="0">obradi pa potvrdi</button>
 <span class="dv-lbl">Rušenja:</span>${[[0, 'nema'], [0.15, 'rijetko'], [0.3, 'često']].map(([p, t]) => `<button type="button" data-p="${p}">${t}</button>`).join('')}
 <label class="dv-check"><input type="checkbox" data-idem> idempotentni primatelj (tablica obrađenih ID-eva)</label></div>
<div class="dv-row"><button type="button" class="dv-act" data-seed>Novi niz rušenja ↻</button><span class="dv-lbl" data-seedlbl></span></div>
<div class="dv-tiles">
 <div class="dv-tile"><small>isporuka s posrednika</small><b data-t="del"></b></div>
 <div class="dv-tile dv-ok"><small>događaji upisani točno jednom</small><b data-t="ok"></b></div>
 <div class="dv-tile dv-warn"><small>upisani više puta</small><b data-t="dup"></b></div>
 <div class="dv-tile dv-bad"><small>izgubljeni</small><b data-t="lost"></b></div></div>
<div class="dv-events"></div>
<div class="dv-log" aria-live="polite"></div>
<div class="dv-foot">Model: posrednik isporučuje 12 događaja „tema potvrđena” potrošaču Obavijesti; obrada upisuje jedan redak obavijesti. Potrošač se može srušiti prije oba koraka ili između njih; bez potvrde posrednik isporuči ponovno. Idempotentni primatelj upisuje ID događaja u istoj lokalnoj transakciji kao redak. Prema dokumentaciji Kafke i RabbitMQ-a.</div>`;
    function draw() {
      const r = run(st);
      const lost = r.rows.filter((x) => x === 0).length;
      const dup = r.rows.filter((x) => x > 1).length;
      const set = (k, v) => { root.querySelector(`[data-t="${k}"]`).textContent = v; };
      set('del', r.deliveries); set('ok', N - lost - dup); set('dup', dup); set('lost', lost);
      root.querySelector('.dv-events').innerHTML = r.rows.map((x, i) => `<div class="dv-ev ${x === 0 ? 'dv-lost' : x > 1 ? 'dv-dup' : ''}">e${i + 1}<b>${x}×</b></div>`).join('');
      root.querySelector('.dv-log').innerHTML = r.log.length ? r.log.map((t) => `<div>${t}</div>`).join('') : '<div>Nema rušenja: svaki događaj obrađen i potvrđen jednom.</div>';
      root.querySelector('[data-seedlbl]').textContent = st.p ? `niz rušenja br. ${st.seed}` : '';
      root.querySelectorAll('[data-ack]').forEach((b) => b.classList.toggle('dv-on', (b.dataset.ack === '1') === st.ackFirst));
      root.querySelectorAll('[data-p]').forEach((b) => b.classList.toggle('dv-on', Number(b.dataset.p) === st.p));
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.ack !== undefined) st.ackFirst = b.dataset.ack === '1';
      else if (b.dataset.p !== undefined) st.p = Number(b.dataset.p);
      else if (b.dataset.seed !== undefined) st.seed += 1;
      draw();
    });
    root.addEventListener('change', (e) => { if (e.target.matches('[data-idem]')) { st.idem = e.target.checked; draw(); } });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') e.stopPropagation(); });
    draw();
  }

  if (!document.getElementById('dv-style')) {
    const style = document.createElement('style');
    style.id = 'dv-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.dv-widget').forEach(init);
})();
