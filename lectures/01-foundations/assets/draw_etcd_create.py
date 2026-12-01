"""etcd: read-then-write race versus create-if-absent transaction (bilingual).

Original artwork in the card style of draw_sequences.py. Two panels, time runs
downward, the same two clients A and B try to create the same key k.
Left: GET then PUT as two calls; both GETs see no key, so both PUTs succeed
and B silently overwrites A. Right: one etcd transaction
(If create_revision(k) == 0 Then Put Else Get); A succeeds, B fails and reads A.
Run: python3 draw_etcd_create.py, then `just headless-preview <svg>` for the PDF.
"""
from draw_sequences import (ROOT, FONT, MONO, INK, MUTED, BLUE, RED, GREEN, AMBER,
                            text, card, svg)

W, H = 1120, 560
PANEL_W = 540
LANE_TOP, LANE_BOTTOM = 132, 452
STEP = 38


def harrow(x1, x2, y, colour, marker):
    """Horizontal message arrow with a slight downward slope (time passes)."""
    return (f'<path d="M{x1} {y}L{x2} {y + 10}" fill="none" stroke="{colour}" stroke-width="2.8" '
            f'stroke-linecap="round" marker-end="url(#arrow-{marker})"/>')


def lanes(ox, t):
    a, e, b = ox + 78, ox + 270, ox + 462
    out = []
    for x, label, accent in [(a, t('Klijent A', 'Client A'), BLUE), (e, 'etcd', GREEN),
                             (b, t('Klijent B', 'Client B'), AMBER)]:
        out += [card(x - 72, 76, 144, 46, '#f8fbfd', '#c6dbe8', accent),
                text(x + 6, 106, label, 20, 600),
                f'<path d="M{x} {LANE_TOP}V{LANE_BOTTOM}" stroke="#b5c7d2" stroke-width="2" stroke-dasharray="5 7"/>']
    return out, a, e, b


def message(x_from, x_to, y, label, colour, marker, mono=True, label_colour=None):
    mid = (x_from + x_to) / 2
    return [harrow(x_from + (6 if x_to > x_from else -6), x_to + (-8 if x_to > x_from else 8), y, colour, marker),
            text(mid, y - 7, label, 16, 400, label_colour or colour, family=MONO if mono else FONT)]


def read_then_write(t):
    ox = 0
    body = [card(ox + 8, 8, PANEL_W - 16, 52, '#fbecee', '#e8c2c5', RED),
            text(ox + PANEL_W / 2 + 6, 42, t('Read-then-write: dva zasebna poziva',
                                             'Read-then-write: two separate calls'), 21, 600, '#a23b43')]
    out, a, e, b = lanes(ox, t)
    body += out
    y = 158
    body += message(a, e, y, 'GET k', BLUE, 'blue')
    body += message(e, a, y + STEP, t('nema ključa', 'no key'), BLUE, 'blue', False)
    body += message(b, e, y + 2 * STEP, 'GET k', AMBER, 'amber')
    body += message(e, b, y + 3 * STEP, t('nema ključa', 'no key'), AMBER, 'amber', False)
    body += message(a, e, y + 4 * STEP, 'PUT k = A', BLUE, 'blue')
    body += message(e, a, y + 5 * STEP, 'OK', BLUE, 'blue', False)
    body += message(b, e, y + 6 * STEP, 'PUT k = B', AMBER, 'amber')
    body += message(e, b, y + 7 * STEP, t('OK — prepisuje A', 'OK — overwrites A'), RED, 'red', False, RED)
    # Race window on A's lifeline: between its read and its write, B reads the same state.
    top, bottom = y + STEP + 12, y + 4 * STEP - 4
    body += [f'<rect x="{a - 9}" y="{top}" width="18" height="{bottom - top}" rx="5" fill="#fff1df" '
             f'stroke="#e1be89" stroke-width="1.4"/>',
             text(a - 18, (top + bottom) / 2 - 4, t('prozor', 'race'), 16, 600, '#976023', 'end'),
             text(a - 18, (top + bottom) / 2 + 16, t('utrke', 'window'), 16, 600, '#976023', 'end')]
    body += [card(ox + 8, 472, PANEL_W - 16, 76, '#fbecee', '#e8c2c5', RED),
             text(ox + PANEL_W / 2 + 6, 504, t('Oba klijenta misle da su stvorila ključ.',
                                               'Both clients believe they created the key.'), 19, 600, '#a23b43'),
             text(ox + PANEL_W / 2 + 6, 530, t('Invarijanta „samo jedan” prekršena.',
                                               'The “only one” invariant is violated.'), 17, 400, '#a23b43')]
    return body


def create_if_absent(t):
    ox = W - PANEL_W
    body = [card(ox + 8, 8, PANEL_W - 16, 52, '#eef7f2', '#b9dcc8', GREEN),
            text(ox + PANEL_W / 2 + 6, 42, t('Create-if-absent: jedna transakcija',
                                             'Create-if-absent: one transaction'), 21, 600, GREEN)]
    out, a, e, b = lanes(ox, t)
    body += out
    y = 158
    # Atomic compare-and-put blocks on the etcd lifeline.
    for yy in (y, y + 3 * STEP):
        body.append(f'<rect x="{e - 10}" y="{yy + 2}" width="20" height="{STEP + 8}" rx="5" fill="#e3f2ea" '
                    f'stroke="{GREEN}" stroke-width="1.6"/>')
    body += message(a, e, y, 'Txn(k = A)', BLUE, 'blue')
    body += message(e, a, y + STEP, t('uspjelo', 'succeeded'), BLUE, 'blue', False, GREEN)
    body += message(b, e, y + 3 * STEP, 'Txn(k = B)', AMBER, 'amber')
    body += message(e, b, y + 4 * STEP, t('neuspjelo: k = A', 'failed: k = A'), AMBER, 'amber', False)
    # Legend: what one Txn does, drawn over the lifelines on a white card.
    ly = y + 5 * STEP + 26
    body += [card(ox + 30, ly, PANEL_W - 60, 72, '#ffffff', '#b9dcc8', GREEN),
             text(ox + PANEL_W / 2 + 6, ly + 29, t('Txn = usporedba i upis u jednom nedjeljivom koraku:',
                                                   'Txn = compare and write in one atomic step:'), 16, 600, GREEN),
             text(ox + PANEL_W / 2 + 6, ly + 54, t('ako k ne postoji → PUT, inače → GET',
                                                   'if k absent → PUT, else → GET'), 16, 400, INK, family=MONO)]
    body += [card(ox + 8, 472, PANEL_W - 16, 76, '#eef7f2', '#b9dcc8', GREEN),
             text(ox + PANEL_W / 2 + 6, 504, t('Samo A stvara ključ; B dobiva njegovu vrijednost.',
                                               'Only A creates the key; B receives its value.'), 19, 600, GREEN),
             text(ox + PANEL_W / 2 + 6, 530, t('Isto vrijedi za bilo koji redoslijed dolaska.',
                                               'The same holds for any arrival order.'), 17, 400, GREEN)]
    return body


for lang in ('hr', 'en'):
    def t(hr, en):
        return hr if lang == 'hr' else en
    title = t('etcd: read-then-write nasuprot create-if-absent', 'etcd: read-then-write versus create-if-absent')
    (ROOT / f'etcd-create.{lang}.svg').write_text(svg(W, H, title, read_then_write(t) + create_if_absent(t)))
