/* Saga for a topic registration: local steps, compensation, and what another student sees (2026-12-09).
   Self-contained widget for the Lecture 09 slide "Simulator: saga"; no libraries, no network.
   Usage: <div class="sg-widget"></div><script src="assets/saga.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (after Garcia-Molina & Salem 1987 and microservices.io; shown in the footer): steps T1 reserve topic
   (Teme), T2 register team (Timovi), T3 mentor approves (Mentori), T4 e-mail the team (no compensation).
   A chosen step fails; already committed steps are compensated in reverse order. Option: e-mail right after
   T1 (then a later failure can only be "compensated" by an apology e-mail). Option: semantic lock: the topic
   is marked "na čekanju" until the saga ends, so other students see that it is not final. */
(function () {
  'use strict';

  const CSS = `
.sg-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:9px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.sg-widget *{box-sizing:border-box}
.sg-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.sg-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.sg-lbl:first-child{margin-left:0}
.sg-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.sg-widget button:hover{background:#e7f3fb}
.sg-widget button.sg-on{background:#18344b;border-color:#18344b;color:#fff}
.sg-widget button.sg-act{background:#3886ad;border-color:#3886ad;color:#fff;font-weight:700}
.sg-widget button:disabled{opacity:.35;cursor:default}
.sg-widget button:focus-visible,.sg-widget input:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.sg-check{display:flex;align-items:center;gap:5px;font-size:15px;white-space:nowrap;margin-left:6px}
.sg-check input{margin:0;accent-color:#3886ad}
.sg-steps{display:flex;gap:8px;flex-wrap:nowrap}
.sg-step{flex:1;background:#fff;border:1.5px solid #c6dbe8;border-top:6px solid #c6dbe8;border-radius:10px;padding:7px 10px;min-height:84px;font-size:15px}
.sg-step b{display:block;font-size:15.5px}
.sg-step small{display:block;font-size:13.5px;color:#546573;margin-top:3px}
.sg-step.sg-done{border-top-color:#3d7f4f}
.sg-step.sg-fail{border-top-color:#b33e44;background:#fdf3f3}
.sg-step.sg-comp{border-top-color:#b56a21;background:#fff6ea}
.sg-main{display:grid;grid-template-columns:1fr 300px;gap:10px}
.sg-log{background:#fff;border:1.2px solid #c6dbe8;border-radius:10px;padding:8px 12px;min-height:160px;font-size:15.5px;display:grid;gap:2px;align-content:start}
.sg-log div:last-child{font-weight:700}
.sg-view{background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px;padding:8px 12px}
.sg-view small{display:block;font-size:14px;color:#546573}
.sg-view b{display:block;font-size:22px;margin:4px 0}
.sg-foot{font-size:13.5px;color:#546573}
`;

  const BASE = [
    { id: 'T1', svc: 'Teme', act: 'rezerviraj temu 12', comp: 'otkaži rezervaciju', fail: 'tema je već zauzeta' },
    { id: 'T2', svc: 'Timovi', act: 'upiši tim T7', comp: 'ispiši tim', fail: 'tim T7 već ima temu' },
    { id: 'T3', svc: 'Mentori', act: 'mentor potvrđuje', comp: 'povuci potvrdu', fail: 'mentor odbija' },
    { id: 'T4', svc: 'Obavijesti', act: 'e-pošta timu', comp: null, fail: null },
  ];

  function run(st) {
    const steps = st.mailEarly ? [BASE[0], BASE[3], BASE[1], BASE[2]] : BASE.slice();
    const events = []; // [text, statuses, topicView]
    const status = steps.map(() => 'todo');
    let topic = 'slobodna';
    const snap = (t) => events.push([t, status.slice(), topic]);
    snap('Saga počinje: prijava teme 12 za tim T7.');
    let failed = -1;
    for (let i = 0; i < steps.length; i += 1) {
      const s = steps[i];
      if (s.id === st.fail) { status[i] = 'fail'; failed = i; snap(`${s.id} ${s.svc}: ne uspijeva (${s.fail}).`); break; }
      status[i] = 'done';
      if (s.id === 'T1') topic = st.lock ? 'na čekanju' : 'zauzeta';
      snap(`${s.id} ${s.svc}: ${s.act} (lokalna transakcija potvrđena).`);
    }
    if (failed < 0) { if (st.lock) topic = 'zauzeta'; snap('Saga završena: svi koraci potvrđeni.'); return { steps, events }; }
    for (let i = failed - 1; i >= 0; i -= 1) {
      const s = steps[i];
      status[i] = 'comp';
      if (s.comp) { if (s.id === 'T1') topic = 'slobodna'; snap(`C${s.id.slice(1)} ${s.svc}: ${s.comp} (kompenzacija).`); }
      else snap(`${s.id} ${s.svc}: e-pošta se ne može povući; šalje se nova: „prijava ipak nije uspjela”.`);
    }
    snap('Saga završena kompenzacijom: stanje je opet dosljedno.');
    return { steps, events };
  }

  function init(root) {
    const st = { fail: 'T3', mailEarly: false, lock: false, step: 0 };
    root.innerHTML = `
<div class="sg-row"><span class="sg-lbl">Ne uspijeva:</span>${['none', 'T1', 'T2', 'T3'].map((k) => `<button type="button" data-fail="${k}">${k === 'none' ? 'ništa' : k}</button>`).join('')}
 <label class="sg-check"><input type="checkbox" data-mail> e-pošta odmah nakon T1</label>
 <label class="sg-check"><input type="checkbox" data-lock> semantička brava („na čekanju”)</label></div>
<div class="sg-row"><button type="button" class="sg-act" data-next>Sljedeći korak ▶</button><button type="button" data-end>Do kraja</button><button type="button" data-reset>Ispočetka</button></div>
<div class="sg-steps"></div>
<div class="sg-main"><div class="sg-log" aria-live="polite"></div>
<div class="sg-view"><small>drugi student u tom trenutku vidi temu 12 kao</small><b data-topic>…</b><small data-topic-note></small></div></div>
<div class="sg-foot">Model: svaki korak je lokalna transakcija svoje usluge. Kad korak ne uspije, potvrđeni koraci kompenziraju se obrnutim redom. E-pošta nema kompenzaciju. Bez semantičke brave drugi korisnici vide međustanja kao konačna (saga nema izolaciju). Prema Garcia-Molina i Salem (1987) i microservices.io.</div>`;
    let r;
    const rebuild = () => { r = run(st); st.step = 0; };
    function draw() {
      const [, status, topic] = r.events[st.step];
      root.querySelector('.sg-steps').innerHTML = r.steps.map((s, i) => {
        const cls = { done: 'sg-done', fail: 'sg-fail', comp: 'sg-comp', todo: '' }[status[i]];
        const txt = { done: 'potvrđeno', fail: 'ne uspijeva', comp: s.comp ? `kompenzirano: ${s.comp}` : 'ne može se povući', todo: 'čeka' }[status[i]];
        return `<div class="sg-step ${cls}"><b>${s.id} ${s.svc}</b>${s.act}<small>${txt}</small></div>`;
      }).join('');
      root.querySelector('.sg-log').innerHTML = r.events.slice(0, st.step + 1).map(([t], i) => `<div>${i + 1}. ${t}</div>`).join('');
      root.querySelector('[data-topic]').textContent = topic;
      const final = st.step === r.events.length - 1;
      root.querySelector('[data-topic-note]').textContent = topic === 'zauzeta' && !final ? 'izgleda konačno, a saga još traje' : topic === 'na čekanju' ? 'zna da prijava nije gotova' : '';
      root.querySelector('[data-next]').disabled = final;
      root.querySelector('[data-end]').disabled = final;
      root.querySelectorAll('[data-fail]').forEach((b) => b.classList.toggle('sg-on', b.dataset.fail === (st.fail || 'none')));
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.fail) { st.fail = b.dataset.fail === 'none' ? null : b.dataset.fail; rebuild(); }
      else if (b.dataset.next !== undefined) st.step += 1;
      else if (b.dataset.end !== undefined) st.step = r.events.length - 1;
      else if (b.dataset.reset !== undefined) rebuild();
      draw();
    });
    root.addEventListener('change', (e) => {
      if (e.target.matches('[data-mail]')) st.mailEarly = e.target.checked;
      if (e.target.matches('[data-lock]')) st.lock = e.target.checked;
      rebuild(); draw();
    });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') e.stopPropagation(); });
    rebuild(); draw();
  }

  if (!document.getElementById('sg-style')) {
    const style = document.createElement('style');
    style.id = 'sg-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.sg-widget').forEach(init);
})();
