/* Read and write quorums: does a read see the last write? (2026-12-09).
   Self-contained widget for the Lecture 06 slide "Simulator: kvorumi"; no libraries, no network.
   Usage: <div class="qu-widget"></div><script src="assets/quorum.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (shown in the footer): n replicas all start with v1. Click a replica to take it down or bring it back.
   "Upiši v2" sends v2 to every replica that is up and succeeds when at least w confirm; replicas that are down
   miss it (they keep v1 when they come back, until repaired). "Čitaj" asks r replicas that are up, chosen in the
   worst case: replicas with the oldest version first. The read succeeds when r replicas answer and returns the
   newest version among the answers (versions carry a counter). As in Kleppmann (2021/22) §5.2: if w + r > n,
   every read quorum overlaps every write quorum. */
(function () {
  'use strict';

  const CSS = `
.qu-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:9px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.qu-widget *{box-sizing:border-box}
.qu-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.qu-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.qu-lbl:first-child{margin-left:0}
.qu-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.qu-widget button:hover{background:#e7f3fb}
.qu-widget button.qu-on{background:#18344b;border-color:#18344b;color:#fff}
.qu-widget button.qu-act{background:#3886ad;border-color:#3886ad;color:#fff;font-weight:700}
.qu-widget button:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.qu-widget button:disabled{opacity:.4;cursor:default}
.qu-reps{display:flex;gap:12px;justify-content:center;min-height:118px;align-items:stretch}
.qu-widget button.qu-rep{flex:0 0 150px;border-radius:12px;font-size:16px;display:grid;gap:4px;align-content:center;justify-items:center;padding:10px;border-radius:12px;border:2px solid #a3c9dc;background:#fff;cursor:pointer}
.qu-rep b{font-size:19px}
.qu-rep span{font-family:Menlo,Consolas,monospace;font-size:20px;font-weight:700}
.qu-rep small{font-size:13.5px;color:#546573;min-height:17px}
.qu-widget button.qu-rep.qu-down{border-color:#b33e44;background:#fdf3f3;border-style:dashed}
.qu-rep.qu-down span{color:#b33e44}
.qu-rep.qu-w{box-shadow:inset 0 -6px 0 #3886ad}
.qu-rep.qu-r{outline:3px solid #b56a21;outline-offset:2px}
.qu-res{display:grid;grid-template-columns:1fr 1fr 1.4fr;gap:10px}
.qu-tile{padding:6px 12px;background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px;min-width:0}
.qu-tile small{display:block;font-size:14px;color:#546573}
.qu-tile b{display:block;font-size:21px;line-height:1.2}
.qu-tile.qu-good{border-left-color:#3d7f4f;background:#f1f8f3}
.qu-tile.qu-bad{border-left-color:#b33e44;background:#fdf3f3}
.qu-tile.qu-warn{border-left-color:#b56a21;background:#fff6ea}
.qu-foot{font-size:13.5px;color:#546573}
`;

  function init(root) {
    const st = { n: 3, w: 2, r: 2, down: new Set(), vals: [], written: false, wrote: [], read: null };
    const reset = () => { st.vals = Array(st.n).fill(1); st.down = new Set(); st.written = false; st.wrote = []; st.read = null; };
    reset();
    root.innerHTML = `
<div class="qu-row"><span class="qu-lbl">Replika n:</span><button type="button" data-n="3">3</button><button type="button" data-n="5">5</button>
 <span class="qu-lbl">Upis čeka w:</span><span data-wbtns></span>
 <span class="qu-lbl">Čitanje pita r:</span><span data-rbtns></span></div>
<div class="qu-row"><button type="button" class="qu-act" data-do="write">Upiši v2</button><button type="button" class="qu-act" data-do="read">Čitaj</button><button type="button" data-do="repair">Popravi zaostale (anti-entropija)</button><button type="button" data-do="reset">Ispočetka</button>
 <span class="qu-lbl">Kliknite repliku da ispadne ili se vrati.</span></div>
<div class="qu-reps"></div>
<div class="qu-res">
 <div class="qu-tile" data-tile="rule"><small>w + r &gt; n?</small><b>…</b></div>
 <div class="qu-tile" data-tile="write"><small>zadnji upis v2</small><b>…</b></div>
 <div class="qu-tile" data-tile="read"><small>zadnje čitanje (najgori izbor replika)</small><b>…</b></div>
</div>
<div class="qu-foot">Model: sve replike počinju s v1. Upis šalje v2 svim replikama koje rade i uspijeva ako potvrdi barem w. Replika koja je bila isključena ostaje na v1 dok je ne popravimo. Čitanje pita r replika koje rade, u najgorem slučaju one s najstarijom verzijom, i vraća najnoviju verziju među odgovorima. Kleppmann (2021/22) §5.2: ako je w + r &gt; n, svaki kvorum čitanja siječe svaki kvorum upisa.</div>`;
    const reps = root.querySelector('.qu-reps');

    function act(kind) {
      const up = [...Array(st.n).keys()].filter((i) => !st.down.has(i));
      if (kind === 'write') {
        if (up.length < st.w) { st.wrote = []; st.written = 'fail'; }
        else { up.forEach((i) => { st.vals[i] = 2; }); st.wrote = up; st.written = 'ok'; }
        st.read = null;
      } else if (kind === 'read') {
        if (up.length < st.r) st.read = { fail: true, asked: [] };
        else {
          const asked = [...up].sort((a, b) => st.vals[a] - st.vals[b] || a - b).slice(0, st.r);
          st.read = { fail: false, asked, got: Math.max(...asked.map((i) => st.vals[i])) };
        }
      } else if (kind === 'repair') {
        const newest = Math.max(...st.vals);
        up.forEach((i) => { st.vals[i] = newest; });
        st.read = null;
      } else if (kind === 'reset') reset();
      draw();
    }

    function draw() {
      root.querySelectorAll('[data-n]').forEach((b) => b.classList.toggle('qu-on', Number(b.dataset.n) === st.n));
      const btns = (k) => [...Array(st.n).keys()].map((i) => `<button type="button" data-${k}="${i + 1}" class="${st[k] === i + 1 ? 'qu-on' : ''}">${i + 1}</button>`).join('');
      root.querySelector('[data-wbtns]').innerHTML = btns('w');
      root.querySelector('[data-rbtns]').innerHTML = btns('r');
      reps.innerHTML = [...Array(st.n).keys()].map((i) => {
        const down = st.down.has(i), inW = st.written === 'ok' && st.wrote.includes(i), inR = st.read && !st.read.fail && st.read.asked.includes(i);
        const note = down ? 'ispala' : inR ? 'pitana za čitanje' : inW ? 'potvrdila upis' : '';
        return `<button type="button" class="qu-rep${down ? ' qu-down' : ''}${inW ? ' qu-w' : ''}${inR ? ' qu-r' : ''}" data-rep="${i}" aria-label="Replika ${'ABCDE'[i]}"><b>Replika ${'ABCDE'[i]}</b><span>v${st.vals[i]}</span><small>${note}</small></button>`;
      }).join('');
      const ok = st.w + st.r > st.n;
      tile('rule', `${st.w} + ${st.r} ${ok ? '>' : '≤'} ${st.n}: ${ok ? 'kvorumi se sijeku' : 'ne moraju se sjeći'}`, ok ? 'qu-good' : 'qu-warn');
      tile('write', !st.written ? 'još nije' : st.written === 'ok' ? `uspio (potvrdilo ${st.wrote.length})` : `nije uspio: rade manje od ${st.w}`, !st.written ? null : st.written === 'ok' ? 'qu-good' : 'qu-bad');
      if (!st.read) tile('read', 'još nije');
      else if (st.read.fail) tile('read', `nije uspjelo: rade manje od ${st.r}`, 'qu-bad');
      else {
        const fresh = st.written === 'ok' ? st.read.got === 2 : true;
        tile('read', `vraća v${st.read.got}${st.written === 'ok' ? (fresh ? ': vidi zadnji upis' : ': propustilo zadnji upis') : ''}`, fresh ? 'qu-good' : 'qu-bad');
      }
    }

    function tile(name, value, cls) {
      const t = root.querySelector(`[data-tile="${name}"]`);
      t.querySelector('b').textContent = value;
      t.classList.remove('qu-good', 'qu-bad', 'qu-warn');
      if (cls) t.classList.add(cls);
    }

    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.n) { st.n = Number(b.dataset.n); st.w = Math.floor(st.n / 2) + 1; st.r = st.w; reset(); }
      else if (b.dataset.w) { st.w = Number(b.dataset.w); st.read = null; }
      else if (b.dataset.r) { st.r = Number(b.dataset.r); st.read = null; }
      else if (b.dataset.rep !== undefined) { const i = Number(b.dataset.rep); if (st.down.has(i)) st.down.delete(i); else st.down.add(i); st.read = null; }
      else if (b.dataset.do) { act(b.dataset.do); return; }
      draw();
    });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'BUTTON') e.stopPropagation(); });
    draw();
  }

  if (!document.getElementById('qu-style')) {
    const style = document.createElement('style');
    style.id = 'qu-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.qu-widget').forEach(init);
})();
