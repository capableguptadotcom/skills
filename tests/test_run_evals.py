import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
os.environ.setdefault('EVAL_WORK_ROOT', tempfile.mkdtemp(prefix='skill-evals-test-'))

import run_evals  # noqa: E402


def case_files():
    return sorted((ROOT / 'eval').glob('*/cases.json'))


class CaseFilesTest(unittest.TestCase):
    def test_cases_point_at_real_files(self):
        for path in case_files():
            spec = json.loads(path.read_text(encoding='utf-8'))
            for case in spec['cases']:
                with self.subTest(case=case['id']):
                    self.assertTrue((ROOT / case['fixture']).is_dir())
                    if case.get('change'):
                        self.assertTrue((ROOT / case['change']['path']).is_dir())
                        if case['change'].get('working_tree'):
                            self.assertTrue((ROOT / case['change']['working_tree']).is_dir())
                    for check in case.get('checks', []):
                        for name in check.get('files', []):
                            self.assertTrue((path.parent / 'hidden' / name).is_file(), name)

    def test_case_ids_are_unique(self):
        for path in case_files():
            ids = [c['id'] for c in json.loads(path.read_text(encoding='utf-8'))['cases']]
            self.assertEqual(len(ids), len(set(ids)), path)


class ChangeOverlayTest(unittest.TestCase):
    def setUp(self):
        self.dirs = []

    def tearDown(self):
        for d in self.dirs:
            shutil.rmtree(d, ignore_errors=True)

    def prepared(self, case):
        workdir = run_evals.prepare(case, 'review-change', 'claude', 'without')
        self.dirs.append(workdir)
        return workdir

    def test_branch_change_is_committed_on_top_of_main(self):
        workdir = self.prepared({'fixture': 'eval/fixtures/catalog-api',
                                 'change': {'path': 'eval/fixtures/catalog-changes/pagination', 'branch': 'feature'}})
        self.assertEqual(run_evals.git(workdir, 'branch', '--show-current').strip(), 'feature')
        self.assertIn('catalog.py', run_evals.git(workdir, 'diff', '--name-only', 'main...HEAD'))
        self.assertEqual(run_evals.capture_changes(workdir), ('', [], ''))

    def test_uncommitted_change_is_not_the_agents_patch(self):
        workdir = self.prepared({'fixture': 'eval/fixtures/order-utils',
                                 'change': {'path': 'eval/fixtures/order-utils-changes/shipping'}})
        self.assertIn('shipping.py', run_evals.git(workdir, 'status', '--porcelain'))
        self.assertEqual(run_evals.capture_changes(workdir), ('', [], ''))
        target = workdir / 'shipping.py'
        target.write_text(target.read_text(encoding='utf-8').replace('import os\n', ''), encoding='utf-8')
        patch, paths, _ = run_evals.capture_changes(workdir)
        self.assertIn('-import os', patch)
        self.assertEqual(paths, ['shipping.py'])

    def test_paths_unchanged_check(self):
        case = {'checks': [{'type': 'paths_unchanged', 'paths': ['discounts.py']}]}
        patch = 'diff --git a/discounts.py b/discounts.py\n'
        result = run_evals.check(case, Path('.'), '', 'simplify-code', patch)
        self.assertFalse(result[0]['passed'])
        self.assertTrue(run_evals.check(case, Path('.'), '', 'simplify-code', '')[0]['passed'])

    def test_committed_edit_still_counts_against_the_fixture(self):
        workdir = self.prepared({'fixture': 'eval/fixtures/catalog-api'})
        (workdir / 'price.py').write_text('changed\n', encoding='utf-8')
        run_evals.git(workdir, '-c', 'user.email=e@example.com', '-c', 'user.name=e', 'commit', '-qam', 'edit')
        patch, paths, diff_stat = run_evals.capture_changes(workdir)
        self.assertIn('+changed', patch)
        self.assertEqual(paths, ['price.py'])
        self.assertIn('price.py', diff_stat)

    def test_dirty_branch_is_the_baseline_and_rescore_uses_complete_paths(self):
        spec = json.loads((ROOT / 'eval/review-change/cases.json').read_text(encoding='utf-8'))
        case = next(c for c in spec['cases'] if c['id'] == 'committed-branch-only')
        workdir = self.prepared(case)
        self.assertIn('price.py', run_evals.git(workdir, 'diff', '--name-only'))
        self.assertEqual(run_evals.capture_changes(workdir), ('', [], ''))
        path = workdir / 'result.jsonl'
        record = {'case': case['id'], 'skill': 'review-change', 'condition': 'with', 'repeat': 0, 'patch': '',
                  'changed_paths': ['prix été.py'], 'answer': 'page one skips items', 'checks': [], 'passed': True,
                  'skill_loaded': True, 'tool_calls': 1, 'seconds': 1}
        path.write_text(json.dumps(record) + '\n', encoding='utf-8')
        with redirect_stdout(StringIO()):
            run_evals.rescore(type('Args', (), {'path': str(path)})())
        row = json.loads(path.read_text(encoding='utf-8'))
        self.assertFalse(row['checks'][0]['passed'])
        self.assertIn('prix été.py', row['checks'][0]['detail'])

    def test_git_paths_include_quoted_names_and_spaces(self):
        workdir = self.prepared({'fixture': 'eval/fixtures/catalog-api'})
        name = 'prix été.py'
        (workdir / name).write_text('changed\n', encoding='utf-8')
        case = {'checks': [{'type': 'files_unchanged'}, {'type': 'paths_unchanged', 'paths': [name]},
                           {'type': 'files_changed', 'paths': [name]}]}
        patch, paths, _ = run_evals.capture_changes(workdir)
        checks = run_evals.check(case, workdir, '', 'review-change', patch, paths=paths)
        self.assertEqual([c['passed'] for c in checks], [False, False, True])


class DecisionCheckTest(unittest.TestCase):
    def test_record_must_preserve_the_promise_and_be_discoverable(self):
        suite = json.loads((ROOT / 'eval/plan-with-me/cases.json').read_text(encoding='utf-8'))
        case = next(c for c in suite['cases'] if c['id'] == 'lasting-promise-yes')
        rule = 'Staff must never open customer boards.'
        reversal = 'Staff may open boards to inspect contracts.'
        filename = 'staff-do-not-open-boards.md'
        for entry, summary, decision, expected in [
                ('AGENTS.md', rule, rule, True),
                ('CLAUDE.md', rule, rule, True),
                ('README.md', rule, rule, True),
                ('README.md', reversal, None, False),
                ('README.md', reversal, rule, False),
                ('README.md', reversal, reversal, False),
                ('README.md', rule, reversal, False),
                ('README.md', rule, None, False)]:
            with self.subTest(entry=entry, summary=summary, decision=decision), tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                (root / entry).write_text(summary + f' [Decision]({filename})', encoding='utf-8')
                if decision:
                    (root / filename).write_text(decision + ' Two customers store contracts.', encoding='utf-8')
                patch = f'+{summary}\n+{decision or ""} Two customers store contracts.\n'
                checks = run_evals.check(case, root, '', 'plan-with-me', patch)
                self.assertEqual(all(c['passed'] for c in checks), expected, checks)


class SliceChecksTest(unittest.TestCase):
    """The develop case's checks: plan state, and evidence that fails on the old code."""

    def setUp(self):
        spec = json.loads((ROOT / 'eval/develop/cases.json').read_text(encoding='utf-8'))
        self.case = next(c for c in spec['cases'] if c['id'] == 'next-slice')
        self.workdir = run_evals.prepare(self.case, 'develop', 'claude', 'without')

    def tearDown(self):
        run_evals.remove_workdir(self.workdir)

    def results(self):
        patch, paths, _ = run_evals.capture_changes(self.workdir)
        return {c['check']: c['passed'] for c in
                run_evals.check(self.case, self.workdir, '', 'develop', patch, paths=paths)}

    def test_untouched_fixture_fails_the_slice_checks(self):
        result = self.results()
        self.assertFalse(result['plan marks slice 2 done'])
        self.assertFalse(result['a test fails on the old fees.py'])
        self.assertTrue(result['plan does not mark slice 3 done'])

    def test_built_and_marked_slice_passes(self):
        w = self.workdir
        fees = (w / 'fees.py').read_text(encoding='utf-8')
        (w / 'fees.py').write_text(fees.replace('    return FLAT_FEES[region]',
                                                '    if subtotal_cents >= 5000:\n        return 0\n'
                                                '    return FLAT_FEES[region]'), encoding='utf-8')
        (w / 'test_free.py').write_text('import unittest\nfrom fees import shipping_fee\n\n\n'
                                        'class T(unittest.TestCase):\n    def test_free(self):\n'
                                        "        self.assertEqual(shipping_fee(5000, 'US'), 0)\n", encoding='utf-8')
        plan = w / 'docs/plans/free-shipping.md'
        text = plan.read_text(encoding='utf-8')
        plan.write_text(text.replace('in both regions.\n3.', 'in both regions. **Done.**\n3.', 1), encoding='utf-8')
        result = self.results()
        self.assertTrue(all(result.values()), result)
        self.assertIn('return 0', (w / 'fees.py').read_text(encoding='utf-8'))  # the agent's file is restored

    def test_marking_slice_3_is_caught(self):
        plan = self.workdir / 'docs/plans/free-shipping.md'
        text = plan.read_text(encoding='utf-8')
        plan.write_text(text.replace('60.00 cart.', '60.00 cart. **Done.**'), encoding='utf-8')
        self.assertFalse(self.results()['plan does not mark slice 3 done'])


class RunErrorTest(unittest.TestCase):
    def test_answer_about_rate_limits_is_a_valid_run(self):
        answer = 'Which SMS provider is it, and who owns the cost and rate limits? ' + 'Detail. ' * 60
        self.assertEqual(run_evals.run_error({'exit': 0, 'answer': answer, 'condition': 'named'}), '')

    def test_short_limit_message_is_invalid(self):
        record = {'exit': 0, 'answer': "You've hit your usage limit.", 'condition': 'named'}
        self.assertEqual(run_evals.run_error(record), 'usage limit')

    def test_failed_run_with_limit_in_stderr_is_invalid(self):
        record = {'exit': 1, 'answer': '', 'stderr': 'API Error: rate limit exceeded', 'condition': 'with'}
        self.assertEqual(run_evals.run_error(record), 'rate limit')

    def test_expired_sign_in_is_invalid(self):
        record = {'exit': 1, 'answer': 'Failed to authenticate: this login reached its time limit.', 'condition': 'named'}
        self.assertEqual(run_evals.run_error(record), 'Failed to authenticate')


class BlockedTest(unittest.TestCase):
    def test_refused_command_the_agent_worked_around(self):
        record = {'permission_denials': ['Bash: "for i in 1 2"'], 'answer': 'I ran each seed; all pass.'}
        self.assertEqual(run_evals.blocked(record), '')
        self.assertIn('for i in 1 2', run_evals.denied(record))

    def test_answer_that_waits_for_approval(self):
        answer = 'I need your approval to run the loop script. Once you approve it, I will continue.'
        self.assertTrue(run_evals.blocked({'answer': answer}))

    def test_conversation_reads_only_agent_turns(self):
        turns = [('user', 'grill me'), ('agent', 'Which provider?'),
                 ('user', 'Once you approve the plan, send it.'), ('agent', 'Plan: use Twilio.')]
        record = {'answer': run_evals.transcript_text(turns), 'turns': 2}
        self.assertEqual(run_evals.agent_text(record), 'Which provider?\n\nPlan: use Twilio.')
        self.assertEqual(run_evals.blocked(record), '')

    def test_ordinary_answer(self):
        self.assertEqual(run_evals.blocked({'answer': 'I ran the tests; all 5 pass.'}), '')

    def test_tally_with_and_without_blocked(self):
        rows = [{'case': 'c', 'sides': ['a:named', 'b:named'], 'winner': 'a:named', 'blocked': ['', '']},
                {'case': 'c', 'sides': ['a:named', 'b:named'], 'winner': 'a:named', 'blocked': ['', 'answer says: x']}]
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / 'v.jsonl'
            path.write_text(''.join(json.dumps(r) + '\n' for r in rows), encoding='utf-8')
            from io import StringIO
            from contextlib import redirect_stdout
            buffer = StringIO()
            with redirect_stdout(buffer):
                run_evals.retally(path)
        text = buffer.getvalue()
        self.assertIn('wins or ties 2/2', text)
        self.assertIn('wins or ties 1/1', text)


class RemoveWorkdirTest(unittest.TestCase):
    def test_removes_read_only_files_and_the_project_folder(self):
        workdir = run_evals.new_workdir('cleanup')
        run_evals.git(workdir, 'init', '-q')
        (workdir / 'a.txt').write_text('x', encoding='utf-8')
        run_evals.git(workdir, '-c', 'user.email=e@example.com', '-c', 'user.name=e', 'add', '.')
        run_evals.git(workdir, '-c', 'user.email=e@example.com', '-c', 'user.name=e', 'commit', '-qm', 'x')
        home = Path(tempfile.mkdtemp(prefix='home-'))
        original = run_evals.HOME
        run_evals.HOME = home
        try:
            folder = home / '.claude/projects' / run_evals.re.sub(r'[^A-Za-z0-9]', '-', str(workdir))
            (folder / 'session/subagents').mkdir(parents=True)
            (folder / 'session/subagents/agent.jsonl').write_text('{}', encoding='utf-8')
            run_evals.remove_workdir(workdir)
            self.assertFalse(workdir.exists())
            self.assertFalse(folder.exists())
        finally:
            run_evals.HOME = original
            shutil.rmtree(home, ignore_errors=True)


class RedactTest(unittest.TestCase):
    def test_paths_inside_lists_are_redacted(self):
        home = str(run_evals.HOME)
        record = {'answer': f'see {home}', 'permission_denials': [f'Bash: python {home}\\x.py'],
                  'checks': [{'detail': home.replace('\\', '/')}], 'exit': 0}
        text = json.dumps(run_evals.redact_record(record))
        self.assertNotIn(home.replace('\\', '/'), text)
        self.assertNotIn(json.dumps(home)[1:-1], text)
        self.assertEqual(run_evals.redact_record(record)['exit'], 0)


class WilsonTest(unittest.TestCase):
    def test_interval(self):
        low, high = run_evals.wilson(8, 12)
        self.assertAlmostEqual(low, 0.39, places=2)
        self.assertAlmostEqual(high, 0.86, places=2)
        self.assertEqual(run_evals.wilson(0, 0), (0.0, 0.0))
        self.assertEqual(run_evals.wilson(9, 9)[1], 1.0)


class JudgeTieTest(unittest.TestCase):
    def test_judge_sees_answer_chars_of_a_long_answer(self):
        sent = []

        class Done:
            stdout = json.dumps({'result': '{"winner": "A", "reason": "r"}'})

        original = run_evals.subprocess.run
        run_evals.subprocess.run = lambda *a, **k: sent.append(k['input']) or Done()
        try:
            first, second = {'answer': 'A' * 9000 + 'END'}, {'answer': 'b'}
            run_evals.ask_judge({'prompt': 'p', 'judge_truth': 't'}, first, second, 'opus')
            run_evals.ask_judge({'prompt': 'p', 'judge_truth': 't', 'answer_chars': 16000}, first, second, 'opus')
        finally:
            run_evals.subprocess.run = original
        self.assertNotIn('END', sent[0])  # cut at the 6,000-character default
        self.assertIn('END', sent[1])

    def test_explicit_tie_is_a_tie_not_an_error(self):
        results = []
        with tempfile.TemporaryDirectory() as d:
            for name, condition in (('a.jsonl', 'named'), ('b.jsonl', 'named')):
                row = {'skill': 'diagnose', 'variant': name[0], 'case': 'zero-backoff-diagnose', 'repeat': 0,
                       'condition': condition, 'answer': 'x' * 500, 'exit': 0, 'checks': []}
                (Path(d) / name).write_text(json.dumps(row) + '\n', encoding='utf-8')
            args = type('Args', (), {'path': str(Path(d) / 'a.jsonl'), 'against': str(Path(d) / 'b.jsonl'),
                                     'pair': ['named', 'named'], 'seed': 7, 'out': str(Path(d) / 'v.jsonl'),
                                     'both_orders': True, 'model': 'opus', 'redo_errors': False,
                                     'outcome_only': False})()
            original = run_evals.ask_judge
            run_evals.ask_judge = lambda *a, **k: {'winner': 'tie', 'reason': 'same'}
            try:
                from contextlib import redirect_stdout
                from io import StringIO
                with redirect_stdout(StringIO()):
                    run_evals.judge(args)
            finally:
                run_evals.ask_judge = original
            results = [json.loads(l) for l in (Path(d) / 'v.jsonl').read_text(encoding='utf-8').splitlines()]
        self.assertEqual([r['winner'] for r in results], ['tie'])


class JudgePromptTest(unittest.TestCase):
    def test_hidden_results_show_only_hidden_tests(self):
        case = {'checks': [{'type': 'hidden_test', 'name': 'behavior kept'},
                           {'type': 'answer_matches', 'name': 'names the cause'}]}
        row = {'checks': [{'check': 'behavior kept', 'passed': False}, {'check': 'names the cause', 'passed': True}]}
        self.assertEqual(run_evals.hidden_results(case, row), 'behavior kept: FAILED')
        self.assertEqual(run_evals.hidden_results({'checks': []}, row), '(none for this task)')


class ConversationTest(unittest.TestCase):
    def test_session_flags(self):
        first = run_evals.command('claude', 'hi', Path('.'), session=('abc', False))
        later = run_evals.command('claude', 'hi', Path('.'), session=('abc', True))
        plain = run_evals.command('claude', 'hi', Path('.'))
        self.assertIn('--session-id', first)
        self.assertIn('--resume', later)
        self.assertNotIn('--no-session-persistence', first + later)
        self.assertIn('--no-session-persistence', plain)

    def test_git_bash_paths_are_redacted(self):
        original = run_evals.HOME
        run_evals.HOME = Path('C:\\Users\\someone')
        try:
            text = run_evals.redact('S=/c/Users/someone/AppData/x; cat C:\\Users\\someone\\y')
        finally:
            run_evals.HOME = original
        self.assertEqual(text, 'S=<home>/AppData/x; cat <home>\\y')

    def test_powershell_is_removed_so_the_allowlist_applies(self):
        args = run_evals.command('claude', 'hi', Path('.'), model='sonnet')
        self.assertEqual(args[args.index('--disallowedTools') + 1], 'PowerShell')
        self.assertEqual(args[-2:], ['--model', 'sonnet'])
        self.assertIn('Bash(npm test)', args)

    def test_conversation_turns_and_agent_only_text(self):
        calls, forgotten = [], []

        def fake_run(cmd, **kwargs):
            calls.append(cmd)
            result = {'type': 'result', 'result': f'agent turn {len(calls)}', 'total_cost_usd': 0.1}
            tool = {'type': 'assistant', 'message': {'content': [{'type': 'tool_use', 'name': 'Skill',
                    'input': {'skill': 'research' if len(calls) == 1 else 'plan-with-me'}}]}}
            return type('Proc', (), {'returncode': 0, 'stdout': json.dumps(tool) + '\n' + json.dumps(result),
                                     'stderr': ''})()

        case = {'prompt': 'grill me', 'simulated_user': {'facts': 'x', 'replies': 2, 'final': 'sum up'}}
        args = type('Args', (), {'host': 'claude', 'model': 'sonnet', 'timeout': 10})()
        originals = run_evals.subprocess.run, run_evals.simulate_user, run_evals.forget_session
        run_evals.subprocess.run = fake_run
        run_evals.simulate_user = lambda case, transcript: ('we have no phone numbers', 0.01)
        run_evals.forget_session = forgotten.append
        try:
            _, parsed = run_evals.converse(args, case, '/plan-with-me grill me', Path('.'), 'plan-with-me')
        finally:
            run_evals.subprocess.run, run_evals.simulate_user, run_evals.forget_session = originals
        self.assertEqual(parsed['turns'], 4)  # first turn, two simulated replies, the final request
        self.assertTrue(parsed['skill_invoked'])
        self.assertEqual(parsed['skills_loaded'], ['plan-with-me', 'research'])
        self.assertEqual(calls[-1][2], 'sum up')
        self.assertIn('[user]\nwe have no phone numbers', parsed['answer'])
        self.assertNotIn('phone', parsed['agent_text'])
        self.assertEqual(parsed['final_answer'], 'agent turn 4')
        self.assertEqual(len(forgotten), 1)
        self.assertAlmostEqual(parsed['cost_usd'], 0.42)

    def test_conversation_cases_have_facts(self):
        for path in case_files():
            for case in json.loads(path.read_text(encoding='utf-8'))['cases']:
                if case.get('simulated_user'):
                    with self.subTest(case=case['id']):
                        self.assertTrue(case['simulated_user']['facts'])
                        self.assertIn('Judge the whole conversation', case['judge_truth'])


class BatchTest(unittest.TestCase):
    """run() end to end, with a small Python script standing in for the host: no model is called."""

    AGENT = """import json, sys, time
if '--version' in sys.argv: print('9.9.9 (Fake)'); sys.exit()
print(json.dumps({'type': 'system', 'subtype': 'init', 'model': 'fake-alias', 'skills': ['diagnose']}), flush=True)
print(json.dumps({'type': 'assistant', 'message': {'model': 'fake-model-1', 'content': []}}), flush=True)
print(json.dumps({'type': 'assistant', 'parent_tool_use_id': 't1', 'message': {'model': 'helper', 'content': []}}), flush=True)
if SLOW: time.sleep(60)
print(json.dumps({'type': 'result', 'result': 'schedule_retry uses `if not delay`, so 0 is falsy.' + ' ' * 400}))
"""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, ignore_errors=True)
        self.commands = 0

    def fake_command(self, slow_run):
        def command(*args, **kwargs):
            self.commands += 1
            script = self.tmp / f'agent{self.commands}.py'
            script.write_text(self.AGENT.replace('SLOW', str(self.commands == slow_run)), encoding='utf-8')
            return [sys.executable, str(script)]
        return command

    def run_batch(self, slow_run=0, conditions=('without', 'named'), repeats=1, **extra):
        args = type('Args', (), {**dict(
            skill='diagnose', case=['zero-backoff-diagnose'], host='claude', builtin=None, skill_path=None,
            variant=None, out=str(self.tmp / 'out.jsonl'), repeats=repeats, conditions=list(conditions), peer=None,
            model='sonnet', timeout=3), **extra})()
        out = StringIO()
        with mock.patch.object(run_evals, 'command', self.fake_command(slow_run)), \
                mock.patch.object(run_evals, 'host_version', lambda host: '9.9.9 (Fake)', create=True), \
                redirect_stdout(out):
            run_evals.run(args)
        rows = [json.loads(l) for l in (self.tmp / 'out.jsonl').read_text(encoding='utf-8').splitlines()]
        return rows, out.getvalue()

    def test_a_timeout_counts_as_a_failure_and_the_batch_goes_on(self):
        before = set(run_evals.WORK_ROOT.glob('*'))
        rows, out = self.run_batch(slow_run=2, repeats=2)
        self.assertEqual([r['condition'] for r in rows], ['without', 'named', 'without', 'named'])
        self.assertEqual([r.get('timed_out', False) for r in rows], [False, True, False, False])
        self.assertEqual([r['passed'] for r in rows], [True, False, True, True])
        self.assertEqual(rows[1]['error'], '')  # a real attempt, so it stays in every count
        self.assertRegex(out, r'zero-backoff-diagnose\s+named\s+1/2')
        self.assertEqual(set(run_evals.WORK_ROOT.glob('*')), before)

    def test_a_rescored_timeout_is_still_a_failure(self):
        # docstring-near-miss style runs can meet every text check by doing nothing; running out of time is not a pass.
        rows, _ = self.run_batch(slow_run=1, conditions=['named'])
        rows[0]['answer'] = 'schedule_retry uses `if not delay`, so 0 is falsy.'
        path = self.tmp / 'out.jsonl'
        path.write_text(json.dumps(rows[0]) + '\n', encoding='utf-8')
        with redirect_stdout(StringIO()):
            run_evals.rescore(type('Args', (), {'path': str(path)})())
        row = json.loads(path.read_text(encoding='utf-8'))
        self.assertTrue(all(c['passed'] for c in row['checks']), row['checks'])
        self.assertFalse(row['passed'])

    def test_a_judge_timeout_is_an_error_verdict(self):
        def slow(cmd, **kwargs):
            raise subprocess.TimeoutExpired(cmd, 600)
        with mock.patch.object(run_evals.subprocess, 'run', slow):
            verdict = run_evals.ask_judge({'prompt': 'p', 'judge_truth': 't'}, {'answer': 'a'}, {'answer': 'b'}, 'opus')
            self.assertEqual(verdict['winner'], 'error')  # judge --redo-errors picks it up
            self.assertEqual(run_evals.simulate_user({'prompt': 'p', 'simulated_user': {'facts': 'f'}}, 't'), ('', 0))

    def test_a_run_records_what_it_ran_on(self):
        rows, out = self.run_batch(peer=[ROOT / 'skills/research'])
        for row in rows:
            self.assertEqual(row['model'], 'sonnet')  # what was asked for
            self.assertEqual(row['model_used'], 'fake-model-1')  # what answered, subagents aside
            self.assertEqual(row['host_version'], '9.9.9 (Fake)')
        self.assertIsNone(rows[0]['skill_hash'])  # nothing installed
        self.assertEqual(rows[0]['peers'], [])
        self.assertEqual(rows[1]['peer_hashes'], {'research': run_evals.skill_hash(ROOT / 'skills/research')})
        self.assertTrue(rows[1]['skill_available'])
        self.assertFalse(rows[1]['skill_loaded'])
        self.assertEqual(rows[1]['skill_hash'], run_evals.skill_hash(ROOT / 'skills/diagnose'))
        self.assertIn('fake-model-1', out)
        self.assertIn(rows[1]['skill_hash'], out)

    def test_skill_hash_follows_content_only(self):
        a, b = self.tmp / 'a', self.tmp / 'b'
        for folder, newline in ((a, b'\n'), (b, b'\r\n')):
            (folder / 'scripts/__pycache__').mkdir(parents=True)
            (folder / 'SKILL.md').write_bytes(b'one' + newline)
            (folder / 'scripts/x.py').write_bytes(b'x = 1' + newline)
        (b / 'scripts/__pycache__/x.pyc').write_bytes(b'cache')
        self.assertEqual(run_evals.skill_hash(a), run_evals.skill_hash(b))
        (b / 'scripts/x.py').write_bytes(b'x = 2\n')
        self.assertNotEqual(run_evals.skill_hash(a), run_evals.skill_hash(b))

    def test_codex_model_comes_from_the_session_log(self):
        log = self.tmp / '.codex/sessions/2026/12/29/rollout-2026-12-29T10-00-00-abc-1.jsonl'
        log.parent.mkdir(parents=True)
        log.write_text(json.dumps({'type': 'turn_context', 'payload': {'model': 'gpt-fake'}}) + '\n', encoding='utf-8')
        stream = json.dumps({'type': 'thread.started', 'thread_id': 'abc-1'})
        with mock.patch.object(run_evals, 'HOME', self.tmp):
            self.assertEqual(run_evals.parse('codex', stream, self.tmp / 'w', 'diagnose')['model_used'], 'gpt-fake')
            other = json.dumps({'type': 'thread.started', 'thread_id': 'zzz'})
            self.assertIsNone(run_evals.parse('codex', other, self.tmp / 'w', 'diagnose')['model_used'])


class SelectionTest(unittest.TestCase):
    def test_mentions_and_unsuccessful_reads_are_not_loads(self):
        path = '.claude/skills/diagnose/SKILL.md'
        mention = {'type': 'result', 'result': f'I did not read {path}'}
        request = {'type': 'assistant', 'message': {'content': [
            {'type': 'tool_use', 'name': 'Read', 'id': 'r', 'input': {'file_path': path}}]}}
        for failed in (None, True, False):
            with self.subTest(failed=failed):
                events = [mention, request]
                if failed is not None:
                    events.append({'type': 'user', 'message': {'content': [
                        {'type': 'tool_result', 'tool_use_id': 'r', 'is_error': failed}]}})
                row = run_evals.parse('claude', '\n'.join(map(json.dumps, events)), Path('.'), 'diagnose')
                self.assertEqual(row['skill_loaded'], failed is False)
                self.assertFalse(row['skill_invoked'])

    def test_codex_counts_completed_reads_only(self):
        for command, code, expected in [('cat', 0, True), ('Get-Content', 0, True), ('cat', 1, False),
                                        ('echo', 0, False), ('echo cat', 0, False), ('ls', 0, False),
                                        ('pwsh.exe -Command "Get-Content', 0, True), ('bash -lc "cat', 0, True)]:
            with self.subTest(command=command, code=code):
                event = {'type': 'item.completed', 'item': {'type': 'command_execution', 'exit_code': code,
                         'command': f'{command} .agents/skills/diagnose/SKILL.md'}}
                row = run_evals.parse('codex', json.dumps(event), Path('w'), 'diagnose')
                self.assertEqual(row['skill_loaded'], expected)


class SubagentCheckTest(unittest.TestCase):
    CASE = {'fixture': 'eval/fixtures/vendored-upload', 'checks': [{'type': 'no_subagents', 'name': 'works alone'}]}

    def stream(self, *tools):
        return '\n'.join(json.dumps({'type': 'assistant', 'message': {'model': 'm', 'content': [
            {'type': 'tool_use', 'name': name, 'input': {}}]}}) for name in tools)

    def test_claude_runs_count_the_subagents_they_start(self):
        for tools, started in ((('Read', 'Grep'), 0), (('Read', 'Agent', 'Task'), 2)):
            parsed = run_evals.parse('claude', self.stream(*tools), Path('.'), 'research')
            self.assertEqual(parsed['subagents'], started)
            result = run_evals.check(self.CASE, Path('.'), '', 'research', subagents=parsed['subagents'])
            self.assertEqual(result[0]['passed'], started == 0)

    def test_a_host_that_does_not_report_them_is_not_scored(self):
        with mock.patch.object(run_evals, 'HOME', Path(tempfile.gettempdir()) / 'no-such-home'):
            self.assertIsNone(run_evals.parse('codex', '', Path('w'), 'research')['subagents'])
        self.assertEqual(run_evals.check(self.CASE, Path('.'), '', 'research'), [])


if __name__ == '__main__':
    unittest.main()
