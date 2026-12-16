"""Lecture 08 diagrams, Croatian first, in the Lecture 01-07 card style (2026-12-09).

Writes <name>.hr.svg and <name>.hr.pdf. English variants follow after Croatian review.
Requires rsvg-convert. Running example: the portal saves a submission, sends a confirmation e-mail
and replies; a worker or the server crashes somewhere in the middle.
"""
from pathlib import Path
from html import escape
import subprocess
ROOT = Path(__file__).resolve().parent
INK = '#18344b'; GRAY = '#546573'; ACCENT = '#3886ad'; RED = '#b33e44'; ORANGE = '#b56a21'; GREEN = '#3d7f4f'
MONO = "Menlo, Consolas, 'DejaVu Sans Mono', monospace"


class Figure:
    def __init__(self, w=1120, h=455):
        self.w, self.h = w, h
        self.parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>'
                      + ''.join(f'<marker id="arrow-{n}" markerUnits="userSpaceOnUse" markerWidth="18" markerHeight="18" refX="14" refY="9" orient="auto"><path d="M2,2 L18,9 L2,16 Z" fill="{c}"/></marker>' for n, c in [('blue', ACCENT), ('red', RED), ('orange', ORANGE), ('gray', GRAY), ('green', GREEN)])
                      + f'</defs><rect width="{w}" height="{h}" fill="white"/>']

    def text(self, x, y, value, size=22, color=INK, weight=400, anchor='middle', family='Arial, sans-serif'):
        self.parts.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{family}" font-size="{size}" font-weight="{weight}" fill="{color}">{escape(value)}</text>')

    def arrow(self, points, color='blue', dash=False, width=3):
        path = 'M ' + ' L '.join(f'{x} {y}' for x, y in points)
        stroke = {'blue': ACCENT, 'red': RED, 'orange': ORANGE, 'gray': GRAY, 'green': GREEN}[color]
        d = ' stroke-dasharray="9 7"' if dash else ''
        self.parts.append(f'<path d="{path}" fill="none" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"{d} marker-end="url(#arrow-{color})"/>')

    def line(self, x1, y1, x2, y2, color=GRAY, width=2, dash=False):
        d = ' stroke-dasharray="7 6"' if dash else ''
        self.parts.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{width}"{d}/>')

    def rect(self, x, y, w, h, fill, stroke='none', rx=6, sw=1.2):
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')

    def dot(self, x, y, color=INK, r=8):
        self.parts.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}" stroke="white" stroke-width="2"/>')

    def pill(self, x, y, value, color=INK, fill='#eef5fa', stroke='#b7d0e0', size=17):
        """Timestamp tag centred at (x, y) in a monospace pill."""
        w = len(value) * size * .62 + 18
        self.rect(x - w / 2, y - size * .9, w, size * 1.55, fill, stroke, 7)
        self.text(x, y + size * .35, value, size, color, 700, 'middle', MONO)

    # Card: soft shadow, light border, left accent bar, bold title and grey description.
    def card(self, x, y, w, h, title, sub='', accent=ACCENT, failed=False, ok=False):
        if failed:
            accent = RED
        if ok:
            accent = GREEN
        fill, line = ('#fdf3f3', '#e3b9bc') if failed else (('#f1f8f3', '#b9d8c2') if ok else ('#f8fbfd', '#c6dbe8'))
        inset = min(22, h * .25)
        self.parts.append(f'<rect x="{x+1}" y="{y+5}" width="{w-2}" height="{h}" rx="14" fill="#24445c" opacity=".035"/>'
                          f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="{fill}" stroke="{line}" stroke-width="1.2"/>'
                          f'<rect x="{x+10}" y="{y+inset}" width="6" height="{h-2*inset}" rx="3" fill="{accent}"/>')
        room = w - 50
        ts = min(21, room / (max(len(title), 1) * .56))
        cx = x + w / 2 + 7
        if sub:
            ss = min(17, room / (len(sub) * .48))
            self.text(cx, y + h / 2 - 4, title, round(ts, 1), INK, 600)
            self.text(cx, y + h / 2 + 21, sub, round(ss, 1), RED if failed else (GREEN if ok else GRAY))
        else:
            self.text(cx, y + h / 2 + 7, title, round(ts, 1), INK, 600)

    def region(self, x, y, w, h, label, color=GRAY, fill='none', size=18, dash=True):
        d = ' stroke-dasharray="8 6"' if dash else ''
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{fill}" stroke="{color}" stroke-width="2"{d}/>')
        if label:
            self.text(x + 14, y + 26, label, size, color, 600, 'start')

    def save(self, name):
        p = ROOT / f'{name}.hr.svg'
        p.write_text(''.join(self.parts) + '</svg>')
        subprocess.run(['rsvg-convert', '-f', 'pdf', '-o', str(p.with_suffix('.pdf')), str(p)], check=True)




def lanes(f, items, x0=190, x1=1080, size=19):
    for label, y in items:
        f.text(24, y + 7, label, size, INK, 700, 'start')
        f.arrow([(x0, y), (x1, y)], 'gray', width=2)


def msg(f, x1, y1, x2, y2, label='', color='blue', side='start', dy=-8, frac=.5, dash=False):
    k = 1 - 12 / ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** .5
    f.arrow([(x1, y1), (x1 + (x2 - x1) * k, y1 + (y2 - y1) * k)], color, dash=dash, width=2.6)
    if label:
        col = {'blue': ACCENT, 'red': RED, 'green': GREEN, 'gray': GRAY, 'orange': ORANGE}[color]
        f.text(x1 + (x2 - x1) * frac + (10 if side == 'start' else -10), y1 + (y2 - y1) * frac + dy, label, 16, col, 700, side)


# 1. Failure detector: heartbeats every second, timeout 3 s; a delayed heartbeat makes a false suspicion.
f = Figure(h=400)
yA, yM = 90, 250
lanes(f, [('Radnik', yA), ('Nadzor', yM)])
xs = lambda t: 200 + t * 80
for t in [0, 1, 2, 3]:
    msg(f, xs(t), yA, xs(t) + 25, yM, '', 'green')
f.text(xs(1.5), yA - 22, 'otkucaj svake sekunde', 15, GREEN, 700)
msg(f, xs(4), yA, xs(8.3), yM, '', 'green', dash=True)
f.text(680, yA + 42, 'otkucaj kasni (mreža)', 15, ORANGE, 700, 'start')
f.rect(xs(3) + 25, yM + 16, xs(6.3) - xs(3) - 25, 22, '#fff6ea')
f.text((xs(3) + 25 + xs(6.3)) / 2, yM + 32, 'čeka 3 s', 14, ORANGE, 700)
f.pill(xs(6.3) + 60, yM - 34, 'sumnja: ispao', RED, '#fdf3f3', '#e3b9bc', 15)
f.pill(xs(8.3) + 70, yM + 36, 'ipak radi', GREEN, '#f1f8f3', '#9cc9a9', 15)
f.text(560, 340, 'Istek vremena ne razlikuje ispali čvor od spore mreže: sumnja može biti kriva.', 17, INK, 700)
f.text(560, 368, 'Kraći istek: brže otkrivanje, više lažnih sumnji. Duži istek: sporiji oporavak.', 16, GRAY)
f.save('heartbeat')

# 2. Write-ahead log: log first (flushed), then reply, data files later; after a crash, replay the log.
f = Figure(h=420)
f.card(30, 40, 230, 90, 'Upis predaje', 'transakcija')
f.card(330, 40, 330, 90, '1. zapis u dnevnik (WAL)', 'i fsync: na disku', GREEN)
f.card(730, 40, 360, 90, '2. potvrda klijentu', 'tek nakon fsync-a', ACCENT)
f.arrow([(264, 85), (326, 85)]); f.arrow([(664, 85), (726, 85)])
f.card(330, 190, 330, 90, '3. podatkovne datoteke', 'kasnije, u pozadini', GRAY)
f.arrow([(495, 134), (495, 186)], 'gray', dash=True)
f.card(730, 190, 360, 90, 'Rušenje prije koraka 3?', 'pri pokretanju ponovi dnevnik (REDO)', ORANGE)
f.text(560, 340, 'Memorija se gubi pri rušenju; disk ostaje, ali tek nakon fsync-a.', 17, INK, 700)
f.text(560, 368, 'Zato je potvrđeno samo ono što je zapisano u dnevnik na disku.', 16, GRAY)
f.save('wal')

# 3. Crash points while processing one submission.
f = Figure(h=420)
steps = [('Spremi predaju', 'baza: transakcija'), ('Pošalji e-poštu', 'vanjska usluga'), ('Odgovori portalu', '„spremljeno”')]
for k, (t, s) in enumerate(steps):
    x = 40 + k * 370
    f.card(x, 60, 300, 96, f'{k + 1}. {t}', s)
    if k < 2:
        f.arrow([(x + 304, 108), (x + 366, 108)])
    f.text(x + 335, 200, '⚡', 30, RED, 700) if k < 2 else f.text(x + 150, 200, '', 10)
outs = [(375, 'predaja spremljena, e-pošta nikad', 'portal ponavlja: druga predaja?'), (745, 'predaja i e-pošta gotove', 'portal ponavlja: druga e-pošta?')]
for x, a, b in outs:
    f.text(x, 240, a, 15, RED, 700); f.text(x, 264, b, 15, RED, 400)
f.text(560, 340, 'Proces ne pamti dokle je stigao: memorija nestaje, a vanjski učinci ostaju.', 17, INK, 700)
f.text(560, 368, 'Plan oporavka mora reći što se ponavlja, što se nastavlja i kako prepoznati duplikat.', 16, GRAY)
f.save('crash-points')

# 4. Transactional outbox.
f = Figure(h=420)
f.region(30, 30, 520, 250, 'jedna transakcija u bazi', GREEN)
f.card(60, 80, 220, 90, 'predaje', 'nova predaja', GREEN)
f.card(300, 80, 220, 90, 'outbox', '„pošalji potvrdu”', GREEN)
f.text(290, 222, 'ili oboje, ili ništa', 17, GREEN, 700)
f.card(620, 80, 200, 90, 'Relej', 'čita outbox', ORANGE)
f.card(880, 80, 210, 90, 'Red poruka', 'ili e-pošta')
f.arrow([(524, 125), (616, 125)], 'orange'); f.arrow([(824, 125), (876, 125)], 'orange')
f.card(620, 200, 470, 80, 'Rušenje releja? Nakon ponovnog pokretanja', 'šalje sve neoznačene zapise: barem jednom', ORANGE)
f.text(560, 340, 'Poruka ne može nestati ako je predaja spremljena; može se poslati i dvaput,', 17, INK, 700)
f.text(560, 366, 'zato je potrošač idempotentan (pamti ID poruke).', 17, INK, 700)
f.save('outbox')

# 5. Queue visibility timeout: a crashed worker's message reappears and is processed again.
f = Figure(h=430)
yQ, y1, y2 = 90, 220, 350
lanes(f, [('Red', yQ), ('Radnik 1', y1), ('Radnik 2', y2)])
msg(f, 240, yQ, 300, y1, 'primi poruku', 'blue', 'end', frac=.45)
f.rect(250, yQ - 36, 480, 22, '#eef5fa'); f.text(490, yQ - 20, 'poruka skrivena (npr. 30 s)', 14, ACCENT, 700)
f.text(430, y1 + 8, '✕', 30, RED, 700); f.text(455, y1 - 12, 'rušenje prije brisanja', 15, RED, 700, 'start')
f.pill(690, yQ + 32, 'opet vidljiva', ORANGE, '#fff6ea', '#e0b47e', 14)
msg(f, 760, yQ, 840, y2, 'primi istu poruku', 'blue', 'end', dy=40, frac=.62)
msg(f, 900, y2, 980, yQ, 'obriši', 'green', 'start', frac=.5)
f.text(560, 414, 'Poruka se briše tek nakon obrade: nijedna se ne gubi, ali neke se obrade dvaput (barem jednom).', 16, INK, 700)
f.save('queue-visibility')

# 6. Circuit breaker states.
f = Figure(h=400)
f.card(40, 140, 260, 100, 'Zatvoren', 'pozivi prolaze', GREEN)
f.card(430, 140, 260, 100, 'Otvoren', 'odmah greška ili zamjena', RED)
f.card(820, 140, 260, 100, 'Poluotvoren', 'jedan probni poziv', ORANGE)
f.arrow([(304, 175), (426, 175)], 'red'); f.text(365, 160, 'previše grešaka', 15, RED, 700)
f.arrow([(694, 175), (816, 175)], 'orange'); f.text(755, 160, 'nakon pauze', 15, ORANGE, 700)
f.arrow([(816, 215), (694, 215)], 'red'); f.text(755, 240, 'proba ne uspije', 15, RED, 700)
f.parts.append(f'<path d="M 950 244 C 950 350, 170 350, 170 246" fill="none" stroke="{GREEN}" stroke-width="2.6" marker-end="url(#arrow-green)"/>')
f.text(560, 345, 'proba uspije', 15, GREEN, 700)
f.text(560, 70, 'Dok je otvoren, portal ne čeka uslugu koja ne radi i ne troši radnike na istek vremena.', 17, INK, 700)
f.save('circuit-breaker')
