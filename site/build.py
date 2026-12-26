"""Build the public page from the skills themselves plus site/content.json.

    python site/build.py [output folder, default _site]

What a skill does step by step, and whether it runs on its own, is read from its
SKILL.md, so the page cannot drift from the pack. content.json adds the example
request and an excerpt from a recorded run, and says which file the excerpt is in.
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
WORDS = 'zero one two three four five six seven eight nine ten eleven twelve'.split()


def read_skill(name, root=ROOT):
    text = (root / 'skills' / name / 'SKILL.md').read_text(encoding='utf-8')
    _, head, body = text.split('---', 2)
    meta = yaml.safe_load(head)
    leads = re.findall(r'^\d+\.\s+\*\*(.+?)\*\*', body, re.M)
    # A lead ending in a comma opens a conditional or a longer sentence, not a step name.
    steps = [re.sub(r'\[(.+?)\]\(.+?\)', r'\1', s).rstrip('.:') for s in leads if not s.endswith(',')]
    return {
        'by_name': bool(meta.get('disable-model-invocation')),
        'internal': bool((meta.get('metadata') or {}).get('internal')),
        'steps': steps,
    }


def public_skills(root=ROOT):
    names = sorted(p.parent.name for p in (root / 'skills').glob('*/SKILL.md'))
    return [n for n in names if not read_skill(n, root)['internal']]


def load_content():
    return json.loads((SITE / 'content.json').read_text(encoding='utf-8'))


def inline(text):
    text = escape(text, quote=False)
    text = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', text)
    return re.sub(r'`(.+?)`', r'<code>\1</code>', text)


def ask_html(text):
    return re.sub(r'\[\[(.+?)\]\]', r'<mark>\1</mark>', escape(text, quote=False))


def evidence(entry, repo):
    if 'template' in entry:
        template = (ROOT / entry['template']).read_text(encoding='utf-8')
        fields = ''.join(f'<li>{escape(h)}</li>' for h in re.findall(r'^## (.+)$', template, re.M))
        return f'<div class="proof"><p class="proof-title">What the note covers</p><ul class="fields">{fields}</ul></div>'
    diagram = (SITE / 'order-states.svg').read_text(encoding='utf-8') if entry.get('diagram') else ''
    quotes = ''.join(f'<p>{inline(q)}</p>' for q in entry['quote'])
    note = f'<p class="note">{escape(entry["note"], quote=False)}</p>' if entry.get('note') else ''
    url = f'https://github.com/{repo}/blob/main/{entry["source"]}'
    return (f'<figure class="proof"><figcaption class="proof-title">From a recorded run</figcaption>{diagram}'
            f'<blockquote>{quotes}</blockquote>{note}<p class="note"><a href="{url}">Read the recording</a></p></figure>')


def row(entry, skill, repo, is_open):
    name = entry['name']
    steps = ''.join(f'<li>{inline(s)}</li>' for s in skill['steps'])
    steps = f'<h4>Steps it follows</h4><ol class="steps">{steps}</ol>' if steps else ''
    kind = 'command' if skill['by_name'] else 'asked'
    return f'''<details class="skill {kind}" id="{name}"{' open' if is_open else ''}>
<summary><span class="ask">{ask_html(entry['ask'])}</span><span class="name">{name}</span></summary>
<div class="panel"><div class="about"><p class="gets">{escape(entry['gets'], quote=False)}</p>{steps}
<p class="links"><button type="button" class="only" data-skill="{name}">Install only this</button> <a href="https://github.com/{repo}/blob/main/skills/{name}/SKILL.md">Read the skill</a></p></div>
{evidence(entry, repo)}</div></details>'''


def render():
    content = load_content()
    repo = content['repo']
    skills = {e['name']: read_skill(e['name']) for e in content['skills']}
    auto = [e for e in content['skills'] if not skills[e['name']]['by_name']]
    named = [e for e in content['skills'] if skills[e['name']]['by_name']]
    values = {
        'REPO': repo,
        'TOTAL': WORDS[len(skills)].capitalize(),
        'ALL': WORDS[len(skills)],
        'AUTO': WORDS[len(auto)].capitalize(),
        'NAMED': WORDS[len(named)],
        'AUTO_ROWS': '\n'.join(row(e, skills[e['name']], repo, i == 0) for i, e in enumerate(auto)),
        'NAMED_ROWS': '\n'.join(row(e, skills[e['name']], repo, False) for e in named),
        'CHOICES': '\n'.join(f'<label><input type="checkbox" name="skill" value="{e["name"]}"> {e["name"]}</label>'
                             for e in auto + named),
        'VIDEO_SRC': content['video']['src'],
        'VIDEO_PAGE': content['video']['page'],
    }
    page = (SITE / 'template.html').read_text(encoding='utf-8')
    page = re.sub(r'\{\{(\w+)\}\}', lambda m: values[m[1]], page)
    return page, content


def build(out):
    page, content = render()
    out.mkdir(parents=True, exist_ok=True)
    (out / 'index.html').write_text(page, encoding='utf-8', newline='\n')
    for name in ('styles.css', 'app.js', 'favicon.svg'):
        shutil.copyfile(SITE / name, out / name)
    shutil.copyfile(ROOT / content['video']['poster'], out / 'video-poster.png')


if __name__ == '__main__':
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / '_site'
    build(target)
    print(f'Built {target}')
