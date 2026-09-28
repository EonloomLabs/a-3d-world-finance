"""Prefix local documentation and 3D links in a translated MDX edition."""

import argparse
import re
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--locale', choices=('en', 'ja'), required=True)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1] / 'content' / 'docs'
    changed = 0
    for file in root.rglob(f'*.{args.locale}.mdx'):
        source = file.read_text()
        localized = re.sub(
            r'(?<=[(\"\'])/(docs|world)(?=/|[)#\"\'])',
            lambda match: f'/{args.locale}/{match[1]}',
            source,
        )
        if localized != source:
            file.write_text(localized)
            changed += 1
    print(f'{args.locale}: localized links in {changed} files')


if __name__ == '__main__':
    main()
