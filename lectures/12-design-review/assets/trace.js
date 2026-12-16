/* One trace of "POST /predaje" in four situations: find the span that explains the slow or failed request (2026-12-10).
   Self-contained widget for the Lecture 12 slide "Simulator: trag zahtjeva"; no libraries, no network.
   Usage: <div class="tr-widget"></div><script src="assets/trace.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (illustrative durations, after the OpenTelemetry trace concepts and W3C Trace Context; shown in the
   footer): each span has a service, a parent, a start and a duration. Students first guess the culprit span
   by clicking it; the widget then shows the span's attributes and the explanation. */
(function () {
  'use strict';

  const CSS = `
.tr-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:9px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.tr-widget *{box-sizing:border-box}
.tr-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tr-lbl{font-size:15px;color:#546573;white-space:nowrap}
.tr-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.tr-widget button:hover{background:#e7f3fb}
.tr-widget button.tr-on{background:#18344b;border-color:#18344b;color:#fff}
.tr-widget button:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.tr-head{font-family:Menlo,Consolas,monospace;font-size:13.5px;color:#546573}
.tr-spans{display:grid;gap:4px;background:#fff;border:1.2px solid #c6dbe8;border-radius:10px;padding:8px 10px}
.tr-span{display:grid;grid-template-columns:250px 1fr 72px;align-items:center;gap:8px;border:none;background:none;padding:2px 4px;border-radius:6px;cursor:pointer;font:inherit;font-size:15px;text-align:left;color:#18344b}
.tr-span:hover{background:#eef5fa}
.tr-span.tr-pick{outline:2px solid #3886ad}
.tr-track{position:relative;height:22px}
.tr-track i{position:absolute;top:2px;height:18px;border-radius:5px;background:#3886ad}
.tr-track i.tr-err{background:#b33e44}
.tr-track i.tr-retry{background:#b56a21}
.tr-dur{font-size:14px;text-align:right}
.tr-info{background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px;padding:8px 12px;min-height:74px;font-size:15.5px}
.tr-info.tr-good{border-left-color:#3d7f4f}.tr-info.tr-miss{border-left-color:#b56a21}
.tr-foot{font-size:13.5px;color:#546573}
`;

  // [name, depth, start ms, duration ms, kind ('', 'err', 'retry'), attributes]
  const SCEN = {
    ok: { t: 'normalno', total: 240, culprit: -1, why: 'Sve u redu: 240 ms, nijedan raspon se ne ističe. Trag je koristan i kad ništa nije pošlo krivo: pokazuje očekivani oblik.', spans: [
      ['Portal: POST /predaje', 0, 0, 240, '', 'http.status = 201'], ['Predaje: spremi', 1, 10, 220, '', 'predaja = 7731'], ['Baza: INSERT predaje', 2, 20, 30, '', 'redaka = 1'],
      ['Provjera plagijata: pokreni', 2, 60, 120, '', 'asinkrono = ne'], ['Obavijesti: objavi', 2, 190, 15, '', 'kanal = predaje']] },
    slow: { t: 'spora provjera', total: 2900, culprit: 3, why: 'Provjera plagijata traje 2,6 s, a Predaje je čeka sinkrono. Ostali rasponi su kratki: prosjek po usluzi to ne bi pokazao. Popravak: asinkrono kroz red (10) ili rok i prekidač (08).', spans: [
      ['Portal: POST /predaje', 0, 0, 2900, '', 'http.status = 201'], ['Predaje: spremi', 1, 10, 2880, '', 'predaja = 7731'], ['Baza: INSERT predaje', 2, 20, 30, '', 'redaka = 1'],
      ['Provjera plagijata: pokreni', 2, 60, 2600, '', 'veličina = 48 MB'], ['Obavijesti: objavi', 2, 2670, 15, '', 'kanal = predaje']] },
    retry: { t: 'ponavljanja', total: 3400, culprit: 2, why: 'Baza tri puta istekne (1 s), četvrti pokušaj uspije: zahtjev je spor, ali na kraju 201. Bez traga vidimo samo „spor zahtjev”; s tragom vidimo ponavljanja (03, 08) i uzrok u bazi.', spans: [
      ['Portal: POST /predaje', 0, 0, 3400, '', 'http.status = 201'], ['Predaje: spremi', 1, 10, 3380, '', 'predaja = 7731'],
      ['Baza: INSERT (pokušaj 1–3)', 2, 20, 3000, 'retry', 'greška = istek 1000 ms ×3'], ['Baza: INSERT (pokušaj 4)', 2, 3030, 30, '', 'redaka = 1'],
      ['Obavijesti: objavi', 2, 3080, 15, '', 'kanal = predaje']] },
    lost: { t: '„predaja je nestala”', total: 260, culprit: 4, why: 'Portal je vratio 201, a objava u red nije uspjela (posrednik nedostupan) i greška je progutana. Predaja je u bazi, ali Ocjene i Obavijesti nikad nisu saznale. Popravak: outbox (08) i metrika „spremljeno − objavljeno”.', spans: [
      ['Portal: POST /predaje', 0, 0, 260, '', 'http.status = 201'], ['Predaje: spremi', 1, 10, 240, '', 'predaja = 7732'], ['Baza: INSERT predaje', 2, 20, 30, '', 'redaka = 1'],
      ['Provjera plagijata: pokreni', 2, 60, 120, '', 'asinkrono = ne'], ['Obavijesti: objavi', 2, 190, 50, 'err', 'greška = posrednik nedostupan (zanemareno)']] },
  };

  function init(root) {
    const st = { s: 'slow', pick: null };
    root.innerHTML = `
<div class="tr-row"><span class="tr-lbl">Situacija:</span>${Object.entries(SCEN).map(([k, v]) => `<button type="button" data-s="${k}">${v.t}</button>`).join('')}</div>
<div class="tr-head">traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01</div>
<div class="tr-spans"></div>
<div class="tr-info" aria-live="polite"></div>
<div class="tr-foot">Model (ilustrativna trajanja): jedan trag zahtjeva POST /predaje; svaki raspon (span) ima uslugu, roditelja, početak i trajanje. Kliknite raspon za koji mislite da objašnjava problem. Prema OpenTelemetry i W3C Trace Context.</div>`;
    function draw() {
      const sc = SCEN[st.s];
      root.querySelector('.tr-spans').innerHTML = sc.spans.map(([n, d, s, dur, kind], i) => {
        const l = (s / sc.total) * 100, w = Math.max((dur / sc.total) * 100, 0.8);
        return `<button type="button" class="tr-span ${st.pick === i ? 'tr-pick' : ''}" data-i="${i}"><span style="padding-left:${d * 16}px">${n}</span><span class="tr-track"><i class="${kind ? `tr-${kind}` : ''}" style="left:${l}%;width:${w}%"></i></span><span class="tr-dur">${dur} ms</span></button>`;
      }).join('');
      const info = root.querySelector('.tr-info');
      info.className = 'tr-info';
      if (st.pick === null) info.innerHTML = 'Koji raspon objašnjava situaciju? Kliknite jedan.';
      else {
        const sp = sc.spans[st.pick];
        const hit = st.pick === sc.culprit || sc.culprit < 0;
        info.classList.add(hit ? 'tr-good' : 'tr-miss');
        info.innerHTML = `<b>${sp[0]}</b>: ${sp[3]} ms, ${sp[5]}.<br>${hit ? sc.why : 'Nije taj: pogledajte koji raspon ima neobično trajanje, ponavljanja ili grešku.'}`;
      }
      root.querySelectorAll('[data-s]').forEach((b) => b.classList.toggle('tr-on', b.dataset.s === st.s));
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.s) { st.s = b.dataset.s; st.pick = null; }
      else if (b.dataset.i !== undefined) st.pick = Number(b.dataset.i);
      draw();
    });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'BUTTON') e.stopPropagation(); });
    draw();
  }

  if (!document.getElementById('tr-style')) {
    const style = document.createElement('style');
    style.id = 'tr-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.tr-widget').forEach(init);
})();
