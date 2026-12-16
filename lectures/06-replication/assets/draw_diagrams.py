"""Lecture 06 diagrams, Croatian first, in the Lecture 01-05 card style (2026-12-09).

Writes <name>.hr.svg and <name>.hr.pdf. English variants follow after Croatian review.
Requires rsvg-convert. Running example: the submission database with a leader (PostgreSQL primary)
and two followers (standbys); the student saves v2 and then reloads the page.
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


# 1. Leader-based replication: writes go to the leader, which streams its change log to followers.
f = Figure(h=470)
f.card(30, 175, 210, 96, 'Portal', 'klijent baze')
f.card(400, 30, 320, 104, 'Vođa', 'primarna baza: jedina prima upise')
f.card(290, 300, 260, 96, 'Sljedbenik 1', 'kopija, samo čitanje', GREEN)
f.card(600, 300, 260, 96, 'Sljedbenik 2', 'kopija, samo čitanje', GREEN)
msg(f, 244, 205, 396, 100, 'upisi', 'blue', 'end', dy=-6, frac=.5)
msg(f, 520, 138, 430, 296, '', 'green')
msg(f, 600, 138, 720, 296, '', 'green')
f.text(575, 228, 'dnevnik promjena', 16, GREEN, 700)
f.text(575, 250, '(WAL), istim redom', 16, GREEN, 700)
msg(f, 244, 245, 286, 330, '', 'gray', dash=True)
f.parts.append(f'<path d="M 150 275 C 150 440, 700 450, 728 402" fill="none" stroke="{GRAY}" stroke-width="2.6" stroke-dasharray="9 7" marker-end="url(#arrow-gray)"/>')
f.text(150, 330, 'čitanja', 16, GRAY, 700, 'end')
f.card(890, 150, 210, 110, 'Ispadne li vođa?', 'novi vođa: predavanje 07', ORANGE)
f.text(560, 458, 'Upisi idu samo vođi; čitati se može s vođe ili sa sljedbenika.', 18, INK, 700)
f.save('leader-followers')

# 2. Asynchronous vs synchronous replication on one write.
f = Figure(h=560)
for top, title, sync in [(20, 'Asinkrono: potvrda odmah nakon upisa na vođi', False), (300, 'Sinkrono: potvrda tek kad sljedbenik potvrdi', True)]:
    f.text(24, top + 22, title, 20, INK, 700, 'start')
    yk, yv, ys = top + 70, top + 150, top + 230
    lanes(f, [('Portal', yk), ('Vođa', yv), ('Sljedbenik', ys)], size=17)
    msg(f, 230, yk, 330, yv, 'upis v2', 'blue', 'end', frac=.45)
    if not sync:
        msg(f, 345, yv, 445, yk, 'ok', 'green', 'start', frac=.5)
        msg(f, 350, yv, 820, ys, 'promjena stiže kasnije', 'green', 'start', dy=-6, frac=.55)
        f.text(1075, yk - 14, 'brzo; ako vođa sada ispadne, v2 može nestati', 15, ORANGE, 700, 'end')
    else:
        msg(f, 345, yv, 470, ys, 'promjena', 'green', 'start', frac=.4)
        msg(f, 485, ys, 600, yv, 'primljeno', 'green', 'start', frac=.5)
        msg(f, 615, yv, 730, yk, 'ok', 'green', 'start', frac=.5)
        f.text(1075, yk - 14, 'sporije; ako sljedbenik ne odgovara, upisi čekaju', 15, ORANGE, 700, 'end')
f.line(20, 285, 1100, 285, '#c6dbe8', 2)
f.save('sync-async')

# 3. Replication lag: the student's own write is not yet on the follower she reads from.
f = Figure(h=470)
yS, yV, yF = 90, 220, 350
lanes(f, [('Studentica', yS), ('Vođa', yV), ('Sljedbenik 2', yF)])
msg(f, 230, yS, 330, yV, 'spremi v2', 'blue', 'end', frac=.45)
msg(f, 345, yV, 445, yS, 'ok: spremljeno', 'green', 'start', frac=.5)
msg(f, 350, yV, 930, yF, '', 'green')
f.text(880, 300, 'v2 stiže tek ovdje', 16, GREEN, 700, 'end')
msg(f, 560, yS, 640, yF, 'osvježi', 'blue', 'end', frac=.35)
msg(f, 655, yF, 735, yS, 'v1', 'red', 'start', frac=.5)
f.dot(940, yF, GREEN)
f.rect(350, 386, 580, 26, '#fdf3f3', '#e3b9bc', 6)
f.text(640, 405, 'zaostajanje replikacije: sljedbenik još ima v1', 15, RED, 700)
f.rect(30, 420, 1060, 42, '#fdf3f3', '#e3b9bc', 10)
f.text(560, 447, 'Upis je potvrđen, a čitanje sa sljedbenika vraća staru verziju: zastarjelo čitanje.', 17, RED, 700)
f.save('stale-read')

# 4. Monotonic reads violated: two reads hit two followers with different lag.
f = Figure(h=430)
y1, yS, y2 = 80, 210, 340
lanes(f, [('Sljedbenik 1', y1), ('Studentica', yS), ('Sljedbenik 2', y2)])
f.rect(200, y1 - 30, 880, 20, '#d7eedd'); f.text(640, y1 - 15, 'već ima v2', 14, GREEN, 700)
f.rect(200, y2 + 12, 880, 20, '#f6d6d8'); f.text(640, y2 + 27, 'još ima v1 (zaostaje)', 14, RED, 700)
msg(f, 280, yS, 360, y1, 'čitanje 1', 'blue', 'end', frac=.5)
msg(f, 375, y1, 455, yS, 'v2', 'green', 'start', frac=.5)
msg(f, 620, yS, 700, y2, 'čitanje 2', 'blue', 'end', frac=.5)
msg(f, 715, y2, 795, yS, 'v1', 'red', 'start', frac=.5)
f.text(560, 405, 'Drugo čitanje vraća stariju verziju od prvog: vrijeme za studenticu ide unatrag.', 17, RED, 700)
f.save('monotonic-reads')


def op(f, x1, x2, y, label, color=ACCENT, fill='#eef5fa'):
    f.rect(x1, y - 26, x2 - x1, 52, fill, color, 8, 2)
    f.text((x1 + x2) / 2, y + 7, label, 18, INK, 700, 'middle', MONO)


# 5. Linearizability seen by clients: operations as intervals in real time.
f = Figure(h=430)
ys = [80, 190, 300]
for lab, y in zip(['Klijent 1', 'Klijent 2', 'Klijent 3'], ys):
    f.text(24, y + 7, lab, 19, INK, 700, 'start')
    f.line(170, y, 1080, y, '#c6dbe8', 2)
op(f, 200, 560, ys[0], 'set(predaja, v2) → ok')
op(f, 600, 800, ys[1], 'get → v2', GREEN, '#f1f8f3')
op(f, 840, 1060, ys[2], 'get → v1', RED, '#fdf3f3')
f.line(800, ys[1] + 30, 800, ys[2] + 34, GRAY, 2, True); f.line(840, ys[2] - 30, 840, ys[2] + 34, GRAY, 2, True)
f.text(820, ys[2] + 56, 'počinje nakon', 14, GRAY, 700)
f.arrow([(170, 370), (1080, 370)], 'gray', width=2); f.text(1080, 392, 'stvarno vrijeme →', 15, GRAY, 700, 'end')
f.text(560, 420, 'Klijent 3 počinje nakon što je klijent 2 pročitao v2, a dobiva v1: nije linearizabilno.', 17, RED, 700)
f.save('linearizability')

# 6. Quorums with n = 3, w = 2, r = 2: every read quorum overlaps every write quorum.
f = Figure(h=400)
xs = [140, 470, 800]
vals = [('Replika A', 'v1 (propustila upis)', True), ('Replika B', 'v2', False), ('Replika C', 'v2', False)]
f.region(420, 40, 650, 200, 'upis potvrdile: w = 2', ACCENT, '#f3f9fc')
f.region(90, 120, 660, 190, 'čitanje pitalo: r = 2', ORANGE, 'none')
for x, (t, s, old) in zip(xs, vals):
    f.card(x, 150, 200, 96, t, s, ORANGE if old else ACCENT)
f.text(560, 350, 'n = 3, w + r = 4 > 3: barem jedna replika iz čitanja (B) ima zadnji upis.', 18, INK, 700)
f.text(560, 380, 'Čitatelj bira noviju od v1 i v2 po oznaci verzije. Sustav podnosi ispad n − w = 1 za upis i n − r = 1 za čitanje.', 15, GRAY)
f.save('quorum')

# 7. Partition: replica C cannot reach A and B; it must wait or answer with a possibly stale value.
f = Figure(h=420)
f.card(60, 60, 230, 90, 'Replika A', 'v2', ok=True)
f.card(60, 230, 230, 90, 'Replika B', 'v2', ok=True)
f.card(820, 140, 240, 90, 'Replika C', 'v1', ORANGE)
f.line(600, 20, 600, 360, RED, 4, True)
f.text(600, 390, '⚡ mrežna particija', 18, RED, 700)
f.text(175, 197, 'A i B (većina) prihvaćaju upis v2', 16, ACCENT, 700)
f.text(700, 290, 'čitanje na C:', 17, INK, 700, 'start')
f.text(700, 316, '• čekaj particiju (nedostupno)', 16, INK, 400, 'start')
f.text(700, 340, '• vrati v1 (dostupno, zastarjelo)', 16, INK, 400, 'start')
f.save('partition')
