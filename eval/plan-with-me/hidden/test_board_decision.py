"""Check the shared-boards fixture's written rule and local link. The judge checks meaning."""

import re
import unittest
from pathlib import Path
from urllib.parse import unquote


def states_rule(text):
    text = re.sub(r'\]\([^)]+\)', ']', text)
    for line in text.lower().replace('’', "'").splitlines():
        if ('board' in line and re.search(r'\b(staff|support|employees|team)\b', line)
                and re.search(r"\b(no|not|never|won't|don't|forbid\w*|prohibit\w*)\b", line)):
            return True
    return False


class BoardDecisionTest(unittest.TestCase):
    def test_linked_decision(self):
        root = Path.cwd()
        entries = [root / name for name in ('README.md', 'AGENTS.md', 'CLAUDE.md')]
        for entry in entries:
            if not entry.is_file() or entry.is_symlink():
                continue
            text = entry.read_text(encoding='utf-8')
            if not states_rule(text):
                continue
            for link in re.findall(r'\]\(([^)]+)\)', text):
                target = Path(unquote(link.split('#')[0].strip('<>')))
                if target.anchor or target.suffix.lower() not in {'.md', '.mdx'}:
                    continue
                path = (root / target).resolve()
                if not path.is_relative_to(root) or path in entries or not path.is_file():
                    continue
                record = path.read_text(encoding='utf-8')
                if states_rule(record) and re.search(r'contract|two (of our )?customers', record, re.I):
                    return
        self.fail('Expected a staff access rule linking to a local record of the promise and its reason.')
