"""Draw a state machine read from the code as a Mermaid state diagram, and check it.

    python state_chart.py code MACHINE.json|-       (- reads the JSON from stdin)

A machine, or a list of machines:

    {"name": "Order lifecycle", "initial": "pending",
     "states": ["pending", "paid", "shipped", "delivered", "canceled"],
     "terminal": ["delivered", "canceled"],
     "invalid": [{"state": "loaded with an error", "why": "the banner hides the list"}],
     "transitions": [{"from": "pending", "to": "paid", "on": "markPaid", "where": "src/lib/orders.ts:7"},
                     {"from": "canceled", "to": "paid", "on": "markPaid (late webhook)",
                      "where": "src/lib/orders.ts:7", "wrong": "a canceled order gets shipped"}]}

"from" may be "*" for every state. A transition with "wrong" is one the code allows and the domain forbids; an
"invalid" state is one the code can reach and should not. The check lists states nothing reaches, states with no
way out that are not terminal, transitions to undeclared states and transitions with no "where".

Reads files or stdin and prints to stdout; writes nothing and uses no network.
"""
import argparse
import json
import re
import sys
from pathlib import Path

STYLE = ['  classDef breaks fill:#fde2e2,stroke:#b42318,color:#7a271a']


def text(value):
    return re.sub(r'\s+', ' ', str(value)).replace('"', "'").replace(';', ',').strip()


class Ids:
    def __init__(self):
        self.ids = {}

    def __call__(self, label):
        return self.ids.setdefault(label, f's{len(self.ids)}')

    def declarations(self):
        return [f'  state "{text(label)}" as {sid}' for label, sid in self.ids.items()]


def code_chart(machine):
    states = [s if isinstance(s, str) else s['name'] for s in machine.get('states', [])]
    invalid = [i['state'] for i in machine.get('invalid', [])]
    terminal = set(machine.get('terminal', []))
    edges, problems = [], []
    for t in machine.get('transitions', []):
        sources = states if t.get('from') == '*' else [t.get('from')]
        for source in sources:
            if source == t.get('to') and t.get('from') == '*' and not t.get('wrong'):
                continue
            edges.append({**t, 'from': source})
    known = set(states) | set(invalid)
    for e in edges:
        for end in ('from', 'to'):
            if e.get(end) not in known:
                problems.append(f"transition {e.get('on', '?')} uses undeclared state {e.get(end)!r}")
        if not e.get('where'):
            problems.append(f"transition {e.get('from')} -> {e.get('to')} ({e.get('on', '?')}) cites no line")
    initial = machine.get('initial') or (states[0] if states else None)
    reached, frontier = {initial}, [initial]
    while frontier:
        here = frontier.pop()
        for e in edges:
            if e['from'] == here and e.get('to') not in reached:
                reached.add(e.get('to'))
                frontier.append(e.get('to'))
    for s in states:
        if s not in reached:
            problems.append(f'nothing reaches {s!r} from {initial!r}')
        if s not in terminal and not any(e['from'] == s and e.get('to') != s for e in edges):
            problems.append(f'{s!r} has no way out and is not marked terminal')
    for s in invalid:
        if s not in reached:
            problems.append(f'invalid state {s!r} has no transition that reaches it: add the one the code makes')
    ids = Ids()
    for s in states + invalid:
        ids(s)
    lines = ['stateDiagram-v2']
    if machine.get('name'):
        lines.insert(0, f'---\ntitle: {text(machine["name"])}\n---')
    body = [f'  [*] --> {ids(initial)}'] if initial else []
    for e in edges:
        label = ('⚠ ' if e.get('wrong') else '') + text(e.get('on', ''))
        body.append(f"  {ids(e['from'])} --> {ids(e.get('to'))}: {label}")
    for s in terminal & set(states):
        body.append(f'  {ids(s)} --> [*]')
    lines += ids.declarations() + body
    marked = [ids(s) for s in invalid] + [ids(e['to']) for e in edges if e.get('wrong') and e['to'] in invalid]
    if marked:
        lines += STYLE + [f'  class {",".join(dict.fromkeys(marked))} breaks']
    wrong = [f"- {e['from']} -> {e['to']} on {e.get('on', '?')} ({e.get('where', 'no line')}): {e['wrong']}"
             for e in edges if e.get('wrong')]
    wrong += [f"- invalid state {i['state']!r}: {i.get('why', '')}" for i in machine.get('invalid', [])]
    report = ['Should not happen:'] + (wrong or ['- nothing marked']) + ['']
    if problems:
        report += ['Checks:'] + [f'- {p}' for p in dict.fromkeys(problems)]
    else:
        report.append('Checks: every state is reachable and has a way out, and every transition cites a line.')
    return '\n'.join(lines), '\n'.join(report)


def read_json(source):
    raw = sys.stdin.read() if source == '-' else Path(source).read_text(encoding='utf-8-sig')
    try:
        return json.loads(raw)
    except json.JSONDecodeError as error:
        sys.exit(f'{source} is not valid JSON: {error}')


def main():
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = parser.add_subparsers(dest='mode', required=True)
    p_code = sub.add_parser('code', help='a machine read from the code')
    p_code.add_argument('machine')
    args = parser.parse_args()
    machines = read_json(args.machine)
    for machine in machines if isinstance(machines, list) else [machines]:
        chart, report = code_chart(machine)
        print('```mermaid\n' + chart + '\n```\n\n' + report + '\n')
    return 0


if __name__ == '__main__':
    sys.exit(main())
