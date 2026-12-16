/* Partition key and hotspots during one deadline minute (2026-12-10).
   Self-contained widget for the Lecture 11 slide "Simulator: ključ particije"; no libraries, no network.
   Usage: <div class="hk-widget"></div><script src="assets/hotkey.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (illustrative numbers; shown in the footer): 40 courses. In the deadline minute all 3000 students of
   Programiranje submit, and 5 % of the students of every other course. Each submission goes to node
   hash(key) mod N (FNV-1a). Key: course, student, or course plus a suffix 0-9 (write sharding, after the
   DynamoDB guidance). A node handles 1000 writes per minute; writes above that wait. The read
   "all submissions of Programiranje" must ask every node that may hold them. */
(function () {
  'use strict';

  const CSS = `
.hk-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:9px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.hk-widget *{box-sizing:border-box}
.hk-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.hk-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.hk-lbl:first-child{margin-left:0}
.hk-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.hk-widget button:hover{background:#e7f3fb}
.hk-widget button.hk-on{background:#18344b;border-color:#18344b;color:#fff}
.hk-widget button:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.hk-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.hk-tile{background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px;padding:6px 12px}
.hk-tile small{display:block;font-size:14px;color:#546573}
.hk-tile b{font-size:24px}
.hk-tile.hk-bad{border-left-color:#b33e44}.hk-tile.hk-warn{border-left-color:#b56a21}
.hk-bars{display:flex;gap:10px;align-items:flex-end;height:220px;padding:0 6px;position:relative;border-bottom:1.5px solid #c6dbe8}
.hk-col{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:14px}
.hk-col i{display:block;width:100%;background:#3886ad;border-radius:6px 6px 0 0}
.hk-col i.hk-over{background:#b33e44}
.hk-col span{margin-bottom:3px}
.hk-cap{position:absolute;left:0;right:0;border-top:2px dashed #b56a21}
.hk-cap span{position:absolute;right:4px;top:-20px;font-size:13.5px;color:#b56a21;font-weight:700}
.hk-names{display:flex;gap:10px;padding:0 6px;font-size:14px;font-weight:700}
.hk-names div{flex:1;text-align:center}
.hk-foot{font-size:13.5px;color:#546573}
`;

  const CAP = 1000;
  // Course sizes: one large course, a few medium ones, many small ones.
  const COURSES = [['Programiranje', 3000], ['Matematika 1', 1200], ['Baze podataka', 800], ['Web aplikacije', 600]];
  for (let k = 1; k <= 36; k += 1) COURSES.push([`Kolegij ${k}`, 40 + ((k * 37) % 120)]);

  function fnv(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h;
  }

  function run(st) {
    const load = new Array(st.n).fill(0);
    const progNodes = new Set();
    let sid = 0;
    COURSES.forEach(([name, size], ci) => {
      const writers = ci === 0 ? size : Math.round(size * 0.05);
      for (let s = 0; s < size; s += 1) {
        sid += 1;
        if (s >= writers) continue;
        const key = st.key === 'course' ? name : st.key === 'student' ? `student-${sid}` : `${name}#${s % 10}`;
        const node = fnv(key) % st.n;
        load[node] += 1;
        if (ci === 0) progNodes.add(node);
      }
    });
    // Read "all submissions of Programiranje": which nodes may hold them, given only the key scheme.
    const readNodes = st.key === 'course' ? 1 : st.key === 'student' ? st.n : new Set(Array.from({ length: 10 }, (_, j) => fnv(`Programiranje#${j}`) % st.n)).size;
    const waiting = load.reduce((a, x) => a + Math.max(0, x - CAP), 0);
    return { load, readNodes, waiting, total: load.reduce((a, x) => a + x, 0) };
  }

  function init(root) {
    const st = { key: 'course', n: 4 };
    const opt = (k, vals) => vals.map(([v, t]) => `<button type="button" data-${k}="${v}">${t}</button>`).join('');
    root.innerHTML = `
<div class="hk-row"><span class="hk-lbl">Ključ particije:</span>${opt('key', [['course', 'kolegij'], ['student', 'student'], ['suffix', 'kolegij + sufiks 0–9']])}
 <span class="hk-lbl">Čvorova:</span>${opt('n', [[4, '4'], [8, '8']])}</div>
<div class="hk-tiles">
 <div class="hk-tile"><small>upisa u minuti roka</small><b data-t="total"></b></div>
 <div class="hk-tile hk-bad"><small>najopterećeniji čvor</small><b data-t="max"></b></div>
 <div class="hk-tile hk-warn"><small>upisi koji čekaju (iznad kapaciteta)</small><b data-t="wait"></b></div>
 <div class="hk-tile"><small>„sve predaje Programiranja” čita s</small><b data-t="read"></b></div></div>
<div class="hk-bars"></div>
<div class="hk-names"></div>
<div class="hk-foot">Model (ilustrativni brojevi): 40 kolegija; u minuti roka predaju svi studenti Programiranja (3000) i 5 % studenata ostalih kolegija. Upis ide na čvor hash(ključ) mod N. Čvor obradi 1000 upisa u minuti; višak čeka. Sufiks 0–9 dijeli jedan kolegij na 10 ključeva (prema preporukama za DynamoDB).</div>`;
    function draw() {
      const r = run(st);
      const top = Math.max(CAP * 1.25, ...r.load);
      root.querySelector('.hk-bars').innerHTML = r.load.map((x) => `<div class="hk-col"><span>${x}</span><i class="${x > CAP ? 'hk-over' : ''}" style="height:${(x / top) * 88}%"></i></div>`).join('')
        + `<div class="hk-cap" style="bottom:${(CAP / top) * 88}%"><span>kapacitet čvora: ${CAP}/min</span></div>`;
      root.querySelector('.hk-names').innerHTML = r.load.map((_, i) => `<div>Čvor ${String.fromCharCode(65 + i)}</div>`).join('');
      const max = Math.max(...r.load);
      const set = (k, v) => { root.querySelector(`[data-t="${k}"]`).textContent = v; };
      set('total', r.total); set('max', `${Math.round((max / CAP) * 100)} % kapaciteta`); set('wait', r.waiting);
      set('read', `${r.readNodes} od ${st.n} čvorova`);
      root.querySelectorAll('[data-key]').forEach((b) => b.classList.toggle('hk-on', b.dataset.key === st.key));
      root.querySelectorAll('[data-n]').forEach((b) => b.classList.toggle('hk-on', Number(b.dataset.n) === st.n));
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.key) st.key = b.dataset.key;
      if (b.dataset.n) st.n = Number(b.dataset.n);
      draw();
    });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'BUTTON') e.stopPropagation(); });
    draw();
  }

  if (!document.getElementById('hk-style')) {
    const style = document.createElement('style');
    style.id = 'hk-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.hk-widget').forEach(init);
})();
