"""The public page must follow the skills without hand edits."""

from html import unescape
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'site'))
import build  # noqa: E402


class Ids(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.ids, self.anchors = [], []
        self.feed(page)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        if tag == 'a' and attrs.get('href', '').startswith('#'):
            self.anchors.append(attrs['href'][1:])


class SiteTests(unittest.TestCase):
    def test_page_is_complete(self):
        for page in (build.render(), build.render_ui()):
            self.assertNotIn('{{', page)
            self.assertNotIn('[[', page)
            found = Ids(page)
            self.assertEqual(len(found.ids), len(set(found.ids)))
            self.assertLessEqual(set(found.anchors), set(found.ids))
            self.assertEqual(page.count('aria-current="page"'), 1)
        self.assertLessEqual({s['name'] for s in build.public_skills()}, set(Ids(build.render()).ids))

    def test_icons_and_styles_are_published(self):
        with tempfile.TemporaryDirectory() as folder:
            build.build(Path(folder))
            for page in (Path(folder) / 'index.html', Path(folder) / 'ui' / 'index.html'):
                files = re.findall(r'(?:href|src)="([^":#]+\.\w+)"', page.read_text(encoding='utf-8'))
                self.assertTrue(any('apple-touch-icon' in f for f in files))
                for name in files:
                    self.assertTrue((page.parent / name).is_file(), name)

    def test_ui_page_follows_the_guide(self):
        guide = (ROOT / 'docs/journey/ui.md').read_text(encoding='utf-8')
        whole, steps = build.ui_guide()
        self.assertEqual(len(steps), len(re.findall(r'^### \d+\. ', guide, re.M)))
        page = unescape(re.sub(r'</?mark>', '', build.render_ui()))
        for text in [whole, *(s['prompt'] for s in steps)]:
            self.assertIn(text, guide)
            self.assertIn(text, page)
        self.assertIn(whole, (ROOT / 'README.md').read_text(encoding='utf-8'))

    def test_ui_evals_use_the_prompts_people_copy(self):
        _, steps = build.ui_guide()
        for skill, case_id in [('plan-with-me', 'packing-prototype'), ('review-change', 'packing-screen-review')]:
            suite = json.loads((ROOT / 'eval' / skill / 'cases.json').read_text(encoding='utf-8'))
            case = next(c for c in suite['cases'] if c['id'] == case_id)
            self.assertIn(case['prompt'], [s['prompt'] for s in steps])

    def test_changed_new_removed_and_internal_skills_need_no_page_edit(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)

            def write(name, head, body):
                path = root / 'skills' / name / 'SKILL.md'
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(f'---\nname: {name}\n{head}\n---\n\n{body}\n', encoding='utf-8')

            write('diagnose', 'description: Finds bugs.', 'This skill does one thing: it proves the new wording. More.')
            write('brand-new', 'description: Sorts <things> - by size. Invoke by name.\ndisable-model-invocation: true', '# New')
            write('private-one', 'description: Hidden.\nmetadata:\n  internal: true', '# Hidden')
            page = build.render(root)
        self.assertIn('<p>Proves the new wording.</p>', page)
        self.assertIn('>/brand-new</a></mark>', page)
        self.assertIn('<p>Sorts &lt;things&gt;.</p>', page)
        self.assertIn('Two free skills', page)
        self.assertNotIn('private-one', page)
        self.assertNotIn('review-change', page)


if __name__ == '__main__':
    unittest.main()
