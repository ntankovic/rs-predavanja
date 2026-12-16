"""Lecture 12 diagrams, Croatian first, in the Lecture 01-11 card style (2026-12-10).

Writes <name>.hr.svg and <name>.hr.pdf. English variants follow after Croatian review.
Requires rsvg-convert. Running example: the submission portal with a gateway, services Predaje, Ocjene
and Provjera plagijata; student 1042 and submissions 7731 (own) and 7732 (another student's).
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

def cross(f, x, y, s=10):
    f.line(x - s, y - s, x + s, y + s, RED, 3.5); f.line(x - s, y + s, x + s, y - s, RED, 3.5)


# 1. Token flow: login, gateway, service, service-to-service.
f = Figure(h=450)
f.card(30, 60, 190, 80, 'Student 1042', 'preglednik')
f.card(30, 300, 190, 80, 'Prijava (IdP)', 'izdaje token', ORANGE)
f.card(330, 60, 200, 80, 'Ulaz (gateway)', 'provjeri token')
f.card(640, 60, 200, 80, 'Predaje', 'provjeri vlasnika')
f.card(640, 300, 200, 80, 'Ocjene', 'token usluge', GREEN)
f.arrow([(125, 144), (125, 296)], 'orange'); f.text(140, 200, '1. prijava', 15, ORANGE, 700, 'start')
f.arrow([(105, 296), (105, 144)], 'orange', dash=True); f.text(90, 240, 'token', 15, ORANGE, 700, 'end')
f.arrow([(224, 100), (326, 100)], 'blue'); f.text(275, 88, '2. GET + token', 14, ACCENT, 700)
f.arrow([(534, 100), (636, 100)], 'blue'); f.text(585, 88, '3. token', 14, ACCENT, 700)
f.arrow([(740, 144), (740, 296)], 'green'); f.text(725, 225, '4. vlastiti identitet', 14, GREEN, 700, 'end')
f.region(880, 40, 220, 230, 'Token (JWT)', INK, '#fff6ea', 17, dash=False)
for k, line in enumerate(['sub: student-1042', 'iss: prijava.unipu', 'aud: portal', 'exp: 10:15', 'uloga: student', '+ potpis izdavatelja']):
    f.text(895, 98 + k * 28, line, 14, INK if k < 5 else ORANGE, 700, 'start', MONO)
f.text(560, 425, 'Svaka usluga provjerava potpis, rok (exp) i primatelja (aud); ovlasti nad objektom provjerava usluga koja ga čuva.', 15, GRAY)
f.save('token-flow')

# 2. Broken object level authorization.
f = Figure(h=400)
f.card(30, 140, 200, 90, 'Student 1042', 'token: sub = 1042')
rows = [(70, 'GET /predaje/7731', 'vlasnik 1042', True), (250, 'GET /predaje/7732', 'vlasnik 2001', False)]
for y, req, owner, own in rows:
    f.pill(390, y + 30, req, INK, '#eef5fa', '#b7d0e0', 16)
    f.arrow([(234, 185), (300, y + 30)], 'blue', width=2)
    f.card(520, y, 230, 64, 'bez provjere vlasnika', 'vraća predaju', ok=own, failed=not own)
    f.card(830, y, 250, 64, 'uz provjeru vlasnika', 'vraća predaju' if own else '403 zabranjeno', ok=True)
    f.arrow([(486, y + 30), (516, y + 30)], 'gray', width=2)
f.text(560, 370, 'Token kaže tko je student; samo usluga Predaje zna čija je predaja 7732 (OWASP API1:2023).', 16, INK, 700)
f.save('bola')

# 3. Trace waterfall.
f = Figure(h=450)
f.text(30, 34, 'Trag 4bf92f35…: POST /predaje', 20, INK, 700, 'start')
X0, SC = 330, 0.84  # px per ms
spans = [('Portal: POST /predaje', 0, 820, 0, ACCENT), ('Predaje: spremi', 40, 740, 1, ACCENT), ('Baza: INSERT', 60, 60, 2, GREEN),
         ('Provjera plagijata', 140, 620, 2, RED), ('Obavijesti: objavi', 770, 20, 2, GREEN)]
for k, (name, start, dur, depth, col) in enumerate(spans):
    y = 70 + k * 56
    f.text(30 + depth * 22, y + 24, name, 16, INK, 700, 'start')
    f.rect(X0 + start * SC, y + 4, max(dur * SC, 6), 30, col, 'none', 6)
    f.text(X0 + (start + dur) * SC + 10, y + 25, f'{dur} ms', 15, col, 700, 'start')
for ms in range(0, 900, 200):
    f.line(X0 + ms * SC, 62, X0 + ms * SC, 350, '#e3edf3', 1)
    f.text(X0 + ms * SC, 372, f'{ms} ms', 13, GRAY)
f.text(560, 408, 'traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01', 15, INK, 700, 'middle', MONO)
f.text(560, 436, 'Isti ID traga putuje kroz sve usluge; svaki raspon (span) pamti roditelja, početak i trajanje.', 15, GRAY)
f.save('trace-waterfall')

# 4. Design argument: invariant, failure scenario, evidence.
f = Figure(h=440)
f.card(370, 30, 380, 100, 'Invarijanta', 'prihvaćena predaja nikad se ne gubi', ACCENT)
f.card(40, 270, 380, 100, 'Scenarij ispada', 'radnik se sruši nakon upisa (08)', RED)
f.card(700, 270, 380, 100, 'Dokaz', 'prihvaćene = pohranjene, svaki sat', GREEN)
f.arrow([(470, 134), (300, 266)], 'gray'); f.arrow([(650, 134), (820, 266)], 'gray'); f.arrow([(424, 320), (696, 320)], 'gray')
f.text(330, 200, 'što može poći krivo?', 15, GRAY, 700, 'end')
f.text(790, 200, 'kako znamo da vrijedi?', 15, GRAY, 700, 'start')
f.text(560, 305, 'mehanizam: outbox,', 15, GRAY, 700)
f.text(560, 345, 'idempotentni potrošač', 15, GRAY, 700)
f.text(560, 420, 'Dizajn je obranjen kad za svaku invarijantu znamo ispad koji je ugrožava, mehanizam i mjeru koja to pokazuje.', 15, INK, 700)
f.save('design-argument')
