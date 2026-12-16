"""Lecture 09 diagrams, Croatian first, in the Lecture 01-08 card style (2026-12-09).

Writes <name>.hr.svg and <name>.hr.pdf. English variants follow after Croatian review.
Requires rsvg-convert. Running example: registering a project topic; service Teme reserves the topic,
service Timovi registers the team; each has its own database.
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


# 1. Two services, one invariant.
f = Figure(h=420)
f.card(40, 150, 220, 96, 'Prijava teme', 'tim T7 → tema 12')
f.card(380, 40, 300, 96, 'Usluga Teme', 'baza: tema 12 zauzeta?', ACCENT)
f.card(380, 260, 300, 96, 'Usluga Timovi', 'baza: tim T7 ima temu?', ACCENT)
f.arrow([(264, 180), (376, 100)]); f.arrow([(264, 220), (376, 300)])
f.card(760, 130, 330, 140, '', '', ORANGE)
f.text(790, 168, 'Invarijanta preko dviju baza:', 17, INK, 700, 'start')
f.text(790, 200, 'tema je zauzeta ⇔ neki tim je ima;', 16, INK, 400, 'start')
f.text(790, 226, 'svaki tim ima najviše jednu temu.', 16, INK, 400, 'start')
f.text(790, 252, 'Nijedna baza je ne može provjeriti sama.', 15, ORANGE, 700, 'start')
f.text(560, 404, 'Svaka usluga ima svoje transakcije; prijava treba obje promjene ili nijednu.', 17, INK, 700)
f.save('two-services')

# 2. Two-phase commit.
f = Figure(h=470)
yK, yT, yM = 90, 230, 370
lanes(f, [('Koordinator', yK), ('Teme', yT), ('Timovi', yM)])
f.rect(200, yK - 40, 300, 22, '#eef5fa'); f.text(350, yK - 24, '1. faza: priprema', 14, ACCENT, 700)
f.rect(560, yK - 40, 300, 22, '#f1f8f3'); f.text(710, yK - 24, '2. faza: odluka', 14, GREEN, 700)
msg(f, 230, yK, 300, yT, '', 'blue')
f.text(160, yK + 40, 'pripremi', 16, ACCENT, 700, 'start')
msg(f, 230, yK, 330, yM, '', 'blue')
msg(f, 320, yT, 420, yK, 'da', 'green', 'start', frac=.5)
msg(f, 350, yM, 450, yK, 'da', 'green', 'start', dy=30, frac=.75)
f.pill(540, yK + 60, 'zapiši odluku: potvrdi', INK, '#fff6ea', '#e0b47e', 14)
msg(f, 660, yK, 740, yT, 'potvrdi', 'green', 'start', frac=.45)
msg(f, 660, yK, 760, yM, '', 'green')
f.text(460, yT + 34, 'zapisala na disk, drži zaključavanja', 14, GRAY, 400, 'start')
f.text(780, yT + 34, 'potvrđeno', 14, GREEN, 700, 'start'); f.text(780, yM + 34, 'potvrđeno', 14, GREEN, 700, 'start')
f.text(560, 452, 'Sudionik koji kaže „da” obećava da će moći potvrditi; jedno „ne” ili istek znači poništi sve.', 16, INK, 700)
f.save('2pc')

# 3. Coordinator crashes after prepare: participants are in doubt.
f = Figure(h=430)
yK, yT, yM = 90, 220, 350
lanes(f, [('Koordinator', yK), ('Teme', yT), ('Timovi', yM)])
msg(f, 230, yK, 300, yT, '', 'blue')
f.text(160, yK + 40, 'pripremi', 16, ACCENT, 700, 'start')
msg(f, 230, yK, 330, yM, '', 'blue')
msg(f, 320, yT, 420, yK, 'da', 'green', 'start', frac=.5)
msg(f, 350, yM, 450, yK, 'da', 'green', 'start', dy=30, frac=.75)
f.text(520, yK + 10, '✕', 32, RED, 700); f.text(550, yK - 12, 'rušenje prije odluke', 15, RED, 700, 'start')
for y in [yT, yM]:
    f.rect(450, y - 14, 610, 28, '#fff6ea', '#e0b47e', 6)
    f.text(755, y + 6, 'nesigurna: ne smije potvrditi ni poništiti; drži zaključavanja', 14, ORANGE, 700)
f.text(560, 414, 'Sudionici čekaju dok se koordinator ne vrati i pročita odluku sa svog diska: 2PC blokira.', 16, INK, 700)
f.save('in-doubt')

# 4. Saga with compensation.
f = Figure(h=430)
xs = [40, 400, 760]
f.card(xs[0], 50, 300, 90, 'T1 Teme: rezerviraj', 'tema 12 zauzeta', GREEN)
f.card(xs[1], 50, 300, 90, 'T2 Timovi: upiši tim', 'odbijeno: T7 već ima temu', failed=True)
f.card(xs[2], 50, 300, 90, 'T3 Mentor: potvrdi', 'ne izvodi se', GRAY)
f.arrow([(344, 95), (396, 95)], 'green'); f.arrow([(704, 95), (756, 95)], 'gray', dash=True)
f.card(xs[0], 230, 300, 90, 'C1 Teme: otkaži', 'tema 12 opet slobodna', ORANGE)
f.parts.append(f'<path d="M 550 144 C 550 260, 420 275, 344 275" fill="none" stroke="{ORANGE}" stroke-width="2.6" marker-end="url(#arrow-orange)"/>')
f.text(565, 215, 'kompenzacija', 15, ORANGE, 700, 'start')
f.text(560, 372, 'Svaki korak je lokalna transakcija; ako kasniji korak ne uspije, izvode se kompenzacije', 16, INK, 700)
f.text(560, 398, 'za već potvrđene korake, obrnutim redom.', 16, INK, 700)
f.save('saga')

# 5. Choreography vs orchestration.
f = Figure(h=460)
f.text(280, 34, 'Koreografija: događaji', 20, INK, 700)
f.text(840, 34, 'Orkestracija: jedan upravitelj', 20, INK, 700)
f.line(560, 20, 560, 420, '#c6dbe8', 2)
f.card(150, 60, 260, 80, 'Teme', '')
f.card(150, 200, 260, 80, 'Timovi', '')
f.card(150, 340, 260, 80, 'Mentori', '')
f.arrow([(280, 144), (280, 196)], 'orange'); f.text(296, 176, '„tema rezervirana”', 15, ORANGE, 700, 'start')
f.arrow([(280, 284), (280, 336)], 'orange'); f.text(296, 316, '„tim upisan”', 15, ORANGE, 700, 'start')
f.card(700, 60, 280, 80, 'Upravitelj prijave', 'pamti korak', ORANGE)
for k, (n, y) in enumerate([('Teme', 220), ('Timovi', 220), ('Mentori', 220)]):
    x = 600 + k * 170
    f.card(x, 300, 150, 80, n, '')
    f.arrow([(840, 144), (x + 75, 296)], 'blue')
f.text(840, 440, 'Tijek je na jednom mjestu; upravitelj mora biti trajan.', 15, GRAY)
f.text(280, 440, 'Nema središta; tijek je razasut po uslugama.', 15, GRAY)
f.save('choreography')
