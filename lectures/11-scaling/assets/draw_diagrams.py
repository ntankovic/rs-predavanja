"""Lecture 11 diagrams, Croatian first, in the Lecture 01-10 card style (2026-12-10).

Writes <name>.hr.svg and <name>.hr.pdf. English variants follow after Croatian review.
Requires rsvg-convert. Running example: submissions of 50 000 students partitioned across nodes;
one course (Programiranje, 3000 students) has a deadline at the same time.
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

import math


def bar(f, x, y, w, h, frac, color=ACCENT, label=''):
    f.rect(x, y, w, h, '#eef5fa', '#c6dbe8', 6)
    f.rect(x, y + h * (1 - frac), w, h * frac, color, 'none', 6)
    if label:
        f.text(x + w / 2, y + h + 24, label, 16, INK, 700)


# 1. Partitioning combined with replication.
f = Figure(h=400)
nodes = ['Čvor A', 'Čvor B', 'Čvor C']
place = {'Čvor A': [('P0', 1), ('P1', 0), ('P2', 0)], 'Čvor B': [('P1', 1), ('P2', 0), ('P0', 0)], 'Čvor C': [('P2', 1), ('P0', 0), ('P1', 0)]}
for k, n in enumerate(nodes):
    x = 60 + k * 350
    f.region(x, 40, 300, 250, n, INK, '#f8fbfd', 19, dash=False)
    for j, (p, lead) in enumerate(place[n]):
        f.card(x + 20, 80 + j * 68, 260, 56, f'{p} {"vođa" if lead else "sljedbenik"}', '', ORANGE if lead else ACCENT)
f.text(560, 340, 'Particioniranje dijeli podatke (svaki čvor vodi trećinu), a replikacija (06) čuva kopije.', 17, INK, 700)
f.text(560, 368, 'Svaka particija ima svog vođu; ispad čvora A znači novi izbor vođe samo za P0.', 16, GRAY)
f.save('partition-replication')

# 2. Range vs hash partitioning.
f = Figure(h=440)
f.text(280, 34, 'Po rasponu ključa', 20, INK, 700)
f.text(840, 34, 'Raspršivanjem: hash(ključ) mod 3', 20, INK, 700)
f.line(560, 20, 560, 400, '#c6dbe8', 2)
for k, (r, sub) in enumerate([('A – F', 'Anić … Fabris'), ('G – M', 'Gobo … Mikulić'), ('N – Ž', 'Novak … Živković')]):
    f.card(40, 60 + k * 95, 200, 75, f'Čvor {"ABC"[k]}', '')
    f.pill(390, 98 + k * 95, r, INK, '#eef5fa', '#b7d0e0', 17)
    f.text(390, 130 + k * 95, sub, 14, GRAY)
    f.arrow([(320, 97 + k * 95), (246, 97 + k * 95)], 'gray', width=2)
f.text(280, 360, 'Raspon je brz za „od Gobo do Ivić”,', 16, INK, 700)
f.text(280, 386, 'ali ključ po vremenu šalje sve nove upise na zadnji čvor.', 16, ORANGE, 700)
for k, (key, h) in enumerate([('student 1042', 2), ('student 1043', 0), ('student 1044', 2), ('student 1045', 1)]):
    y = 75 + k * 62
    f.pill(690, y, key, INK, '#eef5fa', '#b7d0e0', 15)
    f.text(800, y + 5, f'→ hash … mod 3 = {h}', 15, GRAY, 400, 'start')
    f.text(1010, y + 5, f'Čvor {"ABC"[h]}', 15, ACCENT, 700)
f.text(840, 360, 'Susjedni ključevi završe na različitim čvorovima:', 16, INK, 700)
f.text(840, 386, 'opterećenje ravnomjerno, ali upit po rasponu ide svima.', 16, ORANGE, 700)
f.save('range-hash')

# 3. Hotspot: key = course vs key = student.
f = Figure(h=430)
f.text(280, 34, 'Ključ = kolegij', 20, INK, 700)
f.text(840, 34, 'Ključ = student', 20, INK, 700)
f.line(560, 20, 560, 390, '#c6dbe8', 2)
for k, v in enumerate([.12, 1.0, .15, .1]):
    bar(f, 90 + k * 110, 70, 70, 240, v, RED if v > .5 else ACCENT, f'Čvor {"ABCD"[k]}')
f.text(235, 58, 'Programiranje: 3000', 15, RED, 700)
for k, v in enumerate([.34, .31, .33, .32]):
    bar(f, 650 + k * 110, 70, 70, 240, v, GREEN, f'Čvor {"ABCD"[k]}')
f.text(280, 372, 'Rok za jedan veliki kolegij: jedan čvor na 100 %, ostali čekaju.', 16, INK, 700)
f.text(840, 372, 'Isti upisi, raspoređeni po mnogo različitih ključeva.', 16, INK, 700)
f.text(560, 415, 'Vruća particija: ključ s mnogo više prometa od ostalih. Više čvorova ne pomaže: jedan ključ je na jednom čvoru.', 15, GRAY)
f.save('hotspot')

# 4. Adding a node: hash mod N vs consistent hashing.
f = Figure(h=475)
f.text(280, 34, 'hash mod N: 3 → 4 čvora', 20, INK, 700)
f.text(840, 34, 'Prsten: dodajemo čvor D', 20, INK, 700)
f.line(560, 20, 560, 420, '#c6dbe8', 2)
f.text(110, 74, 'hash', 15, GRAY, 700); f.text(230, 74, 'mod 3', 15, GRAY, 700); f.text(350, 74, 'mod 4', 15, GRAY, 700)
moved = 0
for k, h in enumerate([17, 22, 9, 30, 13, 26, 8, 15]):
    y = 108 + k * 34
    a, b = h % 3, h % 4
    col = RED if a != b else GREEN
    moved += a != b
    f.text(110, y, str(h), 16, INK, 400, 'middle', MONO)
    f.text(230, y, 'ABC'[a], 16, INK, 700)
    f.text(350, y, 'ABCD'[b], 16, col, 700)
    if a != b:
        f.text(400, y, 'seli se', 14, RED, 700, 'start')
f.text(280, 425, f'{moved} od 8 ključeva mijenja čvor.', 17, RED, 700)
cx, cy, R = 840, 220, 122
f.parts.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="#c6dbe8" stroke-width="10"/>')
ang = {'A': -90, 'B': 30, 'C': 150, 'D': 90}
# arc owned by D after insertion: from C (150) clockwise... keys between B (30) and D (90) go to D
a0, a1 = math.radians(30), math.radians(90)
f.parts.append(f'<path d="M {cx + R*math.cos(a0):.1f} {cy + R*math.sin(a0):.1f} A {R} {R} 0 0 1 {cx + R*math.cos(a1):.1f} {cy + R*math.sin(a1):.1f}" fill="none" stroke="{ORANGE}" stroke-width="10"/>')
for n, a in ang.items():
    x, y = cx + R * math.cos(math.radians(a)), cy + R * math.sin(math.radians(a))
    f.dot(x, y, ORANGE if n == 'D' else INK, 13)
    lx, ly = cx + (R + 34) * math.cos(math.radians(a)), cy + (R + 34) * math.sin(math.radians(a)) + 7
    f.text(lx, ly, n, 20, ORANGE if n == 'D' else INK, 700)
f.text(cx, cy - 6, 'ključ ide prvom', 15, GRAY)
f.text(cx, cy + 16, 'čvoru u smjeru kazaljke', 15, GRAY)
f.text(840, 425, 'D preuzima samo luk između B i D (narančasto).', 17, ORANGE, 700)
f.text(560, 458, 'Kod mod N skoro svi ključevi mijenjaju čvor; kod prstena seli se samo dio, i to samo na novi čvor.', 15, GRAY)
f.save('mod-vs-ring')

# 5. Cache-aside.
f = Figure(h=430)
f.card(40, 170, 200, 90, 'Portal', 'aplikacija')
f.card(450, 50, 240, 90, 'Predmemorija', 'npr. Redis, TTL', GREEN)
f.card(450, 290, 240, 90, 'Baza', 'izvor istine')
f.arrow([(244, 190), (444, 90)], 'blue'); f.text(300, 140, '1. traži', 15, ACCENT, 700, 'end')
f.arrow([(244, 225), (444, 320)], 'orange'); f.text(330, 345, '2. promašaj: čitaj bazu', 15, ORANGE, 700, 'end')
f.arrow([(244, 210), (444, 125)], 'green', dash=True); f.text(360, 190, '3. spremi', 15, GREEN, 700, 'start')
f.region(800, 120, 290, 200, 'Promjena podatka', INK, '#f8fbfd', 18, dash=False)
f.text(820, 190, '1. upiši u bazu', 16, INK, 700, 'start')
f.text(820, 220, '2. obriši iz predmemorije', 16, INK, 700, 'start')
f.text(820, 268, 'između 1. i 2. netko', 15, ORANGE, 700, 'start')
f.text(820, 290, 'čita staru vrijednost', 15, ORANGE, 700, 'start')
f.text(560, 418, 'Predmemorija smanjuje opterećenje baze, ali vraća i zastarjele podatke: ne jamči konzistentnost s bazom.', 15, GRAY)
f.save('cache-aside')
