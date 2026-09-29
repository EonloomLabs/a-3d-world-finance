"""Apply categorized translations to MDX expression literals and code examples.

The main MDX extractor handles prose, headings, JSX attributes, and tables.
This pass handles quoted strings inside JSX expressions and literal examples.
"""

import argparse
import json
import re
from pathlib import Path


CONTENT = Path(__file__).resolve().parents[1] / 'content' / 'docs'
HAN = re.compile(r'[\u4e00-\u9fff]')
SINGLE_QUOTED = re.compile(r"'((?:\\'|[^'])*)'")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--locale', choices=('en', 'ja'), required=True)
    args = parser.parse_args()
    dictionary = json.loads((CONTENT.parent / 'i18n' / 'residual' / f'residual.{args.locale}.json').read_text())
    changed = 0
    for file in CONTENT.rglob(f'*.{args.locale}.mdx'):
        source = file.read_text()
        lines = []
        for line in source.splitlines(keepends=True):
            stripped = line.strip()
            if stripped in dictionary and HAN.search(stripped):
                line = line.replace(stripped, dictionary[stripped], 1)
            else:
                def replace(match: re.Match[str]) -> str:
                    original = match[1]
                    if not HAN.search(original) or original not in dictionary:
                        return match[0]
                    return "'" + dictionary[original].replace('\\', '\\\\').replace("'", "\\'") + "'"
                line = SINGLE_QUOTED.sub(replace, line)
            lines.append(line)
        result = ''.join(lines)
        if result != source:
            file.write_text(result)
            changed += 1
    print(f'{args.locale}: updated {changed} MDX files')


if __name__ == '__main__':
    main()
