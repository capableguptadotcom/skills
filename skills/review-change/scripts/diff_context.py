"""Print the scope of a change: base, changed files and tests that mention them.

Usage (from the repository root):
    python <skill>/scripts/diff_context.py [BASE]
    python <skill>/scripts/diff_context.py --branch BASE

--branch compares the merge-base with BASE to HEAD, ignoring local edits.
Otherwise include local edits against BASE (HEAD for local edits alone).
Without BASE use the merge-base with the default branch, falling back to HEAD.
Read-only: runs only local git commands.
"""

import argparse
import re
import subprocess
import sys
from pathlib import PurePosixPath

TEST_PATHSPECS = [':(glob)**/test_*', ':(glob)**/*_test.*', ':(glob)**/*.test.*',
                  ':(glob)**/*.spec.*', ':(glob)**/tests/**', ':(glob)**/__tests__/**']
MAX_STEMS = 30


def git(*args, check=True):
    result = subprocess.run(['git', *args], capture_output=True, text=True,
                            encoding='utf-8', errors='replace')
    if check and result.returncode != 0:
        raise RuntimeError(result.stderr.strip() or f'git {" ".join(args)} failed')
    return result.stdout.strip() if result.returncode == 0 else ''


def git_paths(*args, check=True):
    """File names from a git command given -z. Without it, Git quotes any name with a non-English letter."""
    return [p for p in git(*args, check=check).split('\0') if p]


def default_branch():
    ref = git('symbolic-ref', '--quiet', 'refs/remotes/origin/HEAD', check=False)
    if ref:
        return ref.removeprefix('refs/remotes/')
    for name in ('origin/main', 'origin/master', 'main', 'master'):
        if git('rev-parse', '--verify', '--quiet', name, check=False):
            return name
    return None


def choose_base(requested):
    if requested:
        return requested, git('rev-parse', '--short', requested)
    branch = default_branch()
    head = git('rev-parse', 'HEAD')
    if branch:
        base = git('merge-base', 'HEAD', branch, check=False)
        if base and base != head:
            return f'merge-base with {branch}', base[:9]
    return 'HEAD (uncommitted changes only)', head[:9]


def is_test(path):
    name = PurePosixPath(path).name
    parts = PurePosixPath(path).parts
    return (name.startswith('test_') or re.search(r'(_test|\.test|\.spec)\.', name) is not None
            or 'tests' in parts or '__tests__' in parts)


def main(argv):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')  # a file name may hold any character
    if git('rev-parse', '--is-inside-work-tree', check=False) != 'true':
        print('Not inside a Git work tree.')
        return 2
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('base', nargs='?')
    mode.add_argument('--branch', metavar='BASE')
    args = parser.parse_args(argv[1:])
    requested = args.branch or args.base
    if requested and (requested.startswith('-') or
                      not git('rev-parse', '--verify', '--quiet', f'{requested}^{{commit}}', check=False)):
        print(f'Unknown base: {requested}. Pass a branch, tag or commit that exists here (fetch it first if it '
              'is remote), or nothing for the merge-base with the default branch.')
        return 2
    if args.branch:
        label = f'merge-base with {requested}'
        base = git('merge-base', 'HEAD', requested, check=False)
        if not base:
            print(f'No common history with {requested} available locally.')
            return 2
    else:
        label, base = choose_base(requested)
    target = ['HEAD'] if args.branch else []
    print(f'Base: {label} ({base})')
    print(f'Head: {git("rev-parse", "--abbrev-ref", "HEAD")} ({git("rev-parse", "--short", "HEAD")})')

    changed = []
    for line in git_paths('diff', '--numstat', '--no-renames', '-z', base, *target):
        added, removed, path = line.split('\t', 2)
        changed.append((path, added, removed))
    untracked = [] if args.branch else git_paths('ls-files', '--others', '--exclude-standard', '-z')

    print(f'\nChanged files ({len(changed)} tracked, {len(untracked)} untracked):')
    for path, added, removed in changed:
        print(f'  +{added:>5} -{removed:>5}  {path}')
    for path in untracked:
        print(f'  untracked     {path}')

    changed_paths = [p for p, _, _ in changed] + untracked
    print('\nChanged tests:')
    tests = [p for p in changed_paths if is_test(p)]
    print('\n'.join(f'  {p}' for p in tests) or '  none')

    stems = []
    for path in changed_paths:
        stem = PurePosixPath(path).stem.split('.')[0]
        if not is_test(path) and len(stem) > 2 and stem not in stems:
            stems.append(stem)
    print('\nExisting tests that mention changed modules:')
    found = False
    for stem in stems[:MAX_STEMS]:
        hits = git_paths('grep', '-l', '-z', '-w', '-F', '-e', stem, *target, '--', *TEST_PATHSPECS, check=False)
        if args.branch:
            hits = [h.removeprefix('HEAD:') for h in hits]
        hits = [h for h in hits if h not in tests]
        if hits:
            found = True
            print(f'  {stem}: ' + ', '.join(hits[:8]) + (' ...' if len(hits) > 8 else ''))
    if not found:
        print('  none found')
    if len(stems) > MAX_STEMS:
        print(f'  (searched the first {MAX_STEMS} of {len(stems)} modules)')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
