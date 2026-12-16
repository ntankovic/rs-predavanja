"""Lecture 10 diagrams, Croatian first, in the Lecture 01-09 card style (2026-12-10).

Writes <name>.hr.svg and <name>.hr.pdf. English variants follow after Croatian review.
Requires rsvg-convert. Running example: when a topic is confirmed, several services (Obavijesti,
Kalendar, Izvještaji) must learn about it through a message broker.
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

def boxes(f, x, y, labels, w=46, h=40, fill='#eef5fa', stroke='#b7d0e0', color=INK, size=16):
    """A row of message/offset boxes starting at (x, y)."""
    for k, lab in enumerate(labels):
        fl, st, co = (fill, stroke, color) if not isinstance(lab, tuple) else lab[1:]
        lab = lab if not isinstance(lab, tuple) else lab[0]
        f.rect(x + k * (w + 6), y, w, h, fl, st, 7)
        f.text(x + k * (w + 6) + w / 2, y + h / 2 + 6, lab, size, co, 700, 'middle', MONO)


def cross(f, x, y, s=10):
    f.line(x - s, y - s, x + s, y + s, RED, 3.5); f.line(x - s, y + s, x + s, y - s, RED, 3.5)


# 1. Queue (competing consumers) vs publish-subscribe (fan-out).
f = Figure(h=470)
f.text(280, 34, 'Red: natjecateljski potrošači', 20, INK, 700)
f.text(840, 34, 'Objavi-pretplati: kopija svakome', 20, INK, 700)
f.line(560, 20, 560, 430, '#c6dbe8', 2)
f.card(30, 70, 170, 80, 'Teme', 'proizvođač')
f.region(230, 80, 180, 60, '', ACCENT)
boxes(f, 245, 90, ['m3', 'm2', 'm1'], w=44, h=40)
f.arrow([(204, 110), (226, 110)], 'blue')
f.card(250, 230, 150, 80, 'Radnik 1', 'm1, m3')
f.card(420, 230, 130, 80, 'Radnik 2', 'm2')
f.arrow([(320, 144), (320, 226)], 'blue'); f.arrow([(380, 144), (470, 226)], 'blue')
f.text(280, 360, 'Svaku poruku obradi jedan radnik:', 16, INK, 700)
f.text(280, 386, 'više radnika = više obrađenih poruka u sekundi.', 16, GRAY)
f.card(590, 70, 190, 80, 'Teme', 'objavljuje')
f.card(810, 70, 290, 80, '„tema potvrđena”', 'kanal (topic)', ORANGE)
f.arrow([(784, 110), (806, 110)], 'blue')
for k, n in enumerate(['Obavijesti', 'Kalendar', 'Izvještaji']):
    x = 600 + k * 170
    f.card(x, 230, 160, 80, n, 'svoja kopija', GREEN)
    f.arrow([(955, 154), (x + 80, 226)], 'orange')
f.text(840, 360, 'Svaki pretplatnik dobije svaku poruku:', 16, INK, 700)
f.text(840, 386, 'novi pretplatnik ne mijenja proizvođača.', 16, GRAY)
f.text(560, 450, 'Posrednik pamti poruke dok ih potrošač ne preuzme: proizvođač i potrošač ne moraju raditi u isto vrijeme.', 15, GRAY)
f.save('queue-pubsub')

# 2. Consumer crashes after the e-mail, before the ack: the broker redelivers.
f = Figure(h=440)
yP, y1, y2 = 90, 220, 350
lanes(f, [('Posrednik', yP), ('Obavijesti 1', y1), ('Obavijesti 2', y2)], x0=200)
msg(f, 240, yP, 330, y1, 'isporuči m', 'blue', 'start', -6, .35)
f.pill(450, y1 - 34, 'pošalji e-poštu', GREEN, '#f1f8f3', '#b9d8c2', 15)
f.dot(450, y1, GREEN)
cross(f, 560, y1); f.text(560, y1 + 40, 'rušenje prije potvrde', 15, RED, 700)
f.text(560, yP - 22, 'nema potvrde: veza prekinuta', 15, ORANGE, 700)
msg(f, 680, yP, 780, y2, 'ponovno isporuči m', 'orange', 'start', -6, .3)
f.dot(860, y2, GREEN); f.pill(860, y2 + 40, 'pošalji e-poštu', GREEN, '#f1f8f3', '#b9d8c2', 15)
msg(f, 920, y2, 1010, yP, 'potvrdi (ack)', 'green', 'end', -6, .55)
f.text(560, 425, 'Posrednik ne zna je li obrada bila gotova: student dobiva dvije e-poruke.', 17, INK, 700)
f.save('ack-redelivery')

# 3. Ack before or after processing.
f = Figure(h=400)
rows = [(60, 'Potvrdi pa obradi', ['primi', 'potvrdi', 'obradi'], 'najviše jednom: poruka izgubljena', RED),
        (230, 'Obradi pa potvrdi', ['primi', 'obradi', 'potvrdi'], 'barem jednom: obrada dvaput', ORANGE)]
for y, title, steps, result, col in rows:
    f.text(30, y + 18, title, 20, INK, 700, 'start')
    for k, s in enumerate(steps):
        x = 30 + k * 220
        f.card(x, y + 36, 180, 70, s, 'ne izvodi se' if k == 2 else '', GRAY if k == 2 else GREEN)
        if k == 1:
            f.arrow([(x - 36, y + 71), (x - 4, y + 71)], 'green')
    cross(f, 450, y + 71, 12)
    f.text(450, y + 132, 'rušenje', 15, RED, 700)
    f.card(720, y + 36, 370, 70, result, 'posrednik isporuči ponovno' if col == ORANGE else 'posrednik je već zaboravio poruku', col)
f.text(560, 385, 'Obrada i potvrda nisu jedna atomarna radnja: biramo što se može dogoditi nakon rušenja.', 16, INK, 700)
f.save('delivery-semantics')

# 4. Causal broadcast: C holds back m2 until m1 is delivered.
f = Figure(h=440)
yA, yB, yC = 90, 220, 350
lanes(f, [('Teme', yA), ('Kalendar', yB), ('Obavijesti', yC)], x0=180)
f.dot(230, yA, INK); f.text(230, yA - 22, 'm1: tema 12 potvrđena', 16, INK, 700, 'start')
msg(f, 230, yA, 380, yB, '', 'blue')
msg(f, 230, yA, 860, yC, '', 'blue', dash=True); f.text(700, 268, 'm1 kasni', 15, ACCENT, 700)
f.dot(380, yB, ACCENT); f.text(392, yB + 30, 'isporuči m1', 15, ACCENT, 700, 'start')
f.dot(470, yB, INK); f.text(470, yB - 22, 'm2: obrana teme 12 u 10:00', 16, INK, 700, 'start')
msg(f, 470, yB, 600, yC, '', 'orange')
f.pill(640, yC + 40, 'primi m2 → zadrži', ORANGE, '#fff6ea', '#e9c9a3', 15)
f.dot(860, yC, ACCENT); f.pill(940, yC + 40, 'isporuči m1, pa m2', GREEN, '#f1f8f3', '#b9d8c2', 15)
f.text(560, 425, 'm1 → m2 (Kalendar je m2 poslao nakon m1): uzročna isporuka ne smije ih zamijeniti.', 16, INK, 700)
f.save('causal-holdback')

# 5. Partitioned log with consumer offsets.
f = Figure(h=470)
f.text(30, 28, 'Kanal „prijave”, ključ = tim', 20, INK, 700, 'start')
parts = [('P0', ['T2', 'T5', 'T2', 'T9', 'T5', 'T2']), ('P1', ['T7', 'T7', 'T3', 'T7', 'T3']), ('P2', ['T4', 'T8', 'T4', 'T1'])]
for k, (p, evs) in enumerate(parts):
    y = 80 + k * 80
    f.text(30, y + 27, p, 18, INK, 700, 'start')
    boxes(f, 80, y, [(e, '#fff6ea', '#e9c9a3', ORANGE) if e == 'T7' else e for e in evs], w=56, h=40, size=15)
    for i in range(len(evs)):
        f.text(80 + i * 62 + 28, y + 58, str(i), 13, GRAY, 400, 'middle', MONO)
    f.arrow([(80 + len(evs) * 62 + 6, y + 20), (80 + len(evs) * 62 + 50, y + 20)], 'gray', width=2)
f.text(470, 176, 'novi događaj ide na kraj', 14, GRAY, 400, 'start')
# consumer group offsets
f.card(700, 70, 390, 110, 'Grupa „Obavijesti”', 'P0, P1 → potrošač 1;  P2 → potrošač 2')
f.card(700, 210, 390, 90, 'Grupa „Izvještaji”', 'čita iste događaje od svog pomaka', GREEN)
f.pill(80 + 3 * 62 + 28, 60, 'Obavijesti: 3', ACCENT, '#eef5fa', '#b7d0e0', 13)
f.pill(80 + 1 * 62 + 20, 60, 'Izvještaji: 1', GREEN, '#f1f8f3', '#b9d8c2', 13)
f.text(560, 375, 'Svi događaji tima T7 su u P1, pa ih potrošač čita redom kojim su upisani.', 16, INK, 700)
f.text(560, 402, 'Između particija nema zajedničkog poretka. Pomak (offset) je samo broj po particiji;', 16, GRAY)
f.text(560, 426, 'događaji ostaju zapisani i nakon čitanja, pa grupa može vratiti pomak i čitati ponovno.', 16, GRAY)
f.save('log-partitions')
