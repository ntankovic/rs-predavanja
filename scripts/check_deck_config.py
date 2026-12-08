"""Fail if a committed slide deck was built from an older shared slide config.

Every deck must carry the current include-in-header and include-after-body
blocks of publishing/slides/revealjs.yml (favicon, logo link, corner
attendance QR aligned with the FIPU logo, ...). Quarto keeps the after-body
script line by line; in the header it drops CSS comments and rewrites
url()/data: resources, so those lines are skipped. A deck that fails was
committed from a stale build: rebuild it with `just slides <name> <lang>`.
Decks with an attendance slide must also contain the corner QR.

Usage: python3 scripts/check_deck_config.py [deck.html ...]  (default: all tracked decks)
"""

from pathlib import Path
import subprocess
import sys

import yaml

ROOT = Path(__file__).resolve().parents[1]


def required_lines():
    fmt = yaml.safe_load((ROOT / 'publishing/slides/revealjs.yml').read_text())['format']['revealjs']
    lines = []
    for key in ('include-in-header', 'include-after-body'):
        for line in fmt[key]['text'].splitlines():
            line = line.strip()
            if not line or line.startswith('/*') or 'url(' in line or 'data:' in line:
                continue
            lines.append(line)
    return lines


def main():
    decks = [Path(a) for a in sys.argv[1:]] or [
        ROOT / f for f in subprocess.run(
            ['git', 'ls-files', 'output/hr/slides/*.html', 'output/slides/*.html'],
            cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()]
    lines = required_lines()
    failures = []
    for deck in decks:
        if not deck.is_file():
            continue
        html = deck.read_text(errors='ignore')
        missing = [line for line in lines if line not in html]
        name = deck.relative_to(ROOT) if deck.is_relative_to(ROOT) else deck
        if missing:
            failures.append(f'{name}: built from an older shared config ({len(missing)} lines differ, '
                            f'first: {missing[0][:70]!r})')
        elif 'id="attendance"' in html and 'qr-corner' not in html:
            failures.append(f'{name}: attendance slide present but no corner QR')
    if failures:
        print('Deck config check failed; rebuild these decks (just slides <name> <lang>):\n  '
              + '\n  '.join(failures), file=sys.stderr)
        raise SystemExit(1)
    print(f'Deck config check: {len(decks)} decks match publishing/slides/revealjs.yml.')


if __name__ == '__main__':
    main()
