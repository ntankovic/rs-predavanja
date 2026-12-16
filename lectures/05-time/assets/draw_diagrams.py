"""Lecture 05 diagrams, Croatian first, in the Lecture 01-04 card style (2026-12-09).

Writes <name>.hr.svg and <name>.hr.pdf. English variants follow after Croatian review.
Requires rsvg-convert.

All space-time diagrams use one running scenario (nodes S = studentica, A and B = two replicas of
the submission service): S sends v1 to A; A saves it and confirms; S then sends v2 to B; B has an
unrelated local event b1. Time runs left to right; arrows are messages from sender to receiver.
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

    def save(self, name):
        p = ROOT / f'{name}.hr.svg'
        p.write_text(''.join(self.parts) + '</svg>')
        subprocess.run(['rsvg-convert', '-f', 'pdf', '-o', str(p.with_suffix('.pdf')), str(p)], check=True)


# Running scenario: true times in seconds after 10:00:00 and node of each event.
LANES = {'S': ('Studentica', 110), 'A': ('Replika A', 255), 'B': ('Replika B', 400)}
EVENTS = {'s1': ('S', 3.0), 'b1': ('B', 4.0), 'a1': ('A', 5.0), 'a2': ('A', 5.6),
          's2': ('S', 6.0), 's3': ('S', 6.6), 'b2': ('B', 7.2)}
MESSAGES = [('s1', 'a1', 'v1'), ('a2', 's2', 'potvrda'), ('s3', 'b2', 'v2')]
X0, X1 = 200, 1080


def ex(t):
    return 230 + (t - 3.0) * 175


def space_time(h=560, lanes_end=X1):
    f = Figure(h=h)
    for key, (label, y) in LANES.items():
        f.text(24, y + 7, label, 19, INK, 700, 'start')
        f.arrow([(X0 - 30, y), (lanes_end, y)], 'gray', width=2)
    f.text(lanes_end - 4, LANES['S'][1] - 46, 'vrijeme →', 16, GRAY, 700, 'end')
    for a, b, label in MESSAGES:
        (na, ta), (nb, tb) = EVENTS[a], EVENTS[b]
        ya, yb = LANES[na][1], LANES[nb][1]
        x1, x2 = ex(ta), ex(tb)
        # Stop the arrow head just before the receiving dot.
        k = 1 - 12 / ((x2 - x1) ** 2 + (yb - ya) ** 2) ** .5
        f.arrow([(x1, ya), (x1 + (x2 - x1) * k, ya + (yb - ya) * k)], 'blue', width=2.6)
        # Label a third of the way from the sender, beside the arrow, clear of the lanes.
        mx, my = x1 + (x2 - x1) * .38, ya + (yb - ya) * .38
        f.text(mx + (12 if yb > ya else -12), my + 6, label, 16, ACCENT, 700, 'start' if yb > ya else 'end')
    return f


def events(f, names=True, tags=None, tag_color=INK, hot=(), below_tags=()):
    """Draw events; tags maps event -> text shown above (S, A) or below (B) the dot."""
    for e, (n, t) in EVENTS.items():
        x, y = ex(t), LANES[n][1]
        f.dot(x, y, RED if e in hot else INK)
        if names:
            f.text(x, y + (-16 if n != 'B' else 28), e, 16, GRAY, 700)
        if tags and e in tags:
            below = n != 'S' or e in below_tags
            ty = (y + 58 if names else y + 36) if below else (y - 44 if names else y - 26)
            f.pill(x, ty, tags[e], RED if e in hot else tag_color)


# 1. Last write wins with a skewed clock: v2 is sent after v1 is confirmed, yet carries an older timestamp.
f = space_time()
events(f, names=False, tags={'a1': 'upis v1 · 10:00:05', 'b2': 'upis v2 · 10:00:03'}, hot=('b2',), below_tags=('a1',))
f.text(ex(7.2) + 90, LANES['B'][1] + 76, 'sat B kasni 4 s (stvarno 10:00:07)', 15, RED, 700, 'end')
f.rect(30, 496, 1060, 52, '#fdf3f3', '#e3b9bc', 10)
f.text(560, 529, 'Pobjeđuje zadnji upis (LWW): 10:00:05 > 10:00:03, pa ostaje v1, iako je v2 poslana nakon potvrde za v1.', 17, RED, 700)
f.save('lww-skew')

# 2. Happens-before on the same scenario: the causal chain and an unrelated event.
f = space_time()
events(f, names=True, hot=())
f.dot(ex(4.0), LANES['B'][1], ORANGE)
f.text(ex(4.0), LANES['B'][1] + 52, 'lokalni događaj', 15, ORANGE, 700)
f.rect(30, 488, 1060, 62, '#f8fbfd', '#c6dbe8', 10)
f.text(560, 514, 's1 → a1 → a2 → s2 → s3 → b2   (isti čvor ili poruka, pa prijelazno)', 18, INK, 700, 'middle', MONO)
f.text(560, 539, 'b1 ∥ s1, a1, a2, s2, s3: nijedan lanac poruka ne vodi od jednog do drugog', 17, ORANGE, 700)
f.save('happens-before')

# 3. Lamport timestamps on the same scenario.
f = space_time()
L = {'s1': '1', 'b1': '1', 'a1': '2', 'a2': '3', 's2': '4', 's3': '5', 'b2': '6'}
events(f, names=True, tags=L, tag_color=ACCENT)
f.rect(30, 488, 1060, 62, '#f8fbfd', '#c6dbe8', 10)
f.text(560, 514, 'Primanje: t := max(t, t iz poruke) + 1.   b2: max(1, 5) + 1 = 6', 18, INK, 700, 'middle', MONO)
f.text(560, 539, 'Upis v1 ima 2, upis v2 ima 6: novija verzija pobjeđuje bez obzira na satove.', 17, GREEN, 700)
f.save('lamport-clock')

# 4. Vector timestamps on the same scenario; node order ⟨S, A, B⟩.
f = space_time()
V = {'s1': '⟨1,0,0⟩', 'b1': '⟨0,0,1⟩', 'a1': '⟨1,1,0⟩', 'a2': '⟨1,2,0⟩',
     's2': '⟨2,2,0⟩', 's3': '⟨3,2,0⟩', 'b2': '⟨3,2,2⟩'}
# Event pairs on one lane are close; put alternate tags higher so they do not overlap.
f2 = f
for e, (n, t) in EVENTS.items():
    x, y = ex(t), LANES[n][1]
    f2.dot(x, y, INK)
    f2.text(x, y + (-16 if n != 'B' else 28), e, 16, GRAY, 700)
    ty = (y - 44) if n == 'S' else y + 58
    f2.pill(x, ty, V[e], ACCENT, size=16)
f.rect(30, 488, 1060, 62, '#f8fbfd', '#c6dbe8', 10)
f.text(560, 514, 'Primanje: najveća vrijednost po mjestima, zatim +1 na svom mjestu.  b2: ⟨3,2,1⟩ → ⟨3,2,2⟩', 17, INK, 700, 'middle', MONO)
f.text(560, 539, 'Vektor ⟨S, A, B⟩: koliko događaja svakog čvora zna ovaj događaj (uključujući sebe).', 17, GRAY, 700)
f.save('vector-clock')

# 5. NTP: one request-response exchange and the offset estimate (RFC 5905 notation, ms, illustrative).
f = Figure(h=440)
yc, ys = 90, 300
xa, xb, xc, xd = 220, 500, 640, 920
f.text(24, yc + 7, 'Klijent', 19, INK, 700, 'start'); f.text(24, ys + 7, 'NTP poslužitelj', 19, INK, 700, 'start')
f.arrow([(190, yc), (1080, yc)], 'gray', width=2); f.arrow([(190, ys), (1080, ys)], 'gray', width=2)
f.arrow([(xa, yc), (xb - 6, ys - 10)], 'blue', width=2.6)
f.arrow([(xc, ys), (xd - 6, yc + 10)], 'blue', width=2.6)
for x, y, lab, val, up in [(xa, yc, 't1', '1000', True), (xb, ys, 't2', '1050', False), (xc, ys, 't3', '1052', False), (xd, yc, 't4', '1022', True)]:
    f.dot(x, y)
    dx = {'t2': -30, 't3': 30}.get(lab, 0)
    f.pill(x + dx, y - 30 if up else y + 34, f'{lab} = {val}', ACCENT, size=16)
f.text(350, 190, 'zahtjev', 16, ACCENT, 700, 'end'); f.text(770, 190, 'odgovor (t1, t2, t3)', 16, ACCENT, 700, 'start')
f.text(560, ys + 74, 'obrada na poslužitelju: t3 − t2', 15, GRAY)
f.rect(30, 384, 1060, 50, '#f8fbfd', '#c6dbe8', 10)
f.text(300, 416, 'δ = (t4 − t1) − (t3 − t2) = 20 ms', 18, INK, 700, 'middle', MONO)
f.text(820, 416, 'θ = ((t2 − t1) + (t3 − t4)) / 2 = 40 ms', 18, INK, 700, 'middle', MONO)
f.text(1080, 40, 't1 i t4 po satu klijenta, t2 i t3 po satu poslužitelja', 15, GRAY, 400, 'end')
f.save('ntp-exchange')

# 6. Version vectors for the exercise: X < Y, X < Z, Y ∥ Z (nodes ⟨laptop, mobitel, predaja⟩ are not drawn).
f = Figure(h=310)
for x, name, vec, col in [(170, 'X', '⟨2,1,0⟩', INK), (560, 'Y', '⟨2,2,0⟩', ACCENT), (950, 'Z', '⟨3,1,0⟩', ORANGE)]:
    f.rect(x - 130, 40, 260, 92, '#f8fbfd', '#c6dbe8', 14)
    f.text(x, 76, f'verzija {name}', 19, INK, 700)
    f.text(x, 112, vec, 24, col, 700, 'middle', MONO)
f.arrow([(304, 86), (424, 86)], 'blue'); f.text(364, 72, 'X < Y', 18, ACCENT, 700, 'middle', MONO)
f.parts.append(f'<path d="M170 136 C 170 225, 950 225, 950 140" fill="none" stroke="{ORANGE}" stroke-width="3" marker-end="url(#arrow-orange)"/>')
f.text(560, 250, 'X < Z', 18, ORANGE, 700, 'middle', MONO)
f.text(755, 92, 'Y ∥ Z', 22, RED, 700)
f.text(560, 286, 'Y ima veći drugi broj, Z veći prvi: nijedan ne zna za drugog, pa su verzije konkurentne.', 17, GRAY)
f.save('version-vectors')
