/* Adding and removing nodes: how many keys move with mod N, a hash ring, and a ring with virtual nodes (2026-12-10).
   Self-contained widget for the Lecture 11 slide "Simulator: dodajemo čvor"; no libraries, no network.
   Usage: <div class="rb-widget"></div><script src="assets/rebalance.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (after the Cassandra architecture docs; shown in the footer): 600 keys "student-1" ... "student-600",
   hashed with FNV-1a to 32 bits. mod N: node = hash mod N. Ring: each node has 1 token (or 32 virtual-node
   tokens) at hash("node-k-i"); a key belongs to the first token clockwise. Moved = keys whose node changed
   in the last add or remove. */
(function () {
  'use strict';

  const CSS = `
.rb-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:9px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.rb-widget *{box-sizing:border-box}
.rb-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rb-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.rb-lbl:first-child{margin-left:0}
.rb-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.rb-widget button:hover{background:#e7f3fb}
.rb-widget button.rb-on{background:#18344b;border-color:#18344b;color:#fff}
.rb-widget button.rb-act{background:#3886ad;border-color:#3886ad;color:#fff;font-weight:700}
.rb-widget button:disabled{opacity:.35;cursor:default}
.rb-widget button:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.rb-main{display:grid;grid-template-columns:250px 1fr;gap:14px;align-items:start}
.rb-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.rb-tile{background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px;padding:6px 12px}
.rb-tile small{display:block;font-size:14px;color:#546573}
.rb-tile b{font-size:24px}
.rb-tile.rb-bad{border-left-color:#b33e44}.rb-tile.rb-warn{border-left-color:#b56a21}
.rb-bars{display:grid;gap:4px;margin-top:8px}
.rb-bar{display:grid;grid-template-columns:70px 1fr 50px;gap:8px;align-items:center;font-size:15px}
.rb-bar div{height:18px;background:#eef5fa;border:1px solid #c6dbe8;border-radius:5px;position:relative;overflow:hidden}
.rb-bar i{display:block;height:100%}
.rb-bar em{position:absolute;top:-2px;bottom:-2px;border-left:2px dashed #546573}
.rb-foot{font-size:13.5px;color:#546573}
`;

  const KEYS = 600, VN = 32, MAXN = 8;
  const COLORS = ['#3886ad', '#3d7f4f', '#b56a21', '#7a4fa3', '#b33e44', '#2f8f8a', '#8a6d1f', '#546573'];

  function fnv(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    // Final avalanche so that similar strings spread over the ring.
    h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
    return h >>> 0;
  }
  const KH = Array.from({ length: KEYS }, (_, i) => fnv(`student-${i + 1}`));

  function tokens(mode, nodes) {
    const per = mode === 'vnodes' ? VN : 1;
    const t = [];
    nodes.forEach((n) => { for (let i = 0; i < per; i += 1) t.push([fnv(`node-${n}-${i}`), n]); });
    return t.sort((a, b) => a[0] - b[0]);
  }

  function assign(mode, nodes) {
    if (mode === 'mod') return KH.map((h) => nodes[h % nodes.length]);
    const t = tokens(mode, nodes);
    return KH.map((h) => { let lo = 0, hi = t.length; while (lo < hi) { const m = (lo + hi) >> 1; if (t[m][0] < h) lo = m + 1; else hi = m; } return t[lo % t.length][1]; });
  }

  function init(root) {
    const st = { mode: 'mod', nodes: [0, 1, 2], next: 3, moved: null, last: '' };
    let cur = assign(st.mode, st.nodes);
    root.innerHTML = `
<div class="rb-row"><span class="rb-lbl">Raspodjela:</span><button type="button" data-mode="mod">hash mod N</button><button type="button" data-mode="ring">prsten</button><button type="button" data-mode="vnodes">prsten + 32 virtualna čvora</button></div>
<div class="rb-row"><button type="button" class="rb-act" data-add>Dodaj čvor +</button><button type="button" data-del>Ukloni zadnji čvor −</button><button type="button" data-reset>Ispočetka (3 čvora)</button></div>
<div class="rb-tiles">
 <div class="rb-tile rb-warn"><small data-mlabel>premješteno pri zadnjoj promjeni</small><b data-t="moved"></b></div>
 <div class="rb-tile"><small>ravnomjerna raspodjela traži seliti</small><b data-t="ideal"></b></div>
 <div class="rb-tile rb-bad"><small>najveći čvor / prosjek</small><b data-t="skew"></b></div></div>
<div class="rb-main"><svg viewBox="0 0 250 250" width="250" height="250" aria-label="Prsten raspršivanja"></svg><div><b>Ključeva po čvoru</b> <span class="rb-lbl">(crtkano: prosjek)</span><div class="rb-bars"></div></div></div>
<div class="rb-foot">Model: 600 ključeva (student-1 … student-600), raspršenih na 32 bita. hash mod N: čvor = hash mod N. Prsten: svaki čvor ima 1 oznaku (ili 32 oznake virtualnih čvorova); ključ pripada prvoj oznaci u smjeru kazaljke. Prema dokumentaciji Cassandre.</div>`;
    function ring() {
      const svg = root.querySelector('svg');
      if (st.mode === 'mod') { svg.innerHTML = '<text x="125" y="120" text-anchor="middle" font-size="15" fill="#546573">mod N nema prstena:</text><text x="125" y="142" text-anchor="middle" font-size="15" fill="#546573">čvor = hash mod N</text>'; return; }
      const t = tokens(st.mode, st.nodes);
      const pt = (h, r) => { const a = (h / 4294967296) * 2 * Math.PI - Math.PI / 2; return [125 + r * Math.cos(a), 125 + r * Math.sin(a)]; };
      let out = '<circle cx="125" cy="125" r="100" fill="none" stroke="#c6dbe8" stroke-width="8"/>';
      KH.forEach((h, i) => { const [x, y] = pt(h, 86); out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.8" fill="${COLORS[cur[i]]}"/>`; });
      t.forEach(([h, n]) => { const [x, y] = pt(h, 100); out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${st.mode === 'ring' ? 7 : 4}" fill="${COLORS[n]}" stroke="#fff" stroke-width="1.5"/>`; });
      svg.innerHTML = out;
    }
    function draw() {
      const counts = st.nodes.map((n) => cur.filter((x) => x === n).length);
      const avg = KEYS / st.nodes.length;
      const top = Math.max(...counts, avg * 1.2);
      root.querySelector('.rb-bars').innerHTML = st.nodes.map((n, i) => `<div class="rb-bar"><span>Čvor ${String.fromCharCode(65 + n)}</span><div><i style="width:${(counts[i] / top) * 100}%;background:${COLORS[n]}"></i><em style="left:${(avg / top) * 100}%"></em></div><span>${counts[i]}</span></div>`).join('');
      const set = (k, v) => { root.querySelector(`[data-t="${k}"]`).textContent = v; };
      set('moved', st.moved === null ? '—' : `${st.moved} (${Math.round((st.moved / KEYS) * 100)} %)`);
      set('ideal', st.moved === null ? '—' : `≈ ${Math.round(KEYS / st.last)} (${Math.round(100 / st.last)} %)`);
      set('skew', `${(Math.max(...counts) / avg).toFixed(2)}×`);
      root.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('rb-on', b.dataset.mode === st.mode));
      root.querySelector('[data-add]').disabled = st.nodes.length >= MAXN;
      root.querySelector('[data-del]').disabled = st.nodes.length <= 2;
      ring();
    }
    function change(nodes) {
      const prev = cur;
      const bigger = Math.max(nodes.length, st.nodes.length);
      st.nodes = nodes; cur = assign(st.mode, st.nodes);
      st.moved = cur.filter((x, i) => x !== prev[i]).length; st.last = bigger;
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.mode) { st.mode = b.dataset.mode; cur = assign(st.mode, st.nodes); st.moved = null; }
      else if (b.dataset.add !== undefined) { change([...st.nodes, st.nodes.length]); }
      else if (b.dataset.del !== undefined) { change(st.nodes.slice(0, -1)); }
      else if (b.dataset.reset !== undefined) { st.nodes = [0, 1, 2]; cur = assign(st.mode, st.nodes); st.moved = null; }
      draw();
    });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'BUTTON') e.stopPropagation(); });
    draw();
  }

  if (!document.getElementById('rb-style')) {
    const style = document.createElement('style');
    style.id = 'rb-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.rb-widget').forEach(init);
})();
