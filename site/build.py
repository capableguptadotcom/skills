"""Build the public page from the skills themselves.

    python site/build.py [output folder, default _site]

The list of skills, what each one does and whether it runs on its own all come from
the SKILL.md files, so a changed, new or removed skill needs no edit here.
examples.json only adds a sample request; a skill without one shows its name.
The UI page comes from docs/journey/ui.md in the same way: each numbered step gives
its title, its first paragraph and its first prompt. Its skills table and install
commands give the skills part of that page.
"""

from html import escape
from pathlib import Path
import json
import re
import shutil
import sys

import yaml

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'site'
REPO = 'capableguptadotcom/skills'
GUIDE = Path('docs/journey/ui.md')
# The parts of a prompt that the reader fills in, such as [a feeling].
BLANK = re.compile(r'\[[^\]]+\]')
WORDS = 'no one two three four five six seven eight nine ten eleven twelve'.split()


def read_skill(folder):
    _, head, body = (folder / 'SKILL.md').read_text(encoding='utf-8').split('---', 2)
    meta = yaml.safe_load(head)
    purpose = re.search(r'^This skill does one thing: it (.+?)\.(?:\s|$)', body, re.M)
    does = purpose[1] if purpose else re.split(r' - |\.(?:\s|$)', meta['description'])[0]
    return {
        'name': folder.name,
        'does': does[0].upper() + does[1:] + '.',
        'by_name': bool(meta.get('disable-model-invocation')),
        'internal': bool((meta.get('metadata') or {}).get('internal')),
    }


def public_skills(root=ROOT):
    skills = [read_skill(p.parent) for p in sorted((root / 'skills').glob('*/SKILL.md'))]
    return [s for s in skills if not s['internal']]


def count(n):
    return WORDS[n] if n < len(WORDS) else str(n)


def row(skill, example):
    name = skill['name']
    link = f'<a href="https://github.com/{REPO}/blob/main/skills/{name}/SKILL.md">'
    ask = escape(example or f'[[/{name}]]', quote=False)
    # A command already shows the skill's name, so it carries the link itself.
    title = '' if skill['by_name'] else f'<h3>{link}{name}</a></h3>'
    mark = rf'<mark>{link}\1</a></mark>' if skill['by_name'] else r'<mark>\1</mark>'
    ask = re.sub(r'\[\[(.+?)\]\]', mark, ask)
    return (f'<li id="{name}"><p class="ask">{ask}</p>'
            f'<div>{title}<p>{escape(skill["does"], quote=False)}</p></div></li>')


def plain(text):
    """Markdown prose as HTML text: links keep their words, emphasis goes."""
    text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', text)
    return escape(re.sub(r'\*\*|`', '', text), quote=False)


def ui_guide(root=ROOT):
    """The whole-journey prompt and the numbered steps of the UI guide."""
    text = (root / GUIDE).read_text(encoding='utf-8')
    prompt = re.compile(r'^```text\n(.*?)\n```$', re.S | re.M)
    intro, *parts = re.split(r'^### \d+\. ', text.split('\n## What you end up with')[0], flags=re.M)
    steps = []
    for part in parts:
        title, body = part.split('\n', 1)
        steps.append({'title': title.strip(), 'why': body.strip().split('\n\n')[0], 'prompt': prompt.search(body)[1]})
    return prompt.search(intro)[1], steps


def ui_skills(root=ROOT):
    """The skills table and the install commands of the UI guide."""
    text = (root / GUIDE).read_text(encoding='utf-8')
    table = re.search(r'^\| Say \| Skill \|.*\n\|[ -|]+\n((?:\|.*\n)+)', text, re.M)
    rows = [[cell.strip() for cell in line.strip('|').split('|')] for line in table[1].splitlines()] if table else []
    return rows, re.findall(r'^```sh\n(npx skills add .*?)\n```$', text, re.M)


def ui_skill_row(cells):
    say, skill, does = cells
    name, link = re.fullmatch(r'\[(.+?)\]\((.+?)\)', skill).groups()
    slug = link.split('/')[-2]
    ask = re.sub(r'\*\*(.+?)\*\*', r'<mark>\1</mark>', escape(say, quote=False))
    return (f'<li id="{slug}"><p class="ask">{ask}</p>'
            f'<div><h3><a href="{escape(link)}">{name}</a></h3><p>{escape(does, quote=False)}</p></div></li>')


def command_box(number, command):
    return (f'<pre tabindex="0"><code id="install-{number}">{escape(command, quote=False)}</code></pre>'
            f'<p class="copy"><button type="button" class="button light" data-copy="install-{number}" '
            f'aria-label="Copy install command {number}">Copy command</button> <span role="status"></span></p>')


def mark_blanks(prompt):
    return BLANK.sub(r'<mark>\g<0></mark>', escape(prompt, quote=False))


def step_row(number, step):
    ask = mark_blanks(step['prompt'])
    return (f'<li id="step-{number}"><div><h3>{number}. {plain(step["title"])}</h3>'
            f'<p>{plain(step["why"])}</p></div><p class="ask" id="prompt-{number}">{ask}</p>'
            f'<p class="copy"><button type="button" class="button small" data-copy="prompt-{number}" '
            f'aria-label="Copy prompt {number}">Copy</button> <span role="status"></span></p></li>')


def fill(name, values):
    text = (SITE / name).read_text(encoding='utf-8')
    return re.sub(r'\{\{(\w+)\}\}', lambda m: values[m[1]], text)


def render(root=ROOT):
    examples = json.loads((SITE / 'examples.json').read_text(encoding='utf-8'))
    order = list(examples)
    skills = sorted(public_skills(root), key=lambda s: order.index(s['name']) if s['name'] in order else len(order))
    auto = [s for s in skills if not s['by_name']]
    named = [s for s in skills if s['by_name']]
    total = count(len(skills))
    main = fill('development.html', {
        'REPO': REPO,
        'COUNT': total,
        'COUNT_TITLE': total.capitalize(),
        'AUTO_ROWS': '\n'.join(row(s, examples.get(s['name'])) for s in auto),
        'NAMED_ROWS': '\n'.join(row(s, examples.get(s['name'])) for s in named),
        'CHOICES': '\n'.join(f'<label><input type="checkbox" name="skill" value="{s["name"]}"> {s["name"]}</label>'
                             for s in auto + named),
    })
    return fill('template.html', {
        'REPO': REPO, 'MAIN': main, 'BASE': '', 'PATH': '', 'DEV_CURRENT': ' aria-current="page"', 'UI_CURRENT': '',
        'TITLE': 'Development skills for Claude Code and Codex',
        'TAGLINE': 'From the first idea to a reviewed change',
        'DESCRIPTION': f'{total.capitalize()} free skills for Claude Code and Codex. '
                       'See what each one does, then copy one install command.',
    })


def render_ui(root=ROOT):
    whole, steps = ui_guide(root)
    skills, commands = ui_skills(root)
    total = count(len(steps)).capitalize()
    main = fill('ui.html', {
        'REPO': REPO, 'STEP_COUNT_TITLE': total, 'WHOLE': mark_blanks(whole),
        'SKILL_ROWS': '\n'.join(ui_skill_row(s) for s in skills),
        'COMMANDS': '\n'.join(command_box(n, c) for n, c in enumerate(commands, 1)),
        'STEP_ROWS': '\n'.join(step_row(n, s) for n, s in enumerate(steps, 1)),
    })
    return fill('template.html', {
        'REPO': REPO, 'MAIN': main, 'BASE': '../', 'PATH': 'ui/', 'DEV_CURRENT': '', 'UI_CURRENT': ' aria-current="page"',
        'TITLE': 'Design a UI with Claude Code or Codex',
        'TAGLINE': 'Know how it should feel, but not how it should look?',
        'DESCRIPTION': f'Free skills and {total.lower()} prompts for designing a UI with Claude Code or Codex.',
    })


def build(out):
    (out / 'ui').mkdir(parents=True, exist_ok=True)
    (out / 'index.html').write_text(render(), encoding='utf-8', newline='\n')
    (out / 'ui' / 'index.html').write_text(render_ui(), encoding='utf-8', newline='\n')
    for name in ('styles.css', 'app.js', 'favicon.svg', 'apple-touch-icon.png'):
        shutil.copyfile(SITE / name, out / name)
    shutil.copyfile(ROOT / 'training' / 'thumbnail.png', out / 'video-poster.png')


if __name__ == '__main__':
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / '_site'
    build(target)
    print(f'Built {target}')
