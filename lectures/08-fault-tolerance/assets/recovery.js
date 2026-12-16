/* Crash during request processing: what is saved, sent and answered after recovery (2026-12-09).
   Self-contained widget for the Lecture 08 slide "Simulator: rušenje usred obrade"; no libraries, no network.
   Usage: <div class="rc-widget"></div><script src="assets/recovery.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (shown in the footer): one submission request. Order "spremi pa pošalji": save (with the idempotency key
   in the same transaction, as in Lecture 03), send e-mail, reply. Order "pošalji pa spremi": send, save, reply.
   Outbox: save submission + key + outbox row in one transaction, reply; a relay later sends every unmarked row
   and marks it. The server may crash after step k of the first attempt; the relay may crash between sending and
   marking. After a crash the server restarts (memory lost, database kept) and the relay resumes. The portal gets
   no reply after a crash and may retry once: without a key (the server treats it as a new request) or with the
   same key (the server finds the key and returns the stored reply without doing the work again). */
(function () {
  'use strict';

  const ORDERS = {
    save: { label: 'spremi pa pošalji', steps: ['spremi predaju (+ključ)', 'pošalji e-poštu', 'odgovori portalu'] },
    send: { label: 'pošalji pa spremi', steps: ['pošalji e-poštu', 'spremi predaju (+ključ)', 'odgovori portalu'] },
    outbox: { label: 'outbox', steps: ['spremi predaju + ključ + outbox', 'odgovori portalu'] },
  };
  const RETRY = [['none', 'ne ponavlja'], ['nokey', 'ponavlja bez ključa'], ['key', 'ponavlja s ključem']];

  const CSS = `
.rc-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:9px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.rc-widget *{box-sizing:border-box}
.rc-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rc-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.rc-lbl:first-child{margin-left:0}
.rc-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.rc-widget button:hover{background:#e7f3fb}
.rc-widget button.rc-on{background:#18344b;border-color:#18344b;color:#fff}
.rc-widget button:disabled{opacity:.35;cursor:default}
.rc-widget button:focus-visible,.rc-widget input:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.rc-check{display:flex;align-items:center;gap:5px;font-size:15px;white-space:nowrap;margin-left:6px}
.rc-check input{margin:0;accent-color:#3886ad}
.rc-main{display:grid;grid-template-columns:1fr 330px;gap:10px}
.rc-trace{background:#fff;border:1.2px solid #c6dbe8;border-radius:10px;padding:8px 12px;display:grid;gap:3px;align-content:start;min-height:250px;font-size:15.5px}
.rc-trace .rc-h{font-weight:700;margin-top:4px}
.rc-trace .rc-h:first-child{margin-top:0}
.rc-trace .rc-bad{color:#b33e44;font-weight:700}
.rc-trace .rc-ok{color:#3d7f4f}
.rc-trace .rc-warn{color:#b56a21}
.rc-res{display:grid;gap:8px;align-content:start}
.rc-tile{padding:6px 12px;background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px}
.rc-tile small{display:block;font-size:14px;color:#546573}
.rc-tile b{display:block;font-size:22px;line-height:1.15}
.rc-tile.rc-good{border-left-color:#3d7f4f;background:#f1f8f3}
.rc-tile.rc-bad{border-left-color:#b33e44;background:#fdf3f3}
.rc-tile.rc-warn{border-left-color:#b56a21;background:#fff6ea}
.rc-foot{font-size:13.5px;color:#546573}
`;

  function run(st) {
    const db = { predaje: 0, keys: new Set(), outbox: [] };
    const trace = [];
    let emails = 0, replied = false;
    const steps = ORDERS[st.order].steps;
    const step = (name, attempt) => {
      if (name.startsWith('spremi')) {
        db.predaje += 1; db.keys.add(attempt.key);
        if (st.order === 'outbox') db.outbox.push({ sent: false });
        trace.push(['rc-ok', `${name}: ${st.order === 'outbox' ? 'predaja i zapis u outboxu' : 'predaja'} spremljeni (predaja br. ${db.predaje})`]);
      } else if (name.startsWith('pošalji')) {
        emails += 1; trace.push(['rc-ok', `e-pošta poslana (${emails}.)`]);
      } else { replied = true; trace.push(['rc-ok', 'portal dobiva „spremljeno”']); }
    };
    const relay = () => {
      db.outbox.forEach((row, i) => {
        if (row.sent) return;
        emails += 1; trace.push(['rc-ok', `relej šalje e-poštu za zapis ${i + 1} (${emails}.)`]);
        if (st.relayCrash && !row.crashed) { row.crashed = true; trace.push(['rc-bad', '⚡ relej se ruši prije označavanja; nakon pokretanja šalje ponovno']); emails += 1; trace.push(['rc-warn', `relej šalje istu e-poštu (${emails}.)`]); }
        row.sent = true;
      });
    };
    const attempt = (n, crashAfter, key) => {
      trace.push(['rc-h', `${n}. pokušaj${key ? ` (ključ ${key})` : ' (bez ključa)'}`]);
      if (key && db.keys.has(key)) { replied = true; trace.push(['rc-ok', 'ključ već postoji: vraća spremljeni odgovor, posao se ne ponavlja']); return true; }
      const k = { key: key || `novi-${n}` };
      for (let i = 0; i < steps.length; i += 1) {
        step(steps[i], k);
        if (crashAfter === i + 1) { trace.push(['rc-bad', `⚡ poslužitelj se ruši nakon koraka ${i + 1}; memorija nestaje`]); return false; }
      }
      return true;
    };
    const key = st.retry === 'key' ? 'K7' : null;
    const ok = attempt(1, st.crash, key);
    if (st.order === 'outbox') { trace.push(['rc-h', 'relej (u pozadini)']); relay(); }
    if (!ok) {
      if (st.retry === 'none') trace.push(['rc-warn', 'portal ne dobiva odgovor i ne ponavlja']);
      else {
        attempt(2, 0, st.retry === 'key' ? 'K7' : null);
        if (st.order === 'outbox') relay();
      }
    }
    return { predaje: db.predaje, emails, replied, trace };
  }

  function init(root) {
    const st = { order: 'save', crash: 1, retry: 'nokey', relayCrash: false };
    root.innerHTML = `
<div class="rc-row"><span class="rc-lbl">Redoslijed:</span>${Object.entries(ORDERS).map(([k, o]) => `<button type="button" data-order="${k}">${o.label}</button>`).join('')}
 <span class="rc-lbl">Rušenje:</span><span data-crashes></span></div>
<div class="rc-row"><span class="rc-lbl">Portal nakon isteka:</span>${RETRY.map(([k, t]) => `<button type="button" data-retry="${k}">${t}</button>`).join('')}
 <label class="rc-check"><input type="checkbox" data-relay> relej se ruši između slanja i označavanja</label></div>
<div class="rc-main"><div class="rc-trace" aria-live="polite"></div><div class="rc-res">
 <div class="rc-tile" data-tile="p"><small>predaja u bazi (cilj: 1)</small><b>…</b></div>
 <div class="rc-tile" data-tile="e"><small>poslanih e-poruka (cilj: 1)</small><b>…</b></div>
 <div class="rc-tile" data-tile="r"><small>portal dobio odgovor</small><b>…</b></div></div></div>
<div class="rc-foot">Model: jedan zahtjev za predaju. Ključ idempotentnosti sprema se u istoj transakciji s predajom (03). Nakon rušenja poslužitelj se ponovno pokreće bez memorije, a baza ostaje. Outbox: relej šalje svaki neoznačeni zapis i zatim ga označi. Portal bez odgovora ponavlja jednom.</div>`;
    const trace = root.querySelector('.rc-trace');

    function draw() {
      const steps = ORDERS[st.order].steps;
      if (st.crash > steps.length - 1) st.crash = steps.length - 1;
      root.querySelector('[data-crashes]').innerHTML = [0, ...steps.slice(0, -1).map((_, i) => i + 1)].map((k) => `<button type="button" data-crash="${k}" class="${st.crash === k ? 'rc-on' : ''}">${k === 0 ? 'nema' : `nakon koraka ${k}`}</button>`).join('');
      root.querySelectorAll('[data-order]').forEach((b) => b.classList.toggle('rc-on', b.dataset.order === st.order));
      root.querySelectorAll('[data-retry]').forEach((b) => b.classList.toggle('rc-on', b.dataset.retry === st.retry));
      const rel = root.querySelector('[data-relay]');
      rel.disabled = st.order !== 'outbox'; if (rel.disabled) { rel.checked = false; st.relayCrash = false; }
      const r = run(st);
      const steps2 = steps.map((s, i) => `${i + 1}. ${s}`).join(' → ');
      trace.innerHTML = `<div class="rc-warn">Koraci: ${steps2}</div>` + r.trace.map(([c, t]) => `<div class="${c}">${t}</div>`).join('');
      tile('p', String(r.predaje), r.predaje === 1 ? 'rc-good' : 'rc-bad');
      tile('e', String(r.emails), r.emails === 1 ? 'rc-good' : r.emails === 0 ? 'rc-bad' : 'rc-warn');
      tile('r', r.replied ? 'da' : 'ne', r.replied ? 'rc-good' : 'rc-bad');
    }
    function tile(name, v, cls) {
      const t = root.querySelector(`[data-tile="${name}"]`);
      t.querySelector('b').textContent = v;
      t.classList.remove('rc-good', 'rc-bad', 'rc-warn'); t.classList.add(cls);
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.order) st.order = b.dataset.order;
      if (b.dataset.crash !== undefined) st.crash = Number(b.dataset.crash);
      if (b.dataset.retry) st.retry = b.dataset.retry;
      draw();
    });
    root.addEventListener('change', (e) => { if (e.target.matches('[data-relay]')) { st.relayCrash = e.target.checked; draw(); } });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') e.stopPropagation(); });
    draw();
  }

  if (!document.getElementById('rc-style')) {
    const style = document.createElement('style');
    style.id = 'rc-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.rc-widget').forEach(init);
})();
