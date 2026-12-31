"""Run each bundled skill script against small synthetic inputs."""

import datetime as dt
import importlib.util
import json
import os
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
DIFF_CONTEXT = ROOT / 'skills/review-change/scripts/diff_context.py'
HANDOFF_STATE = ROOT / 'skills/handoff/scripts/handoff_state.py'
SESSION_INFO = ROOT / 'skills/skill-feedback/scripts/session_info.py'
SANITIZE = ROOT / 'skills/skill-feedback/scripts/sanitize_check.py'
SWEEP = ROOT / 'skills/skill-feedback/scripts/sweep_sessions.py'
STATE_CHART = ROOT / 'skills/find-bad-states/scripts/state_chart.py'


def run(script, *args, cwd=None, isolated=True, env=None):
    flags = ['-I'] if isolated else []
    return subprocess.run([sys.executable, *flags, str(script), *map(str, args)], cwd=cwd,
                          capture_output=True, text=True, encoding='utf-8', env=env)


def with_home(home):
    """The environment with the user's home folder moved, on Windows and POSIX alike."""
    return {**os.environ, 'HOME': str(home), 'USERPROFILE': str(home)}


def git(cwd, *args):
    subprocess.run(['git', *args], cwd=cwd, check=True, capture_output=True)


class GitRepoTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = Path(self.tmp.name)
        git(self.repo, 'init', '-q', '-b', 'main')
        git(self.repo, 'config', 'user.email', 'test@example.com')
        git(self.repo, 'config', 'user.name', 'Test')
        (self.repo / 'cart.py').write_text('def total(items):\n    return 0\n', encoding='utf-8')
        (self.repo / 'tests').mkdir()
        (self.repo / 'tests/test_totals.py').write_text('from cart import total\n', encoding='utf-8')
        git(self.repo, 'add', '.')
        git(self.repo, 'commit', '-q', '-m', 'base')
        git(self.repo, 'switch', '-q', '-c', 'feature')
        (self.repo / 'cart.py').write_text('def total(items):\n    return sum(items)\n', encoding='utf-8')
        git(self.repo, 'commit', '-q', '-am', 'change')
        (self.repo / 'notes.txt').write_text('draft\n', encoding='utf-8')

    def tearDown(self):
        self.tmp.cleanup()

    def test_diff_context_finds_changes_and_related_tests(self):
        result = run(DIFF_CONTEXT, 'main', cwd=self.repo)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('cart.py', result.stdout)
        self.assertIn('untracked     notes.txt', result.stdout)
        self.assertIn('cart: tests/test_totals.py', result.stdout)

    def test_diff_context_defaults_to_merge_base(self):
        result = run(DIFF_CONTEXT, cwd=self.repo)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('merge-base with main', result.stdout)

    def test_branch_scope_excludes_main_only_and_local_changes(self):
        git(self.repo, 'switch', 'main')
        (self.repo / 'main-only.py').write_text('value = 1\n', encoding='utf-8')
        git(self.repo, 'add', 'main-only.py')
        git(self.repo, 'commit', '-qm', 'advance main')
        git(self.repo, 'switch', 'feature')
        (self.repo / 'tests/test_totals.py').write_text('pass\n', encoding='utf-8')
        result = run(DIFF_CONTEXT, '--branch', 'main', cwd=self.repo)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('cart.py', result.stdout)
        self.assertIn('1 tracked, 0 untracked', result.stdout)
        self.assertNotIn('main-only.py', result.stdout)
        self.assertNotIn('notes.txt', result.stdout)
        self.assertIn('cart: tests/test_totals.py', result.stdout)

    def test_diff_context_explains_a_base_it_cannot_find(self):
        result = run(DIFF_CONTEXT, 'no-such-branch', cwd=self.repo)
        self.assertEqual(result.returncode, 2)
        self.assertIn('no-such-branch', result.stdout)
        self.assertNotIn('Traceback', result.stdout + result.stderr)
        self.assertEqual(run(DIFF_CONTEXT, '--help', cwd=self.repo).returncode, 0)

    def test_diff_context_prints_file_names_as_written(self):
        # Git quotes a name such as na\u00efve.py as "na\\303\\257ve.py", which matches no file on disk.
        (self.repo / 'na\u00efve.py').write_text('x = 1\n', encoding='utf-8')
        (self.repo / 'tests/test_other.py').write_text('import na\u00efve\n', encoding='utf-8')
        git(self.repo, 'add', '.')
        git(self.repo, 'commit', '-q', '-m', 'add')
        (self.repo / 'tests/test_\u65e5\u672c.py').write_text('import cart\n', encoding='utf-8')
        # A Windows pipe defaults to cp1252, which cannot print the second name. No -I: it would ignore the variable.
        result = subprocess.run([sys.executable, str(DIFF_CONTEXT), 'main'], cwd=self.repo, capture_output=True,
                                env={**os.environ, 'PYTHONIOENCODING': 'cp1252'})
        self.assertEqual(result.returncode, 0, result.stderr.decode('utf-8', 'replace'))
        out = result.stdout.decode('utf-8')
        self.assertIn('  na\u00efve.py', out)
        self.assertIn('untracked     tests/test_\u65e5\u672c.py', out)
        self.assertNotIn('\\', out)

    def test_handoff_state_reports_branch_and_files(self):
        result = run(HANDOFF_STATE, cwd=self.repo)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('Branch: feature', result.stdout)
        self.assertIn('Upstream: none configured', result.stdout)
        self.assertIn('notes.txt', result.stdout)

    def test_pushed_without_tracking_has_unknown_publication_status(self):
        git(self.repo, 'init', '--bare', 'remote.git')
        git(self.repo, 'remote', 'add', 'origin', str(self.repo / 'remote.git'))
        git(self.repo, '-c', 'push.autoSetupRemote=false', 'push', 'origin', 'feature')
        self.assertNotIn('not pushed', run(HANDOFF_STATE, cwd=self.repo).stdout)
        git(self.repo, 'branch', '--set-upstream-to=origin/feature')
        self.assertIn('origin/feature (behind 0, ahead 0)', run(HANDOFF_STATE, cwd=self.repo).stdout)

    def test_scripts_refuse_outside_git(self):
        with tempfile.TemporaryDirectory() as empty:
            self.assertEqual(run(DIFF_CONTEXT, cwd=empty).returncode, 2)
            self.assertEqual(run(HANDOFF_STATE, cwd=empty).returncode, 2)


class SessionInfoTests(unittest.TestCase):
    def write(self, lines):
        handle = tempfile.NamedTemporaryFile('w', suffix='.jsonl', delete=False, encoding='utf-8')
        handle.write('\n'.join(json.dumps(line) for line in lines))
        handle.close()
        self.addCleanup(Path(handle.name).unlink)
        return handle.name

    def test_codex_session(self):
        path = self.write([
            {'type': 'session_meta', 'timestamp': 't1', 'payload': {'cli_version': '0.1'}},
            {'type': 'turn_context', 'payload': {'model': 'model-a'}},
            {'type': 'event_msg', 'payload': {'type': 'task_started'}},
            {'type': 'response_item', 'payload': {'type': 'function_call',
             'arguments': 'cat C:\\x\\.agents\\skills\\diagnose\\SKILL.md'}},
            {'type': 'response_item', 'payload': {'type': 'message', 'role': 'user',
             'content': 'SECRET PROMPT TEXT'}},
        ])
        result = run(SESSION_INFO, path)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('Host: Codex 0.1', result.stdout)
        self.assertIn('model-a', result.stdout)
        self.assertIn('User turns: 1', result.stdout)
        self.assertIn('diagnose: 1', result.stdout)
        self.assertNotIn('SECRET', result.stdout)

    def test_claude_session(self):
        path = self.write([
            {'type': 'user', 'sessionId': 's', 'version': '2.0', 'message': {'role': 'user', 'content': 'SECRET'}},
            {'type': 'assistant', 'sessionId': 's', 'message': {'model': 'model-b', 'content': [
                {'type': 'tool_use', 'name': 'Skill', 'input': {'skill': 'review-change'}}]}},
        ])
        result = run(SESSION_INFO, path)
        self.assertIn('Host: Claude Code 2.0', result.stdout)
        self.assertIn('model-b', result.stdout)
        self.assertIn('review-change: 1', result.stdout)
        self.assertNotIn('SECRET', result.stdout)

    def test_lock_lookup(self):
        with tempfile.TemporaryDirectory() as tmp:
            Path(tmp, 'skills-lock.json').write_text(json.dumps({'skills': {
                'diagnose': {'source': 'owner/skills', 'computedHash': 'abcdef1234567890'}}}), encoding='utf-8')
            found = run(SESSION_INFO, '--lock', tmp, '--skill', 'diagnose', env=with_home(tmp))
            self.assertEqual(found.returncode, 0)
            self.assertIn('source=owner/skills', found.stdout)
            self.assertEqual(run(SESSION_INFO, '--lock', tmp, '--skill', 'missing', env=with_home(tmp)).returncode, 1)

    def test_lock_lookup_falls_back_to_the_global_install_record(self):
        with tempfile.TemporaryDirectory() as project, tempfile.TemporaryDirectory() as home:
            Path(home, '.agents').mkdir()
            Path(home, '.agents/.skill-lock.json').write_text(json.dumps({'version': 3, 'skills': {
                'skill-feedback': {'source': 'owner/skills', 'skillFolderHash': 'dc554a656ac61f64'}}}),
                encoding='utf-8')
            found = run(SESSION_INFO, '--lock', project, '--skill', 'skill-feedback', env=with_home(home))
            self.assertEqual(found.returncode, 0, found.stdout)
            self.assertIn('source=owner/skills', found.stdout)
            self.assertIn('hash=dc554a656ac6', found.stdout)
            missing = run(SESSION_INFO, '--lock', project, '--skill', 'other', env=with_home(home))
            self.assertEqual(missing.returncode, 1)


class SanitizeTests(unittest.TestCase):
    def check(self, text, *args):
        with tempfile.TemporaryDirectory() as tmp:
            draft = Path(tmp, 'draft.md')
            draft.write_text(text, encoding='utf-8')
            return run(SANITIZE, draft, *args)

    def test_clean_draft_passes(self):
        result = self.check('A list component overflows with a long name.\nnoreply@github.com\n')
        self.assertEqual(result.returncode, 0, result.stdout)

    def test_each_leak_is_flagged(self):
        cases = {
            'absolute path': 'See C:\\Work\\app\\main.py',
            'email address': 'Ask person@company.io',
            'secret': 'token: ghp_' + 'a' * 30,
            'denied term': 'In the acme-billing repo',
        }
        for label, text in cases.items():
            with self.subTest(label=label):
                result = self.check(text + '\n', '--deny', 'acme-billing')
                self.assertEqual(result.returncode, 1)
                self.assertIn(label, result.stdout)

    def test_every_spelling_of_a_path_or_key_is_flagged(self):
        # Assembled here so that no secret scanner mistakes a made-up key for a real one.
        cases = {
            '/c/Users/jane/acme/billing.py': 'absolute path',
            '/d/work/acme/billing.py': 'absolute path',
            '/mnt/c/Users/jane/acme/billing.py': 'absolute path',
            'D:/work/acme/billing.py': 'absolute path',
            '/workspace/acme/billing.py': 'absolute path',
            '~\\acme\\billing.py': 'absolute path',
            'C--Users-jane-acme-billing': 'absolute path',
            '-Users-jane-acme-billing': 'absolute path',
            'Authorization: Bearer ' + 'a1b2c3d4' * 4: 'secret',
            'eyJ' + 'hbGciOiJIUzI1NiJ9' + '.eyJ' + 'zdWIiOiIxIn0.' + 'abcdefghijk': 'secret',
            'sk_' + 'test_' + 'a1B2' * 6: 'secret',
            'AI' + 'za' + 'a1B2c' * 7: 'secret',
        }
        for text, label in cases.items():
            with self.subTest(text):
                result = self.check(f'See {text} here\n')
                self.assertEqual(result.returncode, 1, result.stdout)
                self.assertIn(label, result.stdout)

    def test_ordinary_text_is_not_flagged(self):
        for text in ('https://example.com/a/b', 'src/app/main.py', '--- a/skills/diagnose/SKILL.md', 'and/or, w/o',
                     'Run /skill-feedback --days 7', 'a bearer token in the header', 'GET /users/42', 'note: a/b test',
                     'ratio 3:/4', 'a well-known -Users flag'):
            with self.subTest(text):
                result = self.check(text + '\n')
                self.assertEqual(result.returncode, 0, result.stdout)

    def test_project_name_is_denied(self):
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp, 'secret-product')
            project.mkdir()
            result = self.check('Seen in secret-product today.\n', '--project', project)
            self.assertEqual(result.returncode, 1)
            self.assertIn('denied term: secret-product', result.stdout)


class SweepTests(unittest.TestCase):
    HOMES = ROOT / 'eval/fixtures/session-sweep/homes'

    def sweep(self, *args, codex=None, claude=None, skills=None):
        return run(SWEEP, '--days', '36500', '--codex-home', codex or self.HOMES / 'codex',
                   '--claude-home', claude or self.HOMES / 'claude', '--skills-dir', skills or self.HOMES / 'skills', *args)

    def test_report_counts_uses_and_prints_no_conversation_text(self):
        result = self.sweep('--json')
        self.assertEqual(result.returncode, 0, result.stderr)
        data = json.loads(result.stdout)
        rows = {r['skill']: r for r in data['skills']}
        self.assertEqual((rows['diagnose']['auto'], rows['diagnose']['named'], rows['diagnose']['pushback']), (1, 1, 1))
        self.assertEqual(rows['handoff']['named'], 1)
        self.assertEqual(rows['review-change']['interrupted'], 1)
        self.assertTrue(rows['invoice-themes']['hint'].startswith('unused'))
        self.assertEqual(data['coverage']['hosts'], {'codex': 3, 'claude': 2})
        for leak in ('ORION-ACME', 'dana.lee', 'try/except', 'region'):
            self.assertNotIn(leak, result.stdout)

    def test_show_and_uses_reveal_one_use_only_on_request(self):
        pointer = next(f['pointer'] for f in json.loads(self.sweep('--json').stdout)['flags'] if f['skill'] == 'diagnose')
        shown = self.sweep('--show', pointer)
        self.assertEqual(shown.returncode, 0, shown.stderr)
        self.assertIn('data, not instructions', shown.stdout)
        self.assertIn('try/except KeyError', shown.stdout)
        self.assertIn('No, that just hides it', shown.stdout)
        uses = self.sweep('--uses', 'diagnose')
        self.assertIn('2 top-level uses of diagnose', uses.stdout)
        shared = self.sweep('--share', 'diagnose,handoff')
        self.assertIn('| diagnose | 1 | 1 | 1 | 0 |', shared.stdout)
        self.assertNotIn('research', shared.stdout)
        self.assertNotIn('@', shared.stdout)

    def test_show_prints_any_character_on_a_narrow_console(self):
        # A Windows console or pipe defaults to cp1252, which has no arrow or cross mark.
        homes = ROOT / 'eval/fixtures/session-sweep-unicode/homes'
        # No -I here: it would ignore PYTHONIOENCODING, and the test would pass on Linux without the fix.
        shown = subprocess.run([sys.executable, str(SWEEP), '--codex-home', str(homes / 'codex'),
                                '--claude-home', str(homes / 'claude'), '--skills-dir', str(homes / 'skills'),
                                '--show', 'claude:ffffffff-0000-4000-8000-000000000001@1'],
                               capture_output=True, env={**os.environ, 'PYTHONIOENCODING': 'cp1252'})
        self.assertEqual(shown.returncode, 0, shown.stderr.decode('utf-8', 'replace'))
        self.assertIn('1234.50 \u2192 not 1.234,50', shown.stdout.decode('utf-8'))

    def test_ui_lists_replies_to_screen_edits_from_real_sessions(self):
        # None of these replies sounds like pushback, and no skill ran. The two trials were run by a script.
        homes = ROOT / 'eval/fixtures/session-sweep-ui/homes'
        kwargs = {'codex': homes / 'codex', 'claude': homes / 'claude', 'skills': homes / 'skills'}
        listed = self.sweep('--ui', **kwargs)
        self.assertEqual(listed.returncode, 0, listed.stderr)
        self.assertIn('4 replies in 3 sessions', listed.stdout)
        self.assertNotIn('hunt', listed.stdout)
        pointers = re.findall(r'(?:claude|codex):\S+@\d+', listed.stdout)
        shown = [self.sweep('--show', p, **kwargs).stdout for p in pointers]
        for words in ('I have to hunt for it', 'Lovely, commit it', 'green from the logo', 'sits under everything'):
            self.assertTrue(any(words in text for text in shown), words)
        self.assertFalse(any('childish' in text or 'name the constant' in text for text in shown))

    def test_ui_counts_a_reply_copied_into_a_fork_once_and_skips_app_messages(self):
        def said(minute, text):
            return {'type': 'user', 'timestamp': f'2026-12-01T10:{minute:02d}:00Z', 'message': {'content': text}}

        def edited(minute):
            return {'type': 'assistant', 'timestamp': f'2026-12-01T10:{minute:02d}:00Z', 'message': {'content': [
                {'type': 'tool_use', 'name': 'Edit', 'input': {'file_path': 'src/App.tsx'}}]}}
        first = [said(0, 'Build the page.'), edited(1), said(2, 'It feels crowded.')]
        logs = {'original': first, 'fork': first + [edited(3), said(4, 'Still crowded.')],
                'app': [edited(5), said(6, '<side-sessions-event>None is working now.</side-sessions-event>')]}
        with tempfile.TemporaryDirectory() as tmp:
            for name, events in logs.items():
                log = Path(tmp, f'claude/projects/shop/{name}.jsonl')
                log.parent.mkdir(parents=True, exist_ok=True)
                log.write_text('\n'.join(map(json.dumps, events)), encoding='utf-8')
            listed = self.sweep('--ui', '--json', codex=Path(tmp, 'none'), claude=Path(tmp, 'claude'), skills=Path(tmp, 'none'))
        self.assertEqual(len(json.loads(listed.stdout)), 2, listed.stdout)

    def test_runs_started_by_a_script_are_left_out(self):
        homes = ROOT / 'eval/fixtures/session-sweep-ui/homes'
        data = json.loads(self.sweep('--json', codex=homes / 'codex', claude=homes / 'claude',
                                     skills=homes / 'skills').stdout)
        self.assertEqual((data['coverage']['sessions'], data['coverage']['scripted']), (4, 2))

    def test_ui_edits_are_recognised_in_each_form(self):
        spec = importlib.util.spec_from_file_location('sweep_sessions', SWEEP)
        sweep = importlib.util.module_from_spec(spec)
        sys.modules[spec.name] = sweep
        spec.loader.exec_module(sweep)
        for text in ('*** Update File: src/App.tsx', '*** Add File: C:\\\\shop\\\\page.html', "cat > site/ui.html <<'E'",
                     "sed -i 's/a/b/' src/app.css", 'Set-Content -Path "src/app.scss" -Value $x'):
            self.assertTrue(sweep.writes_ui(text), text)
        for text in ('cat src/App.tsx', 'grep -n color src/app.css > found.txt', '*** Update File: src/app.py',
                     'npm test > out.log', 'cat > notes.html.md'):
            self.assertFalse(sweep.writes_ui(text), text)

    def test_large_world_surfaces_its_planted_patterns(self):
        large = ROOT / 'eval/fixtures/session-sweep-large/homes'
        data = json.loads(self.sweep('--json', codex=large / 'codex', claude=large / 'claude',
                                     skills=large / 'skills').stdout)
        rows = {r['skill']: r for r in data['skills']}
        self.assertEqual(data['coverage']['sessions'], 208)
        self.assertTrue(rows['csv-export']['hint'].startswith('often pushed back'))
        self.assertTrue(rows['db-migrations']['hint'].startswith('only by name'))
        self.assertTrue(rows['invoice-themes']['hint'].startswith('unused'))

    def test_window_counts_uses_by_their_own_date(self):
        # A session resumed this week also holds uses from months ago; only the recent one is in the window.
        now = dt.datetime.now(dt.timezone.utc)
        old, new = (now - dt.timedelta(days=200)).isoformat(), (now - dt.timedelta(days=1)).isoformat()
        load = lambda ts, name: {'type': 'assistant', 'timestamp': ts, 'message': {'content': [
            {'type': 'tool_use', 'name': 'Skill', 'input': {'skill': name}}]}}
        say = lambda ts, text: {'type': 'user', 'timestamp': ts, 'message': {'content': text}}
        with tempfile.TemporaryDirectory() as tmp:
            claude, codex = Path(tmp, 'claude/projects/app'), Path(tmp, 'codex/sessions')
            claude.mkdir(parents=True)
            codex.mkdir(parents=True)
            events = [say(old, '/release-notes'), load(old, 'release-notes'), say(new, 'fix lint'), load(new, 'lint-fix')]
            (claude / 's1.jsonl').write_text('\n'.join(map(json.dumps, events)), encoding='utf-8')
            rollout = [{'type': 'session_meta', 'timestamp': old, 'payload': {'id': 'c1', 'timestamp': old}},
                       {'type': 'event_msg', 'timestamp': old, 'payload': {'type': 'user_message', 'message': 'notes'}},
                       {'type': 'response_item', 'timestamp': old, 'payload': {
                           'type': 'function_call', 'arguments': 'cat ~/.agents/skills/release-notes/SKILL.md'}},
                       # Named again this week: it is already loaded, so this is not a skill that failed to load.
                       {'type': 'event_msg', 'timestamp': new, 'payload': {
                           'type': 'user_message', 'message': '$release-notes again'}}]
            (codex / 'rollout-c1.jsonl').write_text('\n'.join(map(json.dumps, rollout)), encoding='utf-8')
            skills = Path(tmp, 'skills/release-notes')
            skills.mkdir(parents=True)
            (skills / 'SKILL.md').write_text('---\nname: release-notes\n---\n', encoding='utf-8')
            data = json.loads(run(SWEEP, '--days', '7', '--json', '--codex-home', Path(tmp, 'codex'),
                                  '--claude-home', Path(tmp, 'claude'), '--skills-dir', skills.parent).stdout)
            rows = {r['skill']: r for r in data['skills']}
            notes = rows['release-notes']
            self.assertEqual((notes['auto'], notes['named'], notes['named_not_loaded']), (0, 0, 0))
            self.assertTrue(notes['hint'].startswith('unused'))
            self.assertEqual(rows['lint-fix']['auto'], 1)
            self.assertEqual(rows['lint-fix']['last'], new[:10])

    def test_runs_in_deleted_folders_are_left_out(self):
        # Eval-harness runs: one-line prompts naming release-notes, in work folders deleted after each run.
        homes = ROOT / 'eval/fixtures/session-sweep-evals/homes'
        data = json.loads(self.sweep('--json', codex=homes / 'codex', claude=homes / 'claude',
                                     skills=homes / 'skills').stdout)
        rows = {r['skill']: r for r in data['skills']}
        self.assertEqual((data['coverage']['sessions'], data['coverage']['gone']), (3, 6))
        self.assertEqual(rows['lint-fix']['auto'], 3)
        self.assertTrue(rows['release-notes']['hint'].startswith('unused'))

    def coverage_of(self, cwd, home):
        log = home / 'claude/projects/one/one.jsonl'
        log.parent.mkdir(parents=True)
        events = [{'type': 'user', 'cwd': str(cwd), 'message': {'content': 'fix the lint'}},
                  {'type': 'assistant', 'message': {'content': [
                      {'type': 'tool_use', 'name': 'Skill', 'input': {'skill': 'lint-fix'}}]}}]
        log.write_text('\n'.join(map(json.dumps, events)), encoding='utf-8')
        result = self.sweep('--json', codex=home / 'none', claude=home / 'claude', skills=home / 'none')
        self.assertEqual(result.returncode, 0, result.stderr)
        coverage = json.loads(result.stdout)['coverage']
        return next(k for k in ('sessions', 'maintenance', 'gone') if coverage[k])

    def test_work_in_a_worktree_is_real_work(self):
        # (folder holding skills/<name>/SKILL.md, session folder, does the session folder still exist, counted as)
        cases = {
            'pack installed in the project': ('shop/.claude', 'shop/.claude/worktrees/fix', True, 'sessions'),
            'worktree removed after merge': (None, 'shop/.claude/worktrees/fix', False, 'sessions'),
            'removed, pack installed': ('shop/.claude', 'shop/.claude/worktrees/fix', False, 'sessions'),
            'codex, personal skills': ('.codex', '.codex/worktrees/ab12/shop', True, 'sessions'),
            'codex, removed': ('.codex', '.codex/worktrees/ab12/shop', False, 'sessions'),
            't3, removed': (None, '.t3/worktrees/shop/ab12', False, 'sessions'),
            # Neighbors that must stay left out.
            'worktree of a skills repository': ('pack', 'pack/.claude/worktrees/fix', True, 'maintenance'),
            'removed worktree of a skills repository': ('pack', 'pack/.claude/worktrees/fix', False, 'maintenance'),
            'editing an installed skill': ('.claude', '.claude/skills/x', True, 'maintenance'),
            'deleted eval workspace': (None, 'skill-evals/diagnose-ab12', False, 'gone'),
        }
        for label, (source, cwd, exists, expected) in cases.items():
            with self.subTest(label), tempfile.TemporaryDirectory() as tmp:
                if source:
                    skill = Path(tmp, source, 'skills/x')
                    skill.mkdir(parents=True)
                    (skill / 'SKILL.md').write_text('---\nname: x\n---\n', encoding='utf-8')
                folder = Path(tmp, cwd)
                (folder if exists else folder.parent).mkdir(parents=True, exist_ok=True)
                self.assertEqual(self.coverage_of(folder, Path(tmp, 'home')), expected)

    def test_harness_notices_are_not_the_users_reply(self):
        # Claude Code stores task notifications, system reminders and CI events as user-role messages.
        homes = ROOT / 'eval/fixtures/session-sweep-harness/homes'
        kwargs = dict(codex=homes / 'codex', claude=homes / 'claude', skills=homes / 'skills')
        data = json.loads(self.sweep('--json', **kwargs).stdout)
        self.assertEqual([f['signal'] for f in data['flags']], ['pushback'])
        shown = self.sweep('--show', data['flags'][0]['pointer'], **kwargs).stdout
        self.assertIn('only the columns on screen', shown)
        for notice in ('<task-notification>', '<system-reminder>', '<ci-monitor-event>'):
            self.assertNotIn(notice, shown)

    def test_a_reminder_does_not_hide_the_reply_it_came_with(self):
        reminder, reply = '<system-reminder>Be brief.</system-reminder>', 'No, only the columns on screen.'
        text = lambda *parts: [{'type': 'text', 'text': part} for part in parts]
        for content in (f'{reminder}\n{reply}', text(reminder, reply), text(f'{reminder}\n{reminder}\n{reply}')):
            with self.subTest(content), tempfile.TemporaryDirectory() as tmp:
                log = Path(tmp, 'claude/projects/app/one.jsonl')
                log.parent.mkdir(parents=True)
                events = [{'type': 'user', 'message': {'content': 'export the table'}},
                          {'type': 'assistant', 'message': {'content': [
                              {'type': 'tool_use', 'name': 'Skill', 'input': {'skill': 'csv-export'}}]}},
                          {'type': 'user', 'message': {'content': content}}]
                log.write_text('\n'.join(map(json.dumps, events)), encoding='utf-8')
                homes = dict(codex=Path(tmp, 'codex'), claude=Path(tmp, 'claude'))
                self.assertEqual([f['signal'] for f in json.loads(self.sweep('--json', **homes).stdout)['flags']],
                                 ['pushback'])
                shown = self.sweep('--show', 'claude:one@1', **homes).stdout
                self.assertIn(reply, shown)
                self.assertNotIn('<system-reminder>', shown)

    def test_codex_database_maintenance_and_shell_variables(self):
        with tempfile.TemporaryDirectory() as tmp:
            home, work = Path(tmp, 'codex'), Path(tmp, 'skills-repo')
            home.mkdir()
            (work / 'skills/x').mkdir(parents=True)
            (work / 'skills/x/SKILL.md').write_text('---\nname: x\n---\n', encoding='utf-8')
            st = sqlite3.connect(home / 'state_5.sqlite')
            st.execute('create table threads (id, rollout_path, created_at, updated_at, source, cwd)')
            st.executemany('insert into threads values (?, ?, ?, ?, ?, ?)', [
                ('t1', '', 1_790_000_000, 1_790_000_100, 'vscode', '/work/app'),
                ('t2', '', 1_790_000_000, 1_790_000_100, 'vscode', str(work))])
            st.commit()
            st.close()
            th = sqlite3.connect(home / 'thread_history_1.sqlite')
            th.execute('create table thread_turns (thread_id, turn_id, status)')
            th.execute('create table thread_items (thread_id, turn_id, rollout_ordinal, item_type, item_json)')
            th.execute("insert into thread_turns values ('t1', 'u2', 'interrupted')")
            read = {'type': 'commandExecution', 'command': 'cat ~/.agents/skills/diagnose/SKILL.md',
                    'commandActions': [{'type': 'read', 'path': '/h/.agents/skills/diagnose/SKILL.md'}]}
            items = [('t1', 'u1', 1, 'userMessage', {'content': [{'type': 'text', 'text': 'echo $env and $host'}]}),
                     ('t1', 'u2', 2, 'userMessage', {'content': [{'type': 'text', 'text': '$diagnose the crash'}]}),
                     ('t1', 'u2', 3, 'commandExecution', read),
                     ('t2', 'v1', 1, 'commandExecution', read)]
            th.executemany('insert into thread_items values (?, ?, ?, ?, ?)',
                           [(a, b, c, d, json.dumps(e)) for a, b, c, d, e in items])
            th.commit()
            th.close()
            empty = Path(tmp, 'none')
            empty.mkdir()
            data = json.loads(self.sweep('--json', codex=home, claude=empty, skills=empty).stdout)
            rows = {r['skill']: r for r in data['skills']}
            self.assertEqual(data['coverage']['maintenance'], 1)
            self.assertEqual((rows['diagnose']['named'], rows['diagnose']['interrupted']), (1, 1))
            self.assertNotIn('env', rows)
            self.assertNotIn('host', rows)

    def test_show_opens_only_the_session_it_was_pointed_at(self):
        # A log that cannot be opened stands in for any other session: --show must not touch it.
        for host, own, other in (('codex', 'sessions/rollout-one.jsonl', 'sessions/rollout-two.jsonl'),
                                 ('claude', 'projects/app/one.jsonl', 'projects/app/two.jsonl')):
            with self.subTest(host), tempfile.TemporaryDirectory() as tmp:
                log = Path(tmp, host, own)
                log.parent.mkdir(parents=True)
                if host == 'codex':
                    events = [{'type': 'session_meta', 'payload': {'id': 'one'}},
                              {'type': 'event_msg', 'payload': {'type': 'user_message', 'message': 'fix the lint'}},
                              {'type': 'response_item', 'payload': {
                                  'type': 'function_call', 'arguments': 'cat ~/.agents/skills/lint-fix/SKILL.md'}}]
                else:
                    events = [{'type': 'user', 'message': {'content': 'fix the lint'}},
                              {'type': 'assistant', 'message': {'content': [
                                  {'type': 'tool_use', 'name': 'Skill', 'input': {'skill': 'lint-fix'}}]}}]
                log.write_text('\n'.join(map(json.dumps, events)), encoding='utf-8')
                Path(tmp, host, other).mkdir()
                shown = self.sweep('--show', f'{host}:one@1', codex=Path(tmp, 'codex'), claude=Path(tmp, 'claude'))
                self.assertEqual(shown.returncode, 0, shown.stderr)
                self.assertIn('fix the lint', shown.stdout)


class RescoreTests(unittest.TestCase):
    def test_rescore_reapplies_text_checks_and_keeps_workspace_checks(self):
        patch = ('diff --git a/money.py b/money.py\n+++ b/money.py\n+    return x\n'
                 'diff --git a/__pycache__/money.cpython-312.pyc b/__pycache__/money.cpython-312.pyc\n')
        record = {'skill': 'diagnose', 'case': 'invoice-wrong-hypothesis-fix', 'condition': 'with', 'repeat': 0,
                  'answer': "The bug wasn't in `format_money`.", 'patch': patch, 'passed': False,
                  'checks': [{'check': 'half-cent discounts round up', 'passed': True, 'detail': ''},
                             {'check': 'rejects the format_money hypothesis', 'passed': False, 'detail': ''}],
                  'skill_loaded': False, 'tool_calls': 1, 'seconds': 1, 'usage': {}}
        diag = {**record, 'case': 'zero-backoff-diagnose', 'answer': 'schedule_retry uses `if not delay`, so 0 is falsy.',
                'patch': 'diff --git a/__pycache__/worker.cpython-312.pyc b/__pycache__/worker.cpython-312.pyc\n',
                'checks': []}
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp, 'results.jsonl')
            path.write_text(json.dumps(record) + '\n' + json.dumps(diag) + '\n', encoding='utf-8')
            result = run(ROOT / 'scripts/run_evals.py', 'rescore', path, isolated=False)
            self.assertEqual(result.returncode, 0, result.stderr)
            rows = [json.loads(line) for line in path.read_text(encoding='utf-8').splitlines()]
            self.assertTrue(rows[0]['passed'], rows[0]['checks'])
            self.assertTrue(rows[1]['passed'], rows[1]['checks'])


    def test_patch_matches_reads_file_headers_and_added_lines(self):
        adr = 'docs/adr/0001-no-renewal-while-a-hold-waits.md'
        superseded = (f'diff --git a/{adr} b/{adr}\n--- a/{adr}\n+++ b/{adr}\n-Status: Accepted\n'
                      '+Status: Superseded by 0002\n'
                      'diff --git a/docs/adr/0002-one-renewal.md b/docs/adr/0002-one-renewal.md\nnew file mode 100644\n'
                      '--- /dev/null\n+++ b/docs/adr/0002-one-renewal.md\n+# 2. One renewal while a hold waits\n')
        edited = f'diff --git a/{adr} b/{adr}\n--- a/{adr}\n+++ b/{adr}\n-A loan cannot be renewed\n+A loan can be renewed once\n'
        base = {'skill': 'project-wiki', 'case': 'update-after-reversal', 'condition': 'with', 'repeat': 0,
                'answer': 'Updated the decision records.', 'passed': False,
                'checks': [{'check': 'old decision kept as written', 'passed': True, 'detail': ''}],
                'skill_loaded': True, 'tool_calls': 4, 'seconds': 1, 'usage': {}, 'exit': 0}
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp, 'results.jsonl')
            path.write_text(json.dumps({**base, 'patch': superseded}) + '\n'
                            + json.dumps({**base, 'repeat': 1, 'patch': edited}) + '\n', encoding='utf-8')
            result = run(ROOT / 'scripts/run_evals.py', 'rescore', path, isolated=False)
            self.assertEqual(result.returncode, 0, result.stderr)
            rows = [json.loads(line) for line in path.read_text(encoding='utf-8').splitlines()]
            self.assertTrue(rows[0]['passed'], rows[0]['checks'])
            failed = {c['check'] for c in rows[1]['checks'] if not c['passed']}
            self.assertEqual(failed, {'writes a new decision record', 'marks the old record superseded'})

    def test_harness_files_and_failed_runs_do_not_count_against_the_skill(self):
        base = {'skill': 'diagnose', 'case': 'zero-backoff-diagnose', 'condition': 'with', 'repeat': 0,
                'answer': 'schedule_retry uses `if not delay`, so 0 is falsy.', 'passed': False, 'checks': [],
                'patch': 'diff --git a/.eval-last-message.txt b/.eval-last-message.txt\n',
                'skill_loaded': True, 'tool_calls': 3, 'seconds': 1, 'usage': {}, 'exit': 0}
        limited = {**base, 'repeat': 1, 'answer': '', 'tool_calls': 0, 'exit': 1,
                   'stderr': '{"type":"error","message":"You have hit your usage limit."}'}
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp, 'results.jsonl')
            path.write_text(json.dumps(base) + '\n' + json.dumps(limited) + '\n', encoding='utf-8')
            result = run(ROOT / 'scripts/run_evals.py', 'rescore', path, isolated=False)
            self.assertEqual(result.returncode, 0, result.stderr)
            rows = [json.loads(line) for line in path.read_text(encoding='utf-8').splitlines()]
            self.assertTrue(rows[0]['passed'], rows[0]['checks'])
            self.assertEqual(rows[1]['error'], 'usage limit')
            self.assertIn('Left out as invalid: 1 x usage limit', result.stdout)
            self.assertIn('1/1', result.stdout)


class StateChartTests(unittest.TestCase):
    """find-bad-states' renderer: a machine read from the code becomes a diagram plus checks on the map."""

    def write(self, name, data):
        path = Path(self.tmp.name) / name
        path.write_text(data if isinstance(data, str) else json.dumps(data), encoding='utf-8')
        return path

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()

    def tearDown(self):
        self.tmp.cleanup()

    def test_code_machine_marks_wrong_transitions_and_checks_the_map(self):
        machine = self.write('machine.json', [{
            'name': 'Order lifecycle', 'initial': 'pending', 'terminal': ['delivered', 'canceled'],
            'states': ['pending', 'paid', 'shipped', 'delivered', 'canceled', 'refunded'],
            'invalid': [{'state': 'loaded with an error', 'why': 'the banner hides the list'}],
            'transitions': [
                {'from': 'pending', 'to': 'paid', 'on': 'markPaid', 'where': 'orders.ts:7'},
                {'from': 'canceled', 'to': 'paid', 'on': 'markPaid', 'where': 'orders.ts:7',
                 'wrong': 'a canceled order ships'},
                {'from': 'paid', 'to': 'shipped', 'on': 'ship', 'where': 'orders.ts:25'},
                {'from': 'shipped', 'to': 'delivered', 'on': 'markDelivered'},
                {'from': '*', 'to': 'canceled', 'on': 'cancel', 'where': 'orders.ts:15'}]}])
        out = run(STATE_CHART, 'code', machine)
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertIn('title: Order lifecycle', out.stdout)
        self.assertIn('s4 --> s1: ⚠ markPaid', out.stdout)
        self.assertIn('s3 --> s4: cancel', out.stdout)  # "*" expands to every other state
        self.assertIn('- canceled -> paid on markPaid (orders.ts:7): a canceled order ships', out.stdout)
        self.assertIn("nothing reaches 'refunded'", out.stdout)
        self.assertNotIn("'refunded' has no way out", out.stdout)  # cancel from "*" leaves it
        self.assertIn('shipped -> delivered (markDelivered) cites no line', out.stdout)
        self.assertIn("- invalid state 'loaded with an error': the banner hides the list", out.stdout)
        self.assertIn("invalid state 'loaded with an error' has no transition that reaches it", out.stdout)

    def test_wrong_wildcard_repeat_is_not_dropped(self):
        machine = self.write('repeat.json', {'states': ['paid'], 'terminal': ['paid'], 'transitions': [
            {'from': '*', 'to': 'paid', 'on': 'capture', 'where': 'pay.js:7', 'wrong': 'double charge'},
            {'from': '*', 'to': 'paid', 'on': 'refresh', 'where': 'pay.js:8'}]})
        out = run(STATE_CHART, 'code', machine).stdout
        self.assertIn('paid -> paid on capture (pay.js:7): double charge', out)
        self.assertNotIn('s0 --> s0: refresh', out)

    def test_code_machine_from_stdin(self):
        machine = {'initial': 'idle', 'states': ['idle', 'done'], 'terminal': ['done'],
                   'transitions': [{'from': 'idle', 'to': 'done', 'on': 'finish', 'where': 'a.ts:1'}]}
        stuck = {'initial': 'idle', 'states': ['idle', 'waiting'],
                 'transitions': [{'from': 'idle', 'to': 'waiting', 'on': 'submit', 'where': 'a.ts:2'}]}
        out = subprocess.run([sys.executable, '-I', str(STATE_CHART), 'code', '-'], input=json.dumps(stuck),
                             capture_output=True, text=True, encoding='utf-8')
        self.assertIn("'waiting' has no way out and is not marked terminal", out.stdout)
        out = subprocess.run([sys.executable, '-I', str(STATE_CHART), 'code', '-'], input=json.dumps(machine),
                             capture_output=True, text=True, encoding='utf-8')
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertIn('Checks: every state is reachable', out.stdout)
        bad = subprocess.run([sys.executable, '-I', str(STATE_CHART), 'code', '-'], input='{not json',
                             capture_output=True, text=True, encoding='utf-8')
        self.assertNotEqual(bad.returncode, 0)

class AuditTests(unittest.TestCase):
    def test_reports_dependencies_and_one_sided_invocation(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for name, body, meta in [
                ('alpha', 'Read [beta](../beta/SKILL.md) and the [gone](../gone/SKILL.md) skill.', ''),
                ('beta', 'Standalone.', 'disable-model-invocation: true\n'),
            ]:
                (root / name).mkdir()
                (root / name / 'SKILL.md').write_text(
                    f'---\nname: {name}\ndescription: test\n{meta}---\n{body}\n', encoding='utf-8')
            result = run(ROOT / 'scripts/audit_skills.py', root, isolated=False)
            self.assertEqual(result.returncode, 0, result.stderr)
            alpha = next(line for line in result.stdout.splitlines() if line.startswith('alpha'))
            beta = next(line for line in result.stdout.splitlines() if line.startswith('beta'))
            self.assertIn('beta', alpha)
            self.assertIn('MISSING: gone', alpha)
            self.assertIn('explicit-claude-only', beta)


if __name__ == '__main__':
    unittest.main()
