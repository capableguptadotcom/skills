"""Find a plan's next slice, or mark a slice done.

Usage (from the repository root):
    python <skill>/scripts/plan_state.py [--plan PATH]
    python <skill>/scripts/plan_state.py done N --evidence "what failed before and passes now" [--plan PATH]

A plan is a Markdown file with a "## Slices" section of numbered items, as shape-change writes it.
A slice is done when its item says **Done.** The first form only reads. "done" writes one line of the plan.
"""

import argparse
import re
import sys
from pathlib import Path

SKIP = {'.git', 'node_modules', '.venv', 'venv', '.claude', '.agents', '__pycache__'}
ITEM = re.compile(r'^\s*(\d+)\.\s+(.*)$')
DONE = re.compile(r'\*\*done\.?\*\*', re.I)


def find_plans(root):
    found = []
    for path in sorted(root.rglob('*.md')):
        if SKIP & set(path.relative_to(root).parts):
            continue
        try:
            text = path.read_text(encoding='utf-8')
        except (OSError, UnicodeDecodeError):
            continue
        if re.search(r'^##\s+Slices\s*$', text, re.M):
            found.append(path)
    return found


def section(lines, title):
    """Line numbers of a '## title' section's body."""
    start = next((i for i, l in enumerate(lines) if re.match(rf'^##\s+{title}\s*$', l)), None)
    if start is None:
        return []
    end = next((i for i in range(start + 1, len(lines)) if lines[i].startswith('## ')), len(lines))
    return list(range(start + 1, end))


def slices(lines):
    """[(number, line index of the item, full text including continuation lines)]."""
    items = []
    for i in section(lines, 'Slices'):
        match = ITEM.match(lines[i])
        if match:
            items.append([int(match[1]), i, lines[i].strip()])
        elif items and lines[i].strip():
            items[-1][2] += ' ' + lines[i].strip()
    return items


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('action', nargs='?', choices=['done'])
    parser.add_argument('number', nargs='?', type=int)
    parser.add_argument('--plan')
    parser.add_argument('--evidence')
    args = parser.parse_args()
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    if args.plan:
        plan = Path(args.plan)
    else:
        plans = find_plans(Path.cwd())
        if len(plans) != 1:
            print('No plan with a "## Slices" section found.' if not plans else
                  'Several plans; pass --plan:\n' + '\n'.join(f'  {p}' for p in plans))
            return 2
        plan = plans[0]
    lines = plan.read_text(encoding='utf-8').splitlines()
    items = slices(lines)
    if not items:
        print(f'{plan}: the Slices section has no numbered items.')
        return 2
    pending = [s for s in items if not DONE.search(s[2])]
    if args.action == 'done':
        if not args.evidence or args.number is None:
            print('Give the slice number and --evidence.')
            return 2
        if not pending or pending[0][0] != args.number:
            print(f'Slice {args.number} is not the next unfinished slice; nothing written.')
            return 2
        index = pending[0][1]
        lines[index] = lines[index].rstrip() + f' **Done.** Evidence: {args.evidence.strip()}'
        plan.write_text('\n'.join(lines) + '\n', encoding='utf-8')
        print(f'{plan}: slice {args.number} marked done.')
        pending = pending[1:]
    print(f'Plan: {plan}')
    decisions = [lines[i] for i in section(lines, 'Decisions') if lines[i].strip()]
    if decisions:
        print('Decisions (corrections included):\n' + '\n'.join(f'  {l}' for l in decisions))
    done = [str(s[0]) for s in items if s not in pending]
    print(f"Done: {', '.join(done) or 'none'}")
    if not pending:
        print('Next: none. Every slice is done.')
        return 0
    print(f'Next: {pending[0][2]}')
    for later in pending[1:]:
        print(f'Later, not now: {later[2]}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
