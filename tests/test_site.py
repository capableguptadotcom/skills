"""The public page must follow the skills without hand edits."""

from html import unescape
from html.parser import HTMLParser
from pathlib import Path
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

    def test_ui_page_lists_the_skills_its_commands_install(self):
        skills, commands = build.ui_skills()
        names = {cells[1].split('/')[-2] for cells in skills}
        page = unescape(build.render_ui())
        self.assertLessEqual(names, set(Ids(page).ids))
        installed = set()
        for command in commands:
            self.assertIn(command, page)
            # owner/repo installs skills/; owner/repo/folder installs folder/skills/.
            folder = command.split()[3].removeprefix(build.REPO).strip('/')
            collection = f'{folder}/skills' if folder else 'skills'
            picked = re.search(r'--skill (.+?) --', command)
            found = set(picked[1].split()) if picked else {p.parent.name for p in (ROOT / collection).glob('*/SKILL.md')}
            self.assertTrue(found)
            installed |= found
            for name in found:
                self.assertTrue((ROOT / collection / name / 'SKILL.md').is_file())
                self.assertIn(f'https://github.com/{build.REPO}/blob/main/{collection}/{name}/SKILL.md', page)
        self.assertEqual(names, installed)
        self.assertIn(commands[1], (ROOT / 'README.md').read_text(encoding='utf-8'))

    def test_copy_buttons_follow_a_different_ui_guide(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            guide = root / build.GUIDE
            guide.parent.mkdir(parents=True)
            guide.write_text('# Calendar\n\n```text\nExplore a calendar.\n```\n\n'
                             '### 1. Reschedule\n\nKeep the original time visible.\n\n'
                             '```text\nMove a meeting in a prototype.\n```\n', encoding='utf-8')
            page = build.render_ui(root)
        targets = re.findall(r'data-copy="([^"]+)"', page)
        self.assertEqual(len(targets), 2)
        found = Ids(page)
        self.assertLessEqual(set(targets + found.anchors), set(found.ids))
        self.assertIn('Move a meeting in a prototype.', page)

    def test_ui_prompts_fit_any_interface(self):
        """Prompts carry blanks. Example products live only in the table that explains the blanks."""
        guide = (ROOT / 'docs/journey/ui.md').read_text(encoding='utf-8')
        prompts = re.findall(r'^```text\n(.*?)\n```$', guide, re.S | re.M)
        table = re.search(r'^\| Blank \|.*\n\|[ -|]+\n((?:\|.*\n)+)', guide, re.M)
        self.assertIsNotNone(table, 'ui.md needs a table that starts with "| Blank |"')
        rows = [[cell.strip() for cell in line.strip('|').split('|')] for line in table[1].splitlines()]
        blanks = {row[0].strip('`') for row in rows}
        examples = {cell.lower() for row in rows for cell in row[1:]}
        self.assertEqual({b for p in prompts for b in re.findall(r'\[[^\]]+\]', p)}, blanks)
        self.assertLessEqual({'[what you\'re making]', '[who it\'s for]', '[a feeling]'},
                             set(re.findall(r'\[[^\]]+\]', prompts[0])))
        for prompt in prompts:
            for example in examples:
                self.assertNotIn(example, prompt.lower())
            # The example these prompts were first written around.
            self.assertNotRegex(prompt, r'(?i)\b(orders?|packed|packing)\b')
        page = unescape(build.render_ui())
        whole, steps = build.ui_guide()
        for blank in re.findall(r'\[[^\]]+\]', ' '.join([whole, *(s['prompt'] for s in steps)])):
            self.assertIn(f'<mark>{blank}</mark>', page)
            self.assertNotRegex(page, rf'(?<!<mark>){re.escape(blank)}')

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
