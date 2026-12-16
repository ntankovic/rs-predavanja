/* Physical, Lamport and vector timestamps on one space-time diagram (2026-12-09).
   Self-contained widget for the Lecture 05 slide "Simulator: tri vrste vremenskih oznaka"; no libraries, no network.
   Usage: <div class="co-widget"></div><script src="assets/clock-order.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (shown in the footer): the lecture's running scenario. S (studentica) sends v1 to replica A (event a1 writes
   v1), A confirms, S sends v2 to replica B (event b2 writes v2); b1 is an unrelated local event on B.
   True times are seconds after 10:00:00. Physical timestamps = true time + clock offset of the node
   (S and A exact, B adjustable). Lamport and vector clocks follow Lamport (1978) and Kleppmann (2021/22).
   The happens-before relation is computed from the diagram (node order + messages, transitive closure).
   "Last write wins" compares the timestamps of a1 and b2; Lamport ties are broken by node name. */
(function () {
  'use strict';

  const NODES = ['S', 'A', 'B'];
  const LANE = { S: 'Studentica', A: 'Replika A', B: 'Replika B' };
  const EV = [ // name, node, true time, message received (sender event) or null
    ['s1', 'S', 3.0, null], ['b1', 'B', 4.0, null], ['a1', 'A', 5.0, 's1'], ['a2', 'A', 5.6, null],
    ['s2', 'S', 6.0, 'a2'], ['s3', 'S', 6.6, null], ['b2', 'B', 7.2, 's3']];
  const MSG = { s1: 'v1', a2: 'potvrda', s3: 'v2' };
  const SKEWS = [[0, '0 s'], [-1, '−1 s'], [-2, '−2 s'], [-4, '−4 s'], [3, '+3 s']];
  const MODES = [['phys', 'Sat stvarnog vremena'], ['lamport', 'Lamportov sat'], ['vector', 'Vektorski sat']];

  const CSS = `
.co-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:8px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.co-widget *{box-sizing:border-box}
.co-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.co-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.co-lbl:first-child{margin-left:0}
.co-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.co-widget button:hover{background:#e7f3fb}
.co-widget button.co-on{background:#18344b;border-color:#18344b;color:#fff}
.co-widget button:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.co-widget button:disabled{opacity:.4;cursor:default}
.co-svg{display:block;width:1026px;height:250px;background:#fff;border:1.2px solid #c6dbe8;border-radius:10px}
.co-svg text{font-family:Arial,sans-serif}
.co-svg .co-ev{cursor:pointer}
.co-res{display:grid;grid-template-columns:1.25fr 1fr 1.6fr;gap:10px}
.co-tile{padding:6px 12px;background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px;min-width:0}
.co-tile small{display:block;font-size:14px;color:#546573}
.co-tile b{display:block;font-size:20px;line-height:1.2}
.co-tile.co-good{border-left-color:#3d7f4f;background:#f1f8f3}
.co-tile.co-bad{border-left-color:#b33e44;background:#fdf3f3}
.co-tile.co-warn{border-left-color:#b56a21;background:#fff6ea}
.co-foot{font-size:13.5px;color:#546573}
`;

  // Happens-before: node order + messages, then transitive closure.
  const idx = Object.fromEntries(EV.map((e, i) => [e[0], i]));
  const HB = EV.map(() => EV.map(() => false));
  EV.forEach(([n, node, t, from], i) => {
    EV.forEach(([m, node2, t2], j) => { if (node === node2 && t < t2) HB[i][j] = true; });
    if (from) HB[idx[from]][i] = true;
  });
  for (let k = 0; k < EV.length; k++) for (let i = 0; i < EV.length; i++) for (let j = 0; j < EV.length; j++) if (HB[i][k] && HB[k][j]) HB[i][j] = true;

  function clocks() {
    // Process events in true-time order (a valid execution order).
    const L = {}, V = {}, lc = { S: 0, A: 0, B: 0 }, vc = { S: [0, 0, 0], A: [0, 0, 0], B: [0, 0, 0] };
    [...EV].sort((a, b) => a[2] - b[2]).forEach(([n, node, , from]) => {
      const k = NODES.indexOf(node);
      if (from) {
        lc[node] = Math.max(lc[node], L[from]) + 1;
        vc[node] = vc[node].map((v, j) => Math.max(v, V[from][j]));
        vc[node][k] += 1;
      } else { lc[node] += 1; vc[node][k] += 1; }
      L[n] = lc[node]; V[n] = [...vc[node]];
    });
    return { L, V };
  }
  const { L, V } = clocks();
  const vleq = (a, b) => a.every((x, i) => x <= b[i]);
  const vrel = (a, b) => (vleq(a, b) && !vleq(b, a) ? '<' : vleq(b, a) && !vleq(a, b) ? '>' : vleq(a, b) ? '=' : '∥');

  // Physical times stay within 10:00:00..10:00:11 for the offered offsets.
  const clock = (sec) => {
    const tenths = Math.round(sec * 10);
    return `10:00:${String(Math.floor(tenths / 10)).padStart(2, '0')},${tenths % 10}`;
  };

  function init(root) {
    const st = { mode: 'phys', skew: -4, pick: [] };
    root.innerHTML = `
<div class="co-row"><span class="co-lbl">Oznake:</span>${MODES.map(([k, t]) => `<button type="button" data-mode="${k}">${t}</button>`).join('')}
 <span class="co-lbl">Sat replike B odstupa:</span>${SKEWS.map(([v, t]) => `<button type="button" data-skew="${v}">${t}</button>`).join('')}</div>
<svg class="co-svg" viewBox="0 0 1026 250" role="img" aria-label="Prostorno-vremenski dijagram: studentica, replika A i replika B s vremenskim oznakama događaja"></svg>
<div class="co-res">
 <div class="co-tile" data-tile="lww"><small>konačna verzija (veća oznaka upisa a1 ili b2)</small><b>…</b></div>
 <div class="co-tile" data-tile="viol"><small>parova x → y s oznakom y ≤ x</small><b>…</b></div>
 <div class="co-tile" data-tile="pair"><small>kliknite dva događaja: što oznake kažu?</small><b>…</b></div>
</div>
<div class="co-foot">Model: stvarna vremena u sekundama nakon 10:00:00; satovi S i A točni, satu B dodaje se odstupanje. „Dogodilo se prije” računa se iz dijagrama (isti čvor ili poruka, pa prijelazno). Lamport: lokalni događaj +1, primanje max(t, t iz poruke) + 1. Vektor ⟨S, A, B⟩: primanje najveća vrijednost po mjestima, pa +1 na svom mjestu.</div>`;
    const svg = root.querySelector('svg');
    const NS = 'http://www.w3.org/2000/svg';
    const el = (n, a, txt) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (txt !== undefined) e.textContent = txt; return e; };
    const Y = { S: 52, A: 132, B: 212 };
    const x = (t) => 160 + (t - 3) * 175;

    const phys = (n) => { const e = EV[idx[n]]; return e[2] + (e[1] === 'B' ? st.skew : 0); };
    const label = (n) => (st.mode === 'phys' ? clock(phys(n)) : st.mode === 'lamport' ? String(L[n]) : `⟨${V[n].join(',')}⟩`);
    // Does the chosen timestamp say y is "later" than x? (vector: strictly greater)
    const later = (a, b) => {
      if (st.mode === 'phys') return phys(b) > phys(a);
      if (st.mode === 'lamport') return L[b] > L[a] || (L[b] === L[a] && b[0] > a[0]);
      return vrel(V[a], V[b]) === '<';
    };

    function draw() {
      svg.replaceChildren();
      NODES.forEach((n) => {
        svg.appendChild(el('line', { x1: 120, y1: Y[n], x2: 1010, y2: Y[n], stroke: '#8a99a6', 'stroke-width': 2 }));
        svg.appendChild(el('text', { x: 10, y: Y[n] + 5, 'font-size': 15, 'font-weight': 700, fill: '#18344b' }, LANE[n]));
      });
      const bad = new Set();
      EV.forEach(([n, node, t, from]) => {
        if (!from) return;
        const f = EV[idx[from]];
        svg.appendChild(el('line', { x1: x(f[2]), y1: Y[f[1]], x2: x(t), y2: Y[node], stroke: '#3886ad', 'stroke-width': 2.4 }));
        const mx = x(f[2]) + (x(t) - x(f[2])) * .4, my = Y[f[1]] + (Y[node] - Y[f[1]]) * .4;
        svg.appendChild(el('text', { x: mx + (Y[node] > Y[f[1]] ? 9 : -9), y: my + 4, 'font-size': 13, 'font-weight': 700, fill: '#3886ad', 'text-anchor': Y[node] > Y[f[1]] ? 'start' : 'end' }, MSG[from]));
      });
      let viol = 0;
      EV.forEach((a, i) => EV.forEach((b, j) => { if (HB[i][j] && !later(a[0], b[0])) { viol += 1; bad.add(b[0]); bad.add(a[0]); } }));
      EV.forEach(([n, node, t]) => {
        const g = el('g', { class: 'co-ev', tabindex: 0, 'data-ev': n, role: 'button', 'aria-label': `događaj ${n}` });
        const picked = st.pick.includes(n);
        g.appendChild(el('circle', { cx: x(t), cy: Y[node], r: picked ? 10 : 7, fill: bad.has(n) && st.mode === 'phys' ? '#b33e44' : '#18344b', stroke: picked ? '#f0b429' : 'white', 'stroke-width': picked ? 4 : 2 }));
        g.appendChild(el('text', { x: x(t), y: Y[node] - 12, 'font-size': 13, 'font-weight': 700, fill: '#546573', 'text-anchor': 'middle' }, n));
        const lab = label(n), w = lab.length * 8.4 + 12;
        g.appendChild(el('rect', { x: x(t) - w / 2, y: Y[node] + 13, width: w, height: 21, rx: 5, fill: '#eef5fa', stroke: '#b7d0e0' }));
        g.appendChild(el('text', { x: x(t), y: Y[node] + 28, 'font-size': 13.5, 'font-weight': 700, fill: '#18344b', 'text-anchor': 'middle', 'font-family': 'Menlo, Consolas, monospace' }, lab));
        svg.appendChild(g);
      });

      // Last write wins between the writes a1 (v1) and b2 (v2); v2 is the student's intended final version.
      let lww;
      if (st.mode === 'vector') lww = ['v2: ⟨1,1,0⟩ < ⟨3,2,2⟩', 'co-good'];
      else {
        const v2wins = later('a1', 'b2');
        const tie = st.mode === 'phys' && Math.abs(phys('a1') - phys('b2')) < 1e-9;
        lww = v2wins ? ['v2 (ispravno)', 'co-good'] : [tie ? 'isto vrijeme: v1?' : 'v1: v2 izgubljena!', 'co-bad'];
      }
      tile('lww', lww[0], lww[1]);
      tile('viol', st.mode === 'vector' ? '0 (vektor = uzročnost)' : String(viol), viol ? 'co-bad' : 'co-good');

      if (st.pick.length < 2) tile('pair', st.pick.length ? `${st.pick[0]} i …?` : 'odaberite dva');
      else {
        const [a, b] = st.pick, i = idx[a], j = idx[b];
        const truth = HB[i][j] ? `${a} → ${b}` : HB[j][i] ? `${b} → ${a}` : `${a} ∥ ${b}`;
        let says;
        if (st.mode === 'vector') {
          const r = vrel(V[a], V[b]);
          says = r === '<' ? `${a} → ${b}` : r === '>' ? `${b} → ${a}` : `${a} ∥ ${b}`;
        } else says = later(a, b) ? `${a} pa ${b}` : `${b} pa ${a}`;
        const ok = st.mode === 'vector' ? says === truth : (HB[i][j] ? later(a, b) : HB[j][i] ? later(b, a) : null);
        tile('pair', `stvarno ${truth}; oznake: ${says}${ok === null ? ' (ne zna da su konkurentni)' : ''}`, ok === null ? 'co-warn' : ok ? 'co-good' : 'co-bad');
      }
    }

    function tile(name, value, cls) {
      const t = root.querySelector(`[data-tile="${name}"]`);
      t.querySelector('b').textContent = value;
      t.classList.remove('co-good', 'co-bad', 'co-warn');
      if (cls) t.classList.add(cls);
    }

    function sync() {
      root.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('co-on', b.dataset.mode === st.mode));
      root.querySelectorAll('[data-skew]').forEach((b) => { b.classList.toggle('co-on', Number(b.dataset.skew) === st.skew); b.disabled = st.mode !== 'phys'; });
      draw();
    }

    function pick(n) {
      st.pick = st.pick.includes(n) ? st.pick.filter((p) => p !== n) : [...st.pick, n].slice(-2);
      draw();
    }

    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) {
        if (b.dataset.mode) st.mode = b.dataset.mode;
        if (b.dataset.skew !== undefined) st.skew = Number(b.dataset.skew);
        sync();
        return;
      }
      const g = e.target.closest('[data-ev]');
      if (g) pick(g.dataset.ev);
    });
    root.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'BUTTON' || e.target.dataset.ev) e.stopPropagation();
      if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.ev) { e.preventDefault(); pick(e.target.dataset.ev); }
    });
    sync();
  }

  if (!document.getElementById('co-style')) {
    const style = document.createElement('style');
    style.id = 'co-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.co-widget').forEach(init);
})();
