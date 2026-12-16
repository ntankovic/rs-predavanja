/* Where authorization checks run: gateway, service, and trusting the internal network (2026-12-10).
   Self-contained widget for the Lecture 12 slide "Simulator: tko smije?"; no libraries, no network.
   Usage: <div class="ac-widget"></div><script src="assets/access.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (after OWASP API1:2023, RFC 7519 and NIST SP 800-207; shown in the footer): six requests reach the
   service Predaje. External requests pass the gateway; internal ones come straight from the cluster.
   Switches: the gateway verifies the token (signature, exp); Predaje verifies the token and the object owner
   (owner, the team's mentor, or the Ocjene service may read); Predaje trusts every request from the internal
   network. Calls from the gateway are internal too, so trusting the network skips Predaje's own checks. */
(function () {
  'use strict';

  const CSS = `
.ac-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:9px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.ac-widget *{box-sizing:border-box}
.ac-row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.ac-check{display:flex;align-items:center;gap:6px;font-size:15.5px;white-space:nowrap}
.ac-check input{margin:0;accent-color:#3886ad;width:16px;height:16px}
.ac-widget input:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.ac-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ac-tile{background:#fff;border:1.2px solid #c6dbe8;border-left:6px solid #3886ad;border-radius:10px;padding:6px 12px}
.ac-tile small{display:block;font-size:14px;color:#546573}
.ac-tile b{font-size:24px}
.ac-tile.ac-bad{border-left-color:#b33e44}.ac-tile.ac-warn{border-left-color:#b56a21}.ac-tile.ac-ok{border-left-color:#3d7f4f}
.ac-widget table{width:100%;border-collapse:collapse;font-size:15px;background:#fff;border:1.2px solid #c6dbe8;border-radius:10px;overflow:hidden}
.ac-widget th{text-align:left;font-size:14px;color:#546573;font-weight:600;padding:5px 10px;border-bottom:1.2px solid #c6dbe8}
.ac-widget td{padding:5px 10px;border-bottom:1px solid #e3edf3}
.ac-widget tr:last-child td{border-bottom:none}
.ac-yes{color:#3d7f4f;font-weight:700}.ac-no{color:#b33e44;font-weight:700}
.ac-wrong td{background:#fdf3f3}
.ac-foot{font-size:13.5px;color:#546573}
`;

  // via: 'gateway' (external) or 'internal'; token: 'ok' | 'expired' | 'none'; who may read: owner, mentor, service.
  const REQS = [
    { t: 'Student 1042 čita svoju predaju 7731', via: 'gateway', token: 'ok', may: true },
    { t: 'Student 1042 čita tuđu predaju 7732', via: 'gateway', token: 'ok', may: false },
    { t: 'Mentor M5 čita predaju 7732 svog tima', via: 'gateway', token: 'ok', may: true },
    { t: 'Student 1042 s isteklim tokenom', via: 'gateway', token: 'expired', may: false },
    { t: 'Zahtjev bez tokena iz interne mreže', via: 'internal', token: 'none', may: false },
    { t: 'Usluga Ocjene čita predaju (token usluge)', via: 'internal', token: 'ok', may: true },
  ];

  function decide(r, st) {
    if (r.via === 'gateway' && st.gw && r.token !== 'ok') return [false, 'ulaz: token nevaljan ili istekao'];
    if (st.trust) return [true, 'Predaje: zahtjev iz interne mreže, bez provjere'];
    if (!st.svc) return [true, 'Predaje: bez provjere'];
    if (r.token === 'none') return [false, 'Predaje: nema tokena'];
    if (r.token === 'expired') return [false, 'Predaje: token istekao'];
    return r.may ? [true, 'Predaje: vlasnik, mentor ili usluga Ocjene'] : [false, 'Predaje: nije vlasnik ni mentor'];
  }

  function init(root) {
    const st = { gw: true, svc: false, trust: true };
    root.innerHTML = `
<div class="ac-row">
 <label class="ac-check"><input type="checkbox" data-k="gw"> ulaz (gateway) provjerava token</label>
 <label class="ac-check"><input type="checkbox" data-k="svc"> Predaje provjerava token i vlasnika predaje</label>
 <label class="ac-check"><input type="checkbox" data-k="trust"> Predaje vjeruje internoj mreži</label></div>
<div class="ac-tiles">
 <div class="ac-tile ac-ok"><small>ispravnih odluka</small><b data-t="ok"></b></div>
 <div class="ac-tile ac-bad"><small>dopušteno, a nije smjelo</small><b data-t="bad"></b></div>
 <div class="ac-tile ac-warn"><small>odbijeno, a smjelo je</small><b data-t="deny"></b></div></div>
<table><thead><tr><th>Zahtjev</th><th>Smije?</th><th>Ishod</th><th>Tko je odlučio</th></tr></thead><tbody></tbody></table>
<div class="ac-foot">Model: zahtjevi izvana idu preko ulaza; interni dolaze izravno iz klastera. I poziv s ulaza je za Predaje „interni”, pa povjerenje u mrežu preskače provjere usluge. Čitati smiju vlasnik, mentor tima i usluga Ocjene. Prema OWASP API1:2023, RFC 7519 i NIST SP 800-207.</div>`;
    function draw() {
      let ok = 0, bad = 0, deny = 0;
      root.querySelector('tbody').innerHTML = REQS.map((r) => {
        const [allow, why] = decide(r, st);
        const right = allow === r.may;
        if (right) ok += 1; else if (allow) bad += 1; else deny += 1;
        return `<tr class="${right ? '' : 'ac-wrong'}"><td>${r.t}</td><td>${r.may ? 'da' : 'ne'}</td><td class="${allow ? 'ac-yes' : 'ac-no'}">${allow ? 'dopušteno' : 'odbijeno'}</td><td>${why}</td></tr>`;
      }).join('');
      const set = (k, v) => { root.querySelector(`[data-t="${k}"]`).textContent = v; };
      set('ok', `${ok} od ${REQS.length}`); set('bad', bad); set('deny', deny);
      root.querySelectorAll('[data-k]').forEach((i) => { i.checked = st[i.dataset.k]; });
    }
    root.addEventListener('change', (e) => { if (e.target.dataset.k) { st[e.target.dataset.k] = e.target.checked; draw(); } });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') e.stopPropagation(); });
    draw();
  }

  if (!document.getElementById('ac-style')) {
    const style = document.createElement('style');
    style.id = 'ac-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.ac-widget').forEach(init);
})();
