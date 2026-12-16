/* Raft leader election and log replication, slowed down (2026-12-09).
   Self-contained widget for the Lecture 07 slide "Simulator: Raft"; no libraries, no network.
   Usage: <div class="rf-widget"></div><script src="assets/raft.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Model (after Ongaro & Ousterhout 2014, §5; shown in the footer): 3 or 5 nodes; election timeout random in
   150–300 ms, heartbeat 50 ms, message delay 10–25 ms; simulated time runs slowed down. RequestVote with the
   up-to-date check (§5.4.1), one vote per term, majority of all nodes; AppendEntries with the previous-entry
   check, follower truncation on conflict, commit only by counting replicas of current-term entries (§5.4.2).
   Not modelled: no-op entry at the start of a term, client redirects and retries, snapshots, membership changes.
   Click a node to crash or restart it (a restarted node keeps term, vote and log: stable storage). */
(function () {
  'use strict';

  const HB = 50, TMIN = 150, TMAX = 300, DMIN = 10, DMAX = 25, STEP = 5;
  const ROLE = { F: 'sljedbenik', C: 'kandidat', L: 'vođa' };
  const ROLE_COLOR = { F: '#3886ad', C: '#b56a21', L: '#3d7f4f' };
  const TERM_FILL = ['#eef5fa', '#f1f8f3', '#fff6ea', '#f4effa', '#fdf3f3', '#eaf4f4'];
  const TERM_LINE = ['#a3c9dc', '#9cc9a9', '#e0b47e', '#b9a6d6', '#e3b9bc', '#8fc4c4'];

  const CSS = `
.rf-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:10px 14px;display:grid;gap:8px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:16px;line-height:1.25;text-align:left}
.rf-widget *{box-sizing:border-box}
.rf-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rf-lbl{font-size:15px;color:#546573;white-space:nowrap;margin-left:6px}
.rf-lbl:first-child{margin-left:0}
.rf-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.rf-widget button:hover{background:#e7f3fb}
.rf-widget button.rf-on{background:#18344b;border-color:#18344b;color:#fff}
.rf-widget button.rf-act{background:#3886ad;border-color:#3886ad;color:#fff;font-weight:700}
.rf-widget button.rf-act:disabled{opacity:.4;cursor:default}
.rf-widget button:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.rf-main{display:grid;grid-template-columns:400px 1fr;gap:10px}
.rf-svg{display:block;width:400px;height:300px;background:#fff;border:1.2px solid #c6dbe8;border-radius:10px}
.rf-svg text{font-family:Arial,sans-serif}
.rf-svg .rf-node{cursor:pointer}
.rf-logs{background:#fff;border:1.2px solid #c6dbe8;border-radius:10px;padding:8px 10px;display:grid;gap:6px;align-content:start}
.rf-lrow{display:grid;grid-template-columns:150px 1fr;gap:8px;align-items:center;min-height:40px}
.rf-lname{font-size:15px;font-weight:700;line-height:1.15}
.rf-lname small{display:block;font-weight:400;font-size:13px;color:#546573}
.rf-cells{display:flex;gap:3px;flex-wrap:nowrap;overflow:hidden}
.rf-cell{flex:0 0 46px;height:36px;border-radius:6px;border:1.5px solid;font-size:12px;display:grid;place-items:center;line-height:1.05;text-align:center;font-family:Menlo,Consolas,monospace}
.rf-cell.rf-com{box-shadow:inset 0 -5px 0 #3d7f4f}
.rf-down .rf-lname{color:#b33e44}
.rf-down .rf-cells{opacity:.45}
.rf-ev{font-size:14px;color:#18344b;background:#fff;border:1.2px solid #c6dbe8;border-radius:10px;padding:5px 10px;min-height:68px;display:grid;align-content:start}
.rf-ev div:first-child{font-weight:700}
.rf-foot{font-size:13px;color:#546573}
`;

  function init(root) {
    let n = 3, nodes, msgs, now, events, seed, cmdNo, running = true, speed = 0.12, part = null, last = 0;
    const rand = () => { seed = (seed + 0x6D2B79F5) | 0; let z = Math.imul(seed ^ (seed >>> 15), 1 | seed); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    const tmo = () => TMIN + rand() * (TMAX - TMIN);
    const name = (i) => 'ABCDE'[i];
    const majority = () => Math.floor(n / 2) + 1;
    const lastTerm = (nd) => (nd.log.length ? nd.log[nd.log.length - 1].term : 0);
    const pl = (k, one, many) => `${k} ${k >= 2 && k <= 4 ? one : many}`; // 2-4 čvora/glasa, 5 čvorova/glasova
    const ev = (t) => { events.unshift(`${Math.round(now)} ms: ${t}`); events.length = Math.min(events.length, 4); };

    function toggle(i) {
      const nd = nodes[i];
      nd.up = !nd.up;
      if (nd.up) { nd.role = 'F'; nd.timer = tmo(); nd.votes = new Set(); ev(`${name(nd.i)} se vraća kao sljedbenik (mandat ${nd.term}, dnevnik sačuvan)`); }
      else ev(`${name(nd.i)} ispada`);
    }
    function reset() {
      seed = 20261209; now = 0; msgs = []; events = []; cmdNo = 0; part = null;
      nodes = [...Array(n).keys()].map((i) => ({ i, up: true, role: 'F', term: 0, voted: null, log: [], commit: 0, timer: tmo(), votes: new Set(), next: [], match: [], hb: 0 }));
      ev(`${pl(n, 'čvora', 'čvorova')}, svi sljedbenici u mandatu 0`);
      const t = root.querySelector('[data-toggles]');
      if (t) t.innerHTML = nodes.map((nd) => `<button type="button" data-tog="${nd.i}">${name(nd.i)}</button>`).join(' ');
    }
    const linked = (a, b) => !part || part.has(a) === part.has(b);
    function send(from, to, m) { msgs.push({ from, to, at: now + DMIN + rand() * (DMAX - DMIN), sent: now, m }); }

    function stepDown(nd, term) { if (term > nd.term) { nd.term = term; nd.voted = null; } if (nd.role !== 'F') { nd.role = 'F'; } nd.timer = tmo(); }

    function startElection(nd) {
      nd.role = 'C'; nd.term += 1; nd.voted = nd.i; nd.votes = new Set([nd.i]); nd.timer = tmo();
      ev(`${name(nd.i)} nije čuo vođu: kandidat u mandatu ${nd.term}`);
      nodes.forEach((o) => { if (o.i !== nd.i) send(nd.i, o.i, { t: 'RV', term: nd.term, len: nd.log.length, lt: lastTerm(nd) }); });
      if (n === 1) becomeLeader(nd);
    }
    function becomeLeader(nd) {
      nd.role = 'L'; nd.next = nodes.map(() => nd.log.length); nd.match = nodes.map(() => 0); nd.hb = 0;
      ev(`${name(nd.i)} je vođa u mandatu ${nd.term} (${nd.votes.size} od ${pl(n, 'glasa', 'glasova')})`);
    }
    function replicate(nd) {
      nodes.forEach((o) => {
        if (o.i === nd.i) return;
        const prev = nd.next[o.i];
        send(nd.i, o.i, { t: 'AE', term: nd.term, prev, pt: prev ? nd.log[prev - 1].term : 0, entries: nd.log.slice(prev), commit: nd.commit });
      });
    }
    function advanceCommit(nd) {
      for (let k = nd.log.length; k > nd.commit; k -= 1) {
        const count = 1 + nodes.filter((o) => o.i !== nd.i && nd.match[o.i] >= k).length;
        if (count >= majority() && nd.log[k - 1].term === nd.term) {
          const was = nd.commit; nd.commit = k;
          ev(`${name(nd.i)} potvrđuje unose do ${k} (na ${count} od ${pl(n, 'čvora', 'čvorova')})`);
          if (was < k - 1) ev(`… i starije unose ${was + 1}–${k - 1} neizravno`);
          return;
        }
      }
    }

    function deliver(x) {
      const nd = nodes[x.to], m = x.m;
      if (m.term > nd.term) stepDown(nd, m.term);
      if (m.t === 'RV') {
        const ok = m.lt > lastTerm(nd) || (m.lt === lastTerm(nd) && m.len >= nd.log.length);
        const grant = m.term === nd.term && ok && (nd.voted === null || nd.voted === x.from);
        if (grant) { nd.voted = x.from; nd.timer = tmo(); }
        else if (m.term === nd.term && !ok && nd.voted === null) ev(`${name(nd.i)} odbija ${name(x.from)}: dnevnik kandidata nije ažuran`);
        send(nd.i, x.from, { t: 'RVR', term: nd.term, grant });
      } else if (m.t === 'RVR') {
        if (nd.role === 'C' && m.term === nd.term && m.grant) {
          nd.votes.add(x.from);
          if (nd.votes.size >= majority()) becomeLeader(nd);
        }
      } else if (m.t === 'AE') {
        let success = false;
        if (m.term === nd.term) {
          if (nd.role !== 'F') nd.role = 'F';
          nd.timer = tmo();
          if (nd.log.length >= m.prev && (m.prev === 0 || nd.log[m.prev - 1].term === m.pt)) {
            success = true;
            m.entries.forEach((e, k) => {
              const idx = m.prev + k;
              if (nd.log[idx] && nd.log[idx].term !== e.term) { nd.log.length = idx; ev(`${name(nd.i)} briše nepotvrđene unose od ${idx + 1}`); }
              if (!nd.log[idx]) nd.log.push(e);
            });
            nd.commit = Math.max(nd.commit, Math.min(m.commit, m.prev + m.entries.length));
          }
        }
        send(nd.i, x.from, { t: 'AER', term: nd.term, success, match: m.prev + m.entries.length });
      } else if (m.t === 'AER') {
        if (nd.role === 'L' && m.term === nd.term) {
          if (m.success) { nd.match[x.from] = Math.max(nd.match[x.from], m.match); nd.next[x.from] = nd.match[x.from]; advanceCommit(nd); }
          else nd.next[x.from] = Math.max(0, nd.next[x.from] - 1);
        }
      }
    }

    function tick() {
      now += STEP;
      const due = msgs.filter((x) => x.at <= now);
      msgs = msgs.filter((x) => x.at > now);
      due.forEach((x) => { if (nodes[x.to].up && nodes[x.from].up && linked(x.from, x.to)) deliver(x); });
      nodes.forEach((nd) => {
        if (!nd.up) return;
        if (nd.role === 'L') { nd.hb -= STEP; if (nd.hb <= 0) { replicate(nd); nd.hb = HB; } }
        else { nd.timer -= STEP; if (nd.timer <= 0) startElection(nd); }
      });
    }

    function write(i) {
      const nd = nodes[i];
      if (!nd.up || nd.role !== 'L') return;
      cmdNo += 1;
      nd.log.push({ term: nd.term, cmd: `p${cmdNo}` });
      ev(`portal šalje „predaja ${cmdNo}” vođi ${name(i)} (unos ${nd.log.length})`);
      replicate(nd); nd.hb = HB;
    }

    root.innerHTML = `
<div class="rf-row"><span class="rf-lbl">Čvorova:</span><button type="button" data-n="3">3</button><button type="button" data-n="5">5</button>
 <button type="button" data-run>❚❚ pauza</button><span class="rf-lbl">Brzina:</span><button type="button" data-sp="0.04">sporo</button><button type="button" data-sp="0.12">srednje</button><button type="button" data-sp="0.4">brzo</button>
 <button type="button" class="rf-act" data-write>Upiši predaju (vođi)</button><button type="button" data-part>Particija: vođa u manjini</button><button type="button" data-reset>Ispočetka</button></div>
<div class="rf-row"><span class="rf-lbl">Ispad ili povratak čvora:</span><span data-toggles></span></div>
<div class="rf-main"><svg class="rf-svg" viewBox="0 0 400 300" role="img" aria-label="Čvorovi, uloge, mandati i poruke u letu"></svg><div class="rf-logs"></div></div>
<div class="rf-ev"></div>
<div class="rf-foot">Klik na čvor ili gumb: ispad ili povratak (čvor pamti mandat, glas i dnevnik). Model: istek izbora slučajno 150–300 ms, otkucaj vođe 50 ms, kašnjenje poruke 10–25 ms; vrijeme je usporeno. Glasa se jednom po mandatu i samo za kandidata s barem jednako ažurnim dnevnikom; vođa potvrđuje unos svog mandata kad je na većini. Bez praznog unosa na početku mandata i bez ponovnog slanja s portala. Prema Ongaro i Ousterhout (2014), §5.</div>`;
    const svg = root.querySelector('svg'), logs = root.querySelector('.rf-logs'), evBox = root.querySelector('.rf-ev');
    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, a, txt) => { const e = document.createElementNS(NS, tag); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (txt !== undefined) e.textContent = txt; return e; };
    const pos = (i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [200 + 118 * Math.cos(a), 148 + 100 * Math.sin(a)]; };

    function draw() {
      svg.replaceChildren();
      if (part) {
        svg.appendChild(el('text', { x: 8, y: 292, 'font-size': 12, fill: '#b33e44', 'font-weight': 700 }, `⚡ particija: {${[...part].map(name).join(', ')}} | ostali`));
      }
      msgs.forEach((x) => {
        const [x1, y1] = pos(x.from), [x2, y2] = pos(x.to);
        const k = Math.min(1, (now - x.sent) / (x.at - x.sent));
        const cut = part && !linked(x.from, x.to);
        const col = x.m.t === 'RV' || x.m.t === 'RVR' ? '#b56a21' : '#3886ad';
        svg.appendChild(el('circle', { cx: x1 + (x2 - x1) * k, cy: y1 + (y2 - y1) * k, r: x.m.t.endsWith('R') ? 3.5 : 5, fill: cut ? '#c9ced3' : col, opacity: cut ? 0.6 : 0.9 }));
      });
      nodes.forEach((nd) => {
        const [x, y] = pos(nd.i);
        const g = el('g', { class: 'rf-node', 'data-node': nd.i, 'aria-label': `Čvor ${name(nd.i)}: ${nd.up ? ROLE[nd.role] : 'ispao'}` });
        const minority = part && part.has(nd.i);
        g.appendChild(el('circle', { cx: x, cy: y, r: 45, fill: !nd.up ? '#fdf3f3' : minority ? '#fff6ea' : '#fff', stroke: nd.up ? ROLE_COLOR[nd.role] : '#b33e44', 'stroke-width': nd.role === 'L' && nd.up ? 5 : 2.5, 'stroke-dasharray': nd.up ? '' : '6 4' }));
        if (nd.up && nd.role !== 'L') {
          const frac = Math.max(0, Math.min(1, nd.timer / TMAX));
          g.appendChild(el('rect', { x: x - 26, y: y + 22, width: 52, height: 5, rx: 2, fill: '#e6edf2' }));
          g.appendChild(el('rect', { x: x - 26, y: y + 22, width: 52 * frac, height: 5, rx: 2, fill: ROLE_COLOR[nd.role] }));
        }
        g.appendChild(el('text', { x, y: y - 8, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#18344b' }, name(nd.i)));
        g.appendChild(el('text', { x, y: y + 13, 'text-anchor': 'middle', 'font-size': 11, fill: nd.up ? ROLE_COLOR[nd.role] : '#b33e44', 'font-weight': 700 }, nd.up ? `${ROLE[nd.role]} · m${nd.term}` : 'ispao'));
        svg.appendChild(g);
      });
      logs.innerHTML = nodes.map((nd) => `<div class="rf-lrow${nd.up ? '' : ' rf-down'}"><div class="rf-lname">Čvor ${name(nd.i)}<small>mandat ${nd.term} · glas: ${nd.voted === null ? '–' : name(nd.voted)}</small></div><div class="rf-cells">${
        nd.log.slice(-10).map((e, k) => { const idx = nd.log.length - Math.min(10, nd.log.length) + k; return `<div class="rf-cell${idx < nd.commit ? ' rf-com' : ''}" style="background:${TERM_FILL[e.term % 6]};border-color:${TERM_LINE[e.term % 6]}">${idx + 1}<br>m${e.term}</div>`; }).join('') || '<span style="color:#8a99a6;font-size:13px">prazan dnevnik</span>'
      }</div></div>`).join('') + '<div class="rf-foot">Ćelija: indeks i mandat unosa; zelena crta = potvrđeno.</div>';
      evBox.innerHTML = events.map((e) => `<div>${e}</div>`).join('');
      const leaders = nodes.filter((x) => x.up && x.role === 'L');
      root.querySelector('[data-write]').disabled = !leaders.length;
      root.querySelector('[data-run]').textContent = running ? '❚❚ pauza' : '▶ kreni';
      root.querySelectorAll('[data-n]').forEach((b) => b.classList.toggle('rf-on', Number(b.dataset.n) === n));
      root.querySelectorAll('[data-sp]').forEach((b) => b.classList.toggle('rf-on', Number(b.dataset.sp) === speed));
      root.querySelector('[data-part]').classList.toggle('rf-on', !!part);
      root.querySelectorAll('[data-tog]').forEach((b) => b.classList.toggle('rf-on', !nodes[Number(b.dataset.tog)].up));
    }

    function frame(t) {
      if (!root.isConnected) return;
      const dt = last ? Math.min(100, t - last) : 0; last = t;
      const visible = root.offsetParent !== null;
      if (running && visible) { let budget = dt * speed; while (budget >= STEP) { tick(); budget -= STEP; } carry += budget; if (carry >= STEP) { tick(); carry -= STEP; } draw(); }
      requestAnimationFrame(frame);
    }
    let carry = 0;

    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.tog) toggle(Number(b.dataset.tog));
      else if (b.dataset.n) { n = Number(b.dataset.n); reset(); }
      else if (b.dataset.sp) speed = Number(b.dataset.sp);
      else if (b.dataset.run !== undefined) running = !running;
      else if (b.dataset.reset !== undefined) reset();
      else if (b.dataset.write !== undefined) {
        // shortcut: the portal writes to the oldest-term leader that is up, so the minority leader is reachable in the partition demo.
        const ls = nodes.filter((x) => x.up && x.role === 'L').sort((a, c) => a.term - c.term);
        if (ls.length) write(ls[0].i);
      } else if (b.dataset.part !== undefined) {
        if (part) { part = null; ev('particija nestaje'); }
        else {
          const l = nodes.find((x) => x.up && x.role === 'L');
          const a = l ? l.i : 0;
          part = new Set(n === 5 ? [a, (a + 1) % n] : [a]);
          ev(`particija: ${[...part].map(name).join(', ')} odvojen${part.size > 1 ? 'i' : ''} od ostalih`);
        }
      }
      draw();
    });
    // pointerdown, not click: the SVG is redrawn every frame, so press and release may hit different elements.
    svg.addEventListener('pointerdown', (e) => { const g = e.target.closest('[data-node]'); if (g) { toggle(Number(g.dataset.node)); draw(); } });
    root.addEventListener('keydown', (e) => { if (e.target.tagName === 'BUTTON') e.stopPropagation(); });
    reset(); draw();
    requestAnimationFrame(frame);
  }

  if (!document.getElementById('rf-style')) {
    const style = document.createElement('style');
    style.id = 'rf-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.rf-widget').forEach(init);
})();
