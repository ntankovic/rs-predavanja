/* Serialization simulator: the same ZahtjevPredaje as human-readable JSON and as machine-oriented Protocol Buffers (2026-12-07).
   Self-contained widget for the Lecture 03 slide "Simulator: serijalizacija"; no libraries, no network.
   Usage: <div class="sz-widget"></div><script src="assets/serialization-sim.js"></script>
   Croatian first; add English strings after the Croatian slide is reviewed.
   Encodings follow the proto file on the slide "gRPC: ugovor u datoteci .proto":
     string predaja_id = 1; string zadatak = 2; int64 velicina_bajtova = 3;
   Protobuf: tag byte = (field number << 3) | wire type (LEN = 2, VARINT = 0), length as varint, UTF-8 bytes;
   proto3 does not write fields that hold the default value ("" or 0).
   JSON: compact JSON.stringify (no spaces), UTF-8. Defaults give 79 B (JSON) and 30 B (Protobuf),
   the sizes measured with grpcio 1.63 / Python protobuf (sources.md). */
(function () {
  'use strict';

  const FIELDS = [
    { name: 'predaja_id', num: 1, type: 'string', init: 'p-2026-0812', color: '#3886ad', light: '#e3f0f8' },
    { name: 'zadatak', num: 2, type: 'string', init: 'RS-projekt', color: '#3d7f4f', light: '#e5f3e9' },
    { name: 'velicina_bajtova', num: 3, type: 'int64', init: '20971520', color: '#b56a21', light: '#fbeedd' },
  ];

  const CSS = `
.sz-widget{box-sizing:border-box;width:1060px;margin:0 auto;padding:12px 16px;display:grid;gap:9px;
 border:1.5px solid #c6dbe8;border-radius:14px;background:#f8fbfd;color:#18344b;font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;font-size:17px;line-height:1.25;text-align:left}
.sz-widget *{box-sizing:border-box}
.sz-row{display:flex;align-items:center;gap:8px;flex-wrap:nowrap}
.sz-row .sz-sp{flex:1}
.sz-lbl{font-size:15px;color:#546573;white-space:nowrap}
.sz-widget button{font:inherit;font-size:15px;color:#18344b;background:#fff;border:1.5px solid #a3c9dc;border-radius:999px;padding:3px 12px;cursor:pointer;white-space:nowrap}
.sz-widget button:hover{background:#e7f3fb}
.sz-widget button.sz-on{background:#18344b;border-color:#18344b;color:#fff}
.sz-widget button:focus-visible,.sz-widget input:focus-visible{outline:2px solid #1585b4;outline-offset:2px}
.sz-field{display:flex;align-items:center;gap:5px;font-size:15px}
.sz-field code{font-family:"Source Code Pro",Menlo,monospace;font-size:14px;padding:1px 5px;border-radius:5px;color:#fff}
.sz-field input{font-family:"Source Code Pro",Menlo,monospace;font-size:15px;width:130px;padding:2px 6px;border:1.5px solid #a3c9dc;border-radius:6px;background:#fff;color:#18344b}
.sz-check{display:flex;align-items:center;gap:5px;font-size:15px;white-space:nowrap}
.sz-check input{margin:0;accent-color:#3886ad}
.sz-check.sz-off{opacity:.4}
.sz-size{padding:3px 12px;border-radius:999px;background:#e7f3fb;border:1.5px solid #8cbad7;font-size:15px;font-weight:700;color:#184d70;white-space:nowrap}
.sz-panel{background:#fff;border:1.2px solid #c6dbe8;border-radius:10px;padding:7px 10px}
.sz-panel h4{margin:0 0 5px;font-size:14px;font-weight:600;color:#546573;text-transform:none;letter-spacing:0}
.sz-bytes{display:flex;flex-wrap:wrap;gap:3px;height:132px;overflow:hidden;align-content:flex-start}
.sz-b{width:28px;height:40px;border-radius:5px;border:1px solid #d5e2ea;background:#f4f7f9;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:"Source Code Pro",Menlo,monospace;line-height:1.05}
.sz-b span{font-size:14px;color:#18344b}
.sz-b i{font-style:normal;font-size:13px;color:#546573;height:14px}
.sz-b.sz-meta{border-width:2px}
.sz-read{font-family:"Source Code Pro",Menlo,monospace;font-size:16px;min-height:78px;white-space:pre;overflow:hidden}
.sz-read .sz-k{font-weight:700}
.sz-read .sz-dim{color:#8a99a5}
.sz-foot{font-size:13.5px;color:#546573}
`;

  const enc = new TextEncoder();
  const hex = (b) => b.toString(16).padStart(2, '0');
  const printable = (b) => (b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : '·');

  function varint(n) {
    const out = [];
    do {
      let b = n % 128;
      n = Math.floor(n / 128);
      if (n > 0) b |= 0x80;
      out.push(b);
    } while (n > 0);
    return out;
  }

  // Returns a list of segments: { bytes, field, role } with role 'meta' (structure) or 'value'.
  function encodeProto(vals) {
    const segs = [];
    FIELDS.forEach((f, i) => {
      const v = vals[i];
      if (f.type === 'string') {
        if (v === '') return; // proto3: default value is not written
        const data = Array.from(enc.encode(v));
        segs.push({ bytes: [(f.num << 3) | 2], field: i, role: 'meta', note: `polje ${f.num}, LEN` });
        segs.push({ bytes: varint(data.length), field: i, role: 'meta', note: `duljina ${data.length}` });
        segs.push({ bytes: data, field: i, role: 'value' });
      } else {
        if (v === 0) return;
        segs.push({ bytes: [(f.num << 3) | 0], field: i, role: 'meta', note: `polje ${f.num}, VARINT` });
        segs.push({ bytes: varint(v), field: i, role: 'value' });
      }
    });
    return segs;
  }

  function encodeJson(vals) {
    const segs = [];
    const push = (s, field, role) => segs.push({ bytes: Array.from(enc.encode(s)), field, role });
    push('{', null, 'meta');
    FIELDS.forEach((f, i) => {
      if (i > 0) push(',', null, 'meta');
      push(JSON.stringify(f.name) + ':', i, 'meta');
      push(JSON.stringify(vals[i]), i, 'value');
    });
    push('}', null, 'meta');
    return segs;
  }

  function init(root) {
    const st = { mode: 'json', contract: true, vals: FIELDS.map((f) => (f.type === 'string' ? f.init : Number(f.init))) };

    root.innerHTML = `
      <div class="sz-row">
        <span class="sz-lbl">Format:</span>
        <button type="button" data-mode="json">Čitljivo čovjeku: JSON</button>
        <button type="button" data-mode="proto">Strojno: Protocol Buffers</button>
        <span class="sz-sp"></span>
        <span class="sz-size"></span>
      </div>
      <div class="sz-row">
        ${FIELDS.map((f, i) => `<label class="sz-field"><code style="background:${f.color}">${f.name}</code>
          <input data-i="${i}" ${f.type === 'int64' ? 'type="number" min="0" step="1"' : 'type="text" maxlength="24"'} value="${f.init}" spellcheck="false"></label>`).join('')}
      </div>
      <div class="sz-panel"><h4>Na mreži: bajtovi (gore heksadekadski, dolje kao znak; · nije znak)</h4><div class="sz-bytes"></div></div>
      <div class="sz-panel"><h4 class="sz-readh"></h4><div class="sz-read"></div></div>
      <div class="sz-row">
        <label class="sz-check"><input type="checkbox" data-contract checked> primatelj ima ugovor <code>predaja.proto</code></label>
        <span class="sz-sp"></span>
        <span class="sz-foot sz-note"></span>
      </div>`;

    const bytesEl = root.querySelector('.sz-bytes');
    const readEl = root.querySelector('.sz-read');
    const readH = root.querySelector('.sz-readh');

    function sizes() {
      const n = (segs) => segs.reduce((a, s) => a + s.bytes.length, 0);
      return { json: n(encodeJson(st.vals)), proto: n(encodeProto(st.vals)) };
    }

    function drawBytes(segs) {
      const parts = [];
      segs.forEach((s) => {
        const f = s.field === null ? null : FIELDS[s.field];
        s.bytes.forEach((b, j) => {
          let style = '';
          if (f && s.role === 'value') style = `background:${f.light};border-color:${f.color}`;
          else if (f && st.mode === 'proto') style = `background:${f.color};border-color:${f.color}`;
          else if (f) style = `background:#fff;border-color:${f.color}`;
          const meta = st.mode === 'proto' && s.role === 'meta';
          const title = s.note ? ` title="${s.note}"` : '';
          parts.push(`<div class="sz-b${meta ? ' sz-meta' : ''}" style="${style}"${title}>` +
            `<span${meta ? ' style="color:#fff;font-weight:700"' : ''}>${hex(b)}</span>` +
            `<i${meta ? ' style="color:#fff"' : ''}>${meta ? (j === 0 && s.note && s.note.startsWith('polje') ? 'P' + FIELDS[s.field].num : 'L') : escapeHtml(printable(b))}</i></div>`);
        });
      });
      bytesEl.innerHTML = parts.join('');
    }

    function escapeHtml(s) {
      return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function drawRead() {
      if (st.mode === 'json') {
        readH.textContent = 'Što čita primatelj (ili čovjek u alatima preglednika): nazivi polja putuju u svakoj poruci';
        readEl.innerHTML = '{\n' + FIELDS.map((f, i) =>
          `  <span class="sz-k" style="color:${f.color}">"${f.name}"</span>: ${escapeHtml(JSON.stringify(st.vals[i]))}`).join(',\n') + '\n}';
        return;
      }
      readH.textContent = st.contract
        ? 'Što čita primatelj s ugovorom: broj polja → naziv iz .proto'
        : 'Što čita primatelj bez ugovora: samo brojevi polja i sirove vrijednosti';
      const lines = FIELDS.map((f, i) => {
        const v = st.vals[i];
        if ((f.type === 'string' && v === '') || (f.type === 'int64' && v === 0)) {
          return `<span class="sz-dim">polje ${f.num}: nije poslano (zadana vrijednost ${f.type === 'string' ? '""' : '0'})</span>`;
        }
        const shown = f.type === 'string' ? `"${escapeHtml(v)}"` : String(v);
        const name = st.contract ? `<span class="sz-k" style="color:${f.color}">${f.name}</span>` : `<span class="sz-k" style="color:${f.color}">polje ${f.num}</span>`;
        const kind = st.contract ? '' : ` <span class="sz-dim">(${f.type === 'string' ? 'LEN: bajtovi, tekst ili nešto drugo?' : 'VARINT: cijeli broj, ali što znači?'})</span>`;
        return `${name} = ${shown}${kind}`;
      });
      readEl.innerHTML = lines.join('\n');
    }

    function sync() {
      root.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('sz-on', b.dataset.mode === st.mode));
      const s = sizes();
      root.querySelector('.sz-size').textContent = st.mode === 'json'
        ? `${s.json} B  (Protobuf: ${s.proto} B)`
        : `${s.proto} B  (JSON: ${s.json} B)`;
      const chk = root.querySelector('.sz-check');
      chk.classList.toggle('sz-off', st.mode === 'json');
      chk.querySelector('input').disabled = st.mode === 'json';
      root.querySelector('.sz-note').textContent = st.mode === 'json'
        ? 'Broj ide kao tekst: svaka znamenka jedan bajt. Nazivi polja ponavljaju se u svakoj poruci.'
        : 'Tamni bajtovi: P = oznaka polja (broj i vrsta), L = duljina. Broj ide kao varint: 7 bitova po bajtu.';
      drawBytes(st.mode === 'json' ? encodeJson(st.vals) : encodeProto(st.vals));
      drawRead();
    }

    root.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-mode]');
      if (!b) return;
      st.mode = b.dataset.mode;
      sync();
    });
    root.addEventListener('input', (e) => {
      const t = e.target;
      if (t.dataset.i !== undefined) {
        const i = Number(t.dataset.i);
        if (FIELDS[i].type === 'int64') {
          const n = Math.floor(Number(t.value));
          st.vals[i] = Number.isFinite(n) && n >= 0 ? Math.min(n, Number.MAX_SAFE_INTEGER) : 0;
        } else st.vals[i] = t.value;
      } else if (t.matches('[data-contract]')) st.contract = t.checked;
      else return;
      sync();
    });
    // Keys on controls must not change the slide.
    root.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') e.stopPropagation();
    });
    sync();
  }

  if (!document.getElementById('sz-style')) {
    const style = document.createElement('style');
    style.id = 'sz-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.querySelectorAll('.sz-widget').forEach(init);
})();
