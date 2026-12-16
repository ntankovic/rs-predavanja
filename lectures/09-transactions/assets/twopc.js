/* Two-phase commit step by step: votes, coordinator crash, in-doubt participants (2026-12-09).
   Self-contained widget for the Lecture 09 slide "Simulator: dvofazna potvrda"; no libraries, no network.
   Usage: <div class="tp-widget"></div><script src="assets/twopc.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (after Kleppmann 2021/22 §7.1; shown in the footer): coordinator and two participants (Teme, Timovi).
   Phase 1: the coordinator sends prepare; a participant that votes yes writes its changes to disk and keeps its
   locks. Phase 2: the coordinator writes its decision to disk (commit only if all voted yes) and sends it.
   The coordinator may crash after sending prepare or after telling only Teme. A crashed coordinator recovers
   when you press "Koordinator se vraća": it reads its decision from disk, or aborts if none was written. */
(function () {
  'use strict';

  const CRASH = [['none', 'nema'], ['prepare', 'nakon slanja pripreme'], ['half', 'nakon odluke samo Temama']];
  const LABEL = { active: 'radi transakciju', prepared: 'pripremljena: drži zaključavanja', doubt: 'nesigurna: čeka odluku', commit: 'potvrđena', abort: 'poništena' };
  const COLOR = { active: '#3886ad', prepared: '#b56a21', doubt: '#b33e44', commit: '#3d7f4f', abort: '#546573' };

  const CSS = `
.tp-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:9px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.tp-widget *{box-sizing:border-box}
.tp-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tp-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.tp-lbl:first-child{margin-left:0}
.tp-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.tp-widget button:hover{background:#e7f3fb}
.tp-widget button.tp-on{background:#18344b;border-color:#18344b;color:#fff}
.tp-widget button.tp-act{background:#3886ad;border-color:#3886ad;color:#fff;font-weight:700}
.tp-widget button:disabled{opacity:.35;cursor:default}
.tp-widget button:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.tp-nodes{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.tp-node{background:#fff;border:1.5px solid #c6dbe8;border-left:7px solid #3886ad;border-radius:12px;padding:10px 14px;min-height:112px}
.tp-node b{display:block;font-size:19px}
.tp-node .tp-st{font-size:16px;font-weight:700;margin-top:4px}
.tp-node small{display:block;font-size:14px;color:#546573;margin-top:4px}
.tp-node.tp-down{background:#fdf3f3;border-style:dashed}
.tp-log{background:#fff;border:1.2px solid #c6dbe8;border-radius:10px;padding:8px 12px;min-height:150px;font-size:15.5px;display:grid;gap:2px;align-content:start}
.tp-log div:last-child{font-weight:700}
.tp-foot{font-size:13.5px;color:#546573}
`;

  function script(st) {
    // Returns a list of steps; each step is [text, state snapshot].
    const s = { coord: 'radi', decision: null, down: false, T: 'active', M: 'active', ev: [] };
    const out = [];
    const push = (t) => out.push([t, JSON.parse(JSON.stringify(s))]);
    push('Teme i Timovi izvode svoje lokalne transakcije za prijavu (tim T7, tema 12).');
    push('Portal traži potvrdu; koordinator šalje „pripremi” objema.');
    if (st.crash === 'prepare') {
      s.down = true; s.coord = 'ispao';
      if (st.vT) s.T = 'prepared'; else s.T = 'abort';
      if (st.vM) s.M = 'prepared'; else s.M = 'abort';
      push(`Koordinator se ruši. Teme ${st.vT ? 'glasa „da” i zapisuje promjene' : 'glasa „ne” i poništava'}; Timovi ${st.vM ? 'glasa „da”' : 'glasa „ne” i poništava'}.`);
      if (s.T === 'prepared') s.T = 'doubt';
      if (s.M === 'prepared') s.M = 'doubt';
      push(s.T === 'doubt' || s.M === 'doubt' ? 'Tko je rekao „da” ne smije sam odlučiti: čeka koordinatora i drži zaključavanja.' : 'Oba su rekla „ne”: nema nesigurnih.');
      return { out, recover: () => { s.down = false; s.coord = 'vratio se: na disku nema odluke'; s.decision = 'abort'; if (s.T === 'doubt') s.T = 'abort'; if (s.M === 'doubt') s.M = 'abort'; push('Koordinator se vraća, na disku nema odluke: šalje „poništi”. Zaključavanja se otpuštaju.'); return out; } };
    }
    s.T = st.vT ? 'prepared' : 'abort'; s.M = st.vM ? 'prepared' : 'abort';
    push(`Teme ${st.vT ? '„da”: zapisala promjene na disk, drži zaključavanja' : '„ne”: tema je već zauzeta, poništava'}. Timovi ${st.vM ? '„da”' : '„ne”: tim već ima temu, poništava'}.`);
    s.decision = st.vT && st.vM ? 'commit' : 'abort';
    s.coord = `odluka na disku: ${s.decision === 'commit' ? 'potvrdi' : 'poništi'}`;
    push(`Koordinator zapisuje odluku na disk: ${s.decision === 'commit' ? '„potvrdi” (svi su rekli „da”)' : '„poništi” (barem jedan „ne”)'}.`);
    if (st.crash === 'half') {
      if (s.T === 'prepared') s.T = s.decision;
      s.down = true; s.coord = 'ispao (odluka na disku)';
      if (s.M === 'prepared') s.M = 'doubt';
      push(`Odluka stiže samo Temama, zatim se koordinator ruši.${s.M === 'doubt' ? ' Timovi su nesigurni i čekaju.' : ''}`);
      return { out, recover: () => { s.down = false; s.coord = `vratio se: odluka ${s.decision === 'commit' ? 'potvrdi' : 'poništi'}`; if (s.M === 'doubt') s.M = s.decision; push('Koordinator se vraća, čita odluku s diska i šalje je ponovno. Svi završavaju isto.'); return out; } };
    }
    if (s.T === 'prepared') s.T = s.decision;
    if (s.M === 'prepared') s.M = s.decision;
    push(`Obje dobivaju odluku: ${s.decision === 'commit' ? 'prijava potvrđena u obje baze' : 'prijava poništena u obje baze'}.`);
    return { out, recover: null };
  }

  function init(root) {
    const st = { vT: true, vM: true, crash: 'none', step: 0, recovered: false };
    root.innerHTML = `
<div class="tp-row"><span class="tp-lbl">Glas Teme:</span><button type="button" data-vt="1">da</button><button type="button" data-vt="0">ne</button>
 <span class="tp-lbl">Glas Timovi:</span><button type="button" data-vm="1">da</button><button type="button" data-vm="0">ne</button>
 <span class="tp-lbl">Koordinator se ruši:</span>${CRASH.map(([k, t]) => `<button type="button" data-crash="${k}">${t}</button>`).join('')}</div>
<div class="tp-row"><button type="button" class="tp-act" data-next>Sljedeći korak ▶</button><button type="button" class="tp-act" data-recover>Koordinator se vraća</button><button type="button" data-reset>Ispočetka</button></div>
<div class="tp-nodes"><div class="tp-node" data-n="coord"></div><div class="tp-node" data-n="T"></div><div class="tp-node" data-n="M"></div></div>
<div class="tp-log" aria-live="polite"></div>
<div class="tp-foot">Model (Kleppmann 2021/22, §7.1): sudionik koji glasa „da” zapisuje promjene na disk i drži zaključavanja; koordinator potvrđuje samo ako su svi rekli „da” i odluku zapisuje na disk prije slanja. Nesigurni sudionik ne smije sam odlučiti. Bez isteka vremena i bez ponovnog slanja.</div>`;
    const log = root.querySelector('.tp-log');
    let sc;

    function rebuild() { sc = script(st); st.step = 0; st.recovered = false; }
    function draw() {
      const [, s] = sc.out[st.step];
      const node = (k, title, state, sub) => {
        const n = root.querySelector(`[data-n="${k}"]`);
        n.classList.toggle('tp-down', k === 'coord' && s.down);
        n.style.borderLeftColor = k === 'coord' ? (s.down ? '#b33e44' : '#3886ad') : COLOR[state];
        n.innerHTML = `<b>${title}</b><div class="tp-st" style="color:${k === 'coord' ? (s.down ? '#b33e44' : '#18344b') : COLOR[state]}">${k === 'coord' ? s.coord : LABEL[state]}</div><small>${sub}</small>`;
      };
      node('coord', 'Koordinator', null, s.decision ? `odluka: ${s.decision === 'commit' ? 'potvrdi' : 'poništi'}` : 'odluka još nije donesena');
      node('T', 'Teme', s.T, 'tema 12 → tim T7');
      node('M', 'Timovi', s.M, 'tim T7 → tema 12');
      log.innerHTML = sc.out.slice(0, st.step + 1).map(([t], i) => `<div>${i + 1}. ${t}</div>`).join('');
      root.querySelector('[data-next]').disabled = st.step >= sc.out.length - 1;
      root.querySelector('[data-recover]').disabled = !(sc.recover && !st.recovered && st.step >= sc.out.length - 1);
      root.querySelectorAll('[data-vt]').forEach((b) => b.classList.toggle('tp-on', (b.dataset.vt === '1') === st.vT));
      root.querySelectorAll('[data-vm]').forEach((b) => b.classList.toggle('tp-on', (b.dataset.vm === '1') === st.vM));
      root.querySelectorAll('[data-crash]').forEach((b) => b.classList.toggle('tp-on', b.dataset.crash === st.crash));
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.vt) { st.vT = b.dataset.vt === '1'; rebuild(); }
      else if (b.dataset.vm) { st.vM = b.dataset.vm === '1'; rebuild(); }
      else if (b.dataset.crash) { st.crash = b.dataset.crash; rebuild(); }
      else if (b.dataset.next !== undefined) st.step += 1;
      else if (b.dataset.recover !== undefined) { sc.out = sc.recover(); st.recovered = true; st.step = sc.out.length - 1; }
      else if (b.dataset.reset !== undefined) rebuild();
      draw();
    });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'BUTTON') e.stopPropagation(); });
    rebuild(); draw();
  }

  if (!document.getElementById('tp-style')) {
    const style = document.createElement('style');
    style.id = 'tp-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.tp-widget').forEach(init);
})();
