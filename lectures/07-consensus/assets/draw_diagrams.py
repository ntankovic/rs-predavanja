"""Lecture 07 diagrams, Croatian first, in the Lecture 01-06 card style (2026-12-09).

Writes <name>.hr.svg and <name>.hr.pdf. English variants follow after Croatian review.
Requires rsvg-convert. Running example: the submission database from Lecture 06 now runs on three
nodes A, B and C that agree on one log of commands (rok, predaje) with Raft.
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


TERM_FILL = {1: '#eef5fa', 2: '#f1f8f3', 3: '#fff6ea', 4: '#f4effa'}
TERM_LINE = {1: '#a3c9dc', 2: '#9cc9a9', 3: '#e0b47e', 4: '#b9a6d6'}


def log(f, x, y, entries, cw=118, h=56, committed=0, size=14):
    """Log as a row of cells; each entry is (term, command). Cells up to `committed` get a green base line."""
    for i, (t, cmd) in enumerate(entries):
        cx = x + i * (cw + 6)
        f.rect(cx, y, cw, h, TERM_FILL[t], TERM_LINE[t], 8, 1.6)
        f.text(cx + 10, y + 19, f'{i + 1}', 13, GRAY, 700, 'start')
        f.text(cx + cw - 10, y + 19, f'mandat {t}', 13, GRAY, 400, 'end')
        f.text(cx + cw / 2, y + 43, cmd, size, INK, 700, 'middle', MONO)
        if i < committed:
            f.rect(cx + 4, y + h - 5, cw - 8, 4, GREEN, rx=2)


# 1. Replicated log: every node applies the same commands in the same order and reaches the same state.
f = Figure(h=430)
cmds = [(1, 'rok=23:59'), (1, 'predaja Ana'), (1, 'predaja Ivo')]
f.card(20, 165, 190, 96, 'Portal', 'šalje naredbe')
for k, (name, y) in enumerate([('Čvor A', 30), ('Čvor B', 170), ('Čvor C', 310)]):
    f.text(270, y + 35, name, 19, INK, 700, 'start')
    log(f, 370, y + 5, cmds, committed=3)
    f.arrow([(752, y + 33), (800, y + 33)], 'green', width=2.6)
    f.card(808, y, 290, 70, 'stanje: rok 23:59', '2 predaje: Ana, Ivo', GREEN)
f.arrow([(214, 200), (264, 70)], 'blue', width=2.6)
f.text(560, 416, 'Isti dnevnik, isti redoslijed, deterministične naredbe → isto stanje na svakom čvoru.', 17, INK, 700)
f.save('replicated-log')

# 2. Raft node states.
f = Figure(h=400)
f.card(40, 150, 240, 100, 'Sljedbenik', 'prima upute vođe')
f.card(440, 150, 240, 100, 'Kandidat', 'traži glasove', ORANGE)
f.card(840, 150, 240, 100, 'Vođa', 'prima upise, šalje dnevnik', GREEN)
f.arrow([(284, 185), (436, 185)], 'orange'); f.text(360, 150, 'istek vremena:', 15, ORANGE, 700); f.text(360, 172, 'nema poruka vođe', 15, ORANGE, 400)
f.arrow([(684, 185), (836, 185)], 'green'); f.text(760, 172, 'glasovi većine', 15, GREEN, 700)
f.arrow([(436, 225), (284, 225)], 'gray'); f.text(360, 250, 'vidi viši mandat', 15, GRAY, 700)
f.parts.append(f'<path d="M 960 254 C 960 360, 160 360, 160 258" fill="none" stroke="{GRAY}" stroke-width="2.6" marker-end="url(#arrow-gray)"/>')
f.text(560, 352, 'vidi viši mandat: odstupa', 15, GRAY, 700)
f.parts.append(f'<path d="M 520 146 C 500 60, 640 60, 610 140" fill="none" stroke="{ORANGE}" stroke-width="2.6" marker-end="url(#arrow-orange)"/>')
f.text(560, 52, 'izbori bez pobjednika: novi mandat', 15, ORANGE, 700)
f.arrow([(40, 110), (100, 146)], 'gray'); f.text(36, 100, 'pokretanje ili oporavak', 15, GRAY, 700, 'start')
f.save('raft-states')

# 3. Election in term 2: A (old leader) crashed; B times out first, C votes for it; B has 2 of 3 votes.
f = Figure(h=440)
yA, yB, yC = 80, 210, 340
lanes(f, [('Čvor A', yA), ('Čvor B', yB), ('Čvor C', yC)])
f.text(240, yA - 22, 'vođa, mandat 1', 15, GREEN, 700, 'start')
f.text(400, yA + 14, '✕', 30, RED, 700)
f.text(430, yA - 14, 'ispao', 15, RED, 700, 'start')
f.rect(200, yB - 36, 300, 20, '#fff6ea'); f.text(350, yB - 21, 'čeka poruku vođe… istek (npr. 210 ms)', 13, ORANGE, 700)
f.rect(200, yC + 14, 420, 20, '#eef5fa'); f.text(410, yC + 29, 'čeka… (npr. 280 ms, kasnije)', 13, ACCENT, 700)
f.pill(660, yB - 30, 'mandat 2: kandidat', ORANGE, '#fff6ea', '#e0b47e', 14)
msg(f, 520, yB, 470, yA, '', 'orange', dash=True)
f.text(490, yA + 40, 'ne stiže', 14, RED, 700, 'start')
msg(f, 520, yB, 600, yC, 'glasaš li za B (mandat 2)?', 'orange', 'end', dy=0, frac=.55)
msg(f, 615, yC, 700, yB, 'da', 'green', 'start', dy=4, frac=.5)
f.pill(900, yB - 30, 'vođa: 2 od 3 glasa', GREEN, '#f1f8f3', '#9cc9a9', 14)
f.text(560, 420, 'Svaki čvor glasa najviše jednom po mandatu; za pobjedu treba većina svih čvorova (2 od 3).', 17, INK, 700)
f.save('election')

# 4. Any two majorities overlap.
f = Figure(h=400)
xs = [140, 340, 540, 740, 940]
for x, n in zip(xs, 'ABCDE'):
    f.card(x - 70, 150, 140, 80, f'Čvor {n}')
f.region(50, 100, 610, 190, 'izabrali B u mandatu 5: A, B, C', ACCENT)
f.region(460, 120, 610, 190, '', ORANGE)
f.text(1056, 300, 'D traži glasove u mandatu 5: C, D, E', 18, ORANGE, 600, 'end')
f.text(560, 345, 'Dvije većine od 5 imaju barem jedan zajednički čvor (C). C je već glasao u mandatu 5,', 17, INK, 700)
f.text(560, 372, 'zato drugi vođa u istom mandatu ne može dobiti 3 glasa.', 17, INK, 700)
f.save('majority-overlap')

# 5. Partition: old leader A (term 1) in the minority cannot commit; B (term 2) can.
f = Figure(h=450)
f.card(40, 60, 250, 96, 'Čvor A', 'misli da je vođa (mandat 1)', ORANGE)
f.card(700, 40, 290, 96, 'Čvor B', 'novi vođa (mandat 2)', GREEN)
f.card(700, 220, 290, 96, 'Čvor C', 'sljedbenik (mandat 2)')
f.line(560, 20, 560, 330, RED, 4, True)
f.text(560, 356, '⚡ particija', 18, RED, 700)
f.card(40, 240, 250, 80, 'Portal 1', 'upis „produži rok”')
f.arrow([(165, 236), (165, 160)], 'blue')
f.text(300, 100, 'treba potvrdu većine;', 15, RED, 700, 'start'); f.text(300, 122, 'nitko ne odgovara:', 15, RED, 700, 'start'); f.text(300, 144, 'nije potvrđeno', 15, RED, 700, 'start')
f.arrow([(845, 140), (845, 216)], 'green'); f.text(860, 175, 'B + C = većina:', 15, GREEN, 700, 'start'); f.text(860, 197, 'potvrđeno', 15, GREEN, 700, 'start')
f.text(560, 420, 'Dva čvora misle da su vođa, ali odlučivati može samo onaj koji dobiva potvrde većine.', 17, INK, 700)
f.save('partition-terms')

# 6. Commit: entry 3 is on a majority (A, B) and committed; entry 4 is only on the leader.
f = Figure(h=400)
f.text(24, 70, 'A (vođa)', 19, INK, 700, 'start'); log(f, 170, 40, [(1, 'rok=23:59'), (2, 'predaja Ana'), (2, 'predaja Ivo'), (2, 'predaja Eva')], committed=3)
f.text(24, 170, 'Čvor B', 19, INK, 700, 'start'); log(f, 170, 140, [(1, 'rok=23:59'), (2, 'predaja Ana'), (2, 'predaja Ivo')], committed=3)
f.text(24, 270, 'Čvor C', 19, INK, 700, 'start'); log(f, 170, 240, [(1, 'rok=23:59'), (2, 'predaja Ana')], committed=2)
f.region(166, 30, 374, 278, '', GREEN, dash=True)
f.text(353, 334, 'potvrđeno (na većini)', 16, GREEN, 700)
f.text(788, 120, 'samo na vođi:', 16, ORANGE, 700, 'start'); f.text(788, 142, 'još nije potvrđeno', 16, ORANGE, 700, 'start')
f.text(560, 384, 'Unos je potvrđen kad ga ima većina; tek tada ga čvorovi primjenjuju i portal dobiva „spremljeno”.', 16, INK, 700)
f.save('log-commit')

# 7. Vote restriction: C's log misses a committed entry, so A and B refuse to vote for it.
f = Figure(h=420)
f.text(24, 70, 'Čvor A', 19, INK, 700, 'start'); log(f, 170, 40, [(1, 'rok=23:59'), (2, 'predaja Ana'), (2, 'predaja Ivo')], committed=3)
f.text(24, 170, 'Čvor B', 19, INK, 700, 'start'); log(f, 170, 140, [(1, 'rok=23:59'), (2, 'predaja Ana'), (2, 'predaja Ivo')], committed=3)
f.text(24, 270, 'Čvor C', 19, INK, 700, 'start'); log(f, 170, 240, [(1, 'rok=23:59'), (2, 'predaja Ana')], committed=2)
f.card(600, 40, 490, 230, '', '')
f.text(625, 78, 'A ispadne. C traži glasove (mandat 3).', 17, INK, 700, 'start')
f.text(625, 112, 'B uspoređuje zadnje unose:', 16, INK, 400, 'start')
f.text(625, 140, 'isti mandat (2), B ima duži dnevnik', 16, INK, 400, 'start')
f.text(625, 174, 'B odbija: C bi izgubio „predaja Ivo”.', 16, RED, 700, 'start')
f.text(625, 212, 'B traži glasove: C glasa za B,', 16, GREEN, 700, 'start')
f.text(625, 236, 'B postaje vođa sa svim potvrđenim unosima.', 16, GREEN, 700, 'start')
f.text(560, 340, 'Glasa se samo za kandidata čiji je dnevnik barem jednako ažuran: prvo mandat zadnjeg unosa,', 16, INK, 700)
f.text(560, 366, 'zatim duljina. Zato novi vođa uvijek ima sve potvrđene unose.', 16, INK, 700)
f.save('vote-restriction')
