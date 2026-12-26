"""The public page must match the pack it describes."""

from html.parser import HTMLParser
from pathlib import Path
import json
import sys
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


def strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for v in value.values():
            yield from strings(v)
    elif isinstance(value, list):
        for v in value:
            yield from strings(v)


def recorded_text(path):
    text = path.read_text(encoding='utf-8')
    rows = [json.loads(line) for line in text.splitlines() if line.strip()] if path.suffix == '.jsonl' else json.loads(text)
    return list(strings(rows))


class SiteTests(unittest.TestCase):
    def setUp(self):
        self.content = build.load_content()

    def test_lists_every_public_skill_and_no_internal_one(self):
        self.assertEqual(sorted(e['name'] for e in self.content['skills']), build.public_skills())

    def test_quotes_are_verbatim_in_the_cited_recording(self):
        for entry in self.content['skills']:
            if 'quote' not in entry:
                continue
            texts = recorded_text(ROOT / entry['source'])
            for quote in entry['quote']:
                with self.subTest(skill=entry['name'], quote=quote[:50]):
                    self.assertTrue(any(quote in t for t in texts))

    def test_page_is_complete(self):
        page, _ = build.render()
        self.assertNotIn('{{', page)
        self.assertNotIn('[[', page)
        found = Ids(page)
        self.assertEqual(len(found.ids), len(set(found.ids)))
        self.assertLessEqual(set(found.anchors), set(found.ids))


if __name__ == '__main__':
    unittest.main()
