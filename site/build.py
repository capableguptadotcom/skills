"""Build the public page from the skills themselves.

    python site/build.py [output folder, default _site]

The list of skills, what each one does and whether it runs on its own all come from
the SKILL.md files, so a changed, new or removed skill needs no edit here.
examples.json only adds a sample request; a skill without one shows its name.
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


def render(root=ROOT):
    examples = json.loads((SITE / 'examples.json').read_text(encoding='utf-8'))
    order = list(examples)
    skills = sorted(public_skills(root), key=lambda s: order.index(s['name']) if s['name'] in order else len(order))
    auto = [s for s in skills if not s['by_name']]
    named = [s for s in skills if s['by_name']]
    values = {
        'REPO': REPO,
        'COUNT': count(len(skills)),
        'COUNT_TITLE': count(len(skills)).capitalize(),
        'AUTO_ROWS': '\n'.join(row(s, examples.get(s['name'])) for s in auto),
        'NAMED_ROWS': '\n'.join(row(s, examples.get(s['name'])) for s in named),
        'CHOICES': '\n'.join(f'<label><input type="checkbox" name="skill" value="{s["name"]}"> {s["name"]}</label>'
                             for s in auto + named),
    }
    page = (SITE / 'template.html').read_text(encoding='utf-8')
    return re.sub(r'\{\{(\w+)\}\}', lambda m: values[m[1]], page)


def build(out):
    page = render()
    out.mkdir(parents=True, exist_ok=True)
    (out / 'index.html').write_text(page, encoding='utf-8', newline='\n')
    for name in ('styles.css', 'app.js', 'favicon.svg'):
        shutil.copyfile(SITE / name, out / name)
    shutil.copyfile(ROOT / 'training' / 'thumbnail.png', out / 'video-poster.png')


if __name__ == '__main__':
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / '_site'
    build(target)
    print(f'Built {target}')
