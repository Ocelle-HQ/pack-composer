#!/usr/bin/env python3
"""Proves that tests can fail. For each mutation: break the product in a private copy, run one spec file,
and check that the named tests fail by an assertion. The checkout is only read.

  python3 mutate.py <web-ui dir> <work dir> <list.json>... [--only ID,ID]

A list: {"specs": ["features/.../x.spec.ts", ...], "mutations": [...]}
A mutation: {"id", "why", "file", "find", "replace", "spec", "red": ["part of one test's full name", ...]}
A harmless change that must break nothing: "harmless": true instead of "red".
`file` and `spec` are relative to web-ui/src/app; `find` must occur exactly once in `file`.

It is a problem when: a spec is not green unmutated, two tests share a name, a mutation has no result, a named
test stays green or fails by anything but an assertion, a name matches no test or several, or (without --only)
a test is never named red.
"""
import json, os, re, shutil, subprocess, sys, threading, queue

args = [a for a in sys.argv[1:] if not a.startswith('--')]
only = None
if '--only' in sys.argv:
    v = sys.argv[sys.argv.index('--only') + 1]
    args.remove(v)
    only = set(v.split(','))
web, work = os.path.abspath(args[0]), os.path.abspath(args[1])
lists = [json.load(open(f)) for f in args[2:]]
specs = [s for l in lists for s in l['specs']]
muts = [m for l in lists for m in l['mutations'] if not only or m['id'] in only]
problems = []
if not specs or not muts:
    sys.exit('nothing to check')
if len({m['id'] for m in muts}) != len(muts):
    sys.exit('mutation ids are not unique')
for m in muts:
    if bool(m.get('red')) == bool(m.get('harmless')):
        sys.exit(f'{m["id"]}: give either "red" or "harmless": true')
    if m['spec'] not in specs:
        sys.exit(f'{m["id"]}: {m["spec"]} is not among the specs')


def copy(n):
    d = f'{work}/copy{n}'
    os.makedirs(d, exist_ok=True)
    for e in os.listdir(web):
        s, t = f'{web}/{e}', f'{d}/{e}'
        if e in ('.angular', 'dist'):
            continue
        if e == 'node_modules':
            if not os.path.exists(t):
                subprocess.run(['cp', '-al', s, t], check=True)
            continue
        if os.path.isdir(t):
            shutil.rmtree(t)
        shutil.copytree(s, t) if os.path.isdir(s) else shutil.copy2(s, t)
    return d


def run(d, spec):
    """The assertions of one spec file: [(name, status, first line of the failure)]."""
    out = f'{d}/result.json'
    if os.path.exists(out):
        os.remove(out)
    p = subprocess.run(['npx', 'ng', 'test', '--watch=false', '--include', f'src/app/{spec}', '--reporters', 'json',
                        '--output-file', out], cwd=d, capture_output=True, text=True, timeout=180)
    if not os.path.exists(out):
        raise RuntimeError('no result: ' + re.sub(r'\s+', ' ', p.stdout + p.stderr)[-600:])
    rows = [(a['fullName'].strip(), a['status'], (' '.join(a.get('failureMessages') or []).splitlines() or [''])[0])
            for t in json.load(open(out))['testResults'] for a in t['assertionResults']]
    if not rows:
        raise RuntimeError('no tests ran')
    return rows


def check(d, kind, j):
    if kind == 'green':
        rows = run(d, j)
        names = [n for n, _, _ in rows]
        notes = [f'not green: {n}' for n, s, _ in rows if s != 'passed']
        notes += [f'shared name: {n}' for n in sorted({n for n in names if names.count(n) > 1})]
        return rows, notes
    p = f'{d}/src/app/{j["file"]}'
    src = open(p).read()
    if src.count(j['find']) != 1:
        raise RuntimeError(f'`find` occurs {src.count(j["find"])} times')
    try:
        open(p, 'w').write(src.replace(j['find'], j['replace']))
        rows = run(d, j['spec'])
    finally:
        open(p, 'w').write(src)
    failed = [r for r in rows if r[1] != 'passed']
    if j.get('harmless'):
        return failed, [f'harmless change broke: {n}' for n, _, _ in failed]
    notes = []
    for t in j['red']:
        hit = [r for r in rows if t in r[0]]
        if len(hit) != 1:
            notes.append(f'"{t}" names {len(hit)} tests')
        elif hit[0][1] == 'passed':
            notes.append(f'stays green: {t}')
        elif 'AssertionError' not in hit[0][2]:
            notes.append(f'red, but not by an assertion: {t}: {hit[0][2][:200]}')
    return failed, notes


jobs, results = queue.Queue(), {}
queued = [('green', s, s) for s in specs] + [('mut', m['id'], m) for m in muts]
for q in queued:
    jobs.put(q)


def worker(n):
    d = copy(n)
    while True:
        try:
            kind, key, j = jobs.get_nowait()
        except queue.Empty:
            return
        try:
            results[key] = check(d, kind, j)
        except Exception as e:
            results[key] = ([], [f'{type(e).__name__}: {e}'])


threads = [threading.Thread(target=worker, args=(n,)) for n in range(3)]
[t.start() for t in threads]
[t.join() for t in threads]

tests, red = {}, set()
for kind, key, j in queued:
    rows, notes = results.get(key, ([], ['no result']))
    problems += [f'{key}: {n}' for n in notes]
    if kind == 'green':
        tests[key] = {n for n, _, _ in rows}
        print(f'{"FAIL" if notes else "ok  "} unmutated {key}: {len(rows)} tests')
        continue
    print(f'{"FAIL" if notes else "ok  "} {key} {j["why"]}' + (' (harmless)' if j.get('harmless') else ''))
    for n, _, msg in rows:
        named = any(t in n for t in j.get('red', []))
        print(f'       {"*" if named else "-"} {n}: {msg[:170]}')
        if named:
            red.add((j['spec'], n))
if not only:
    problems += [f'never named red: {s}: {t}' for s, ts in tests.items() for t in sorted(ts) if (s, t) not in red]
for p in problems:
    print('PROBLEM', p)
harmless = sum(bool(m.get('harmless')) for m in muts)
print(f'{len(muts) - harmless} mutations, {harmless} harmless changes, {sum(map(len, tests.values()))} tests, {len(problems)} problems')
sys.exit(1 if problems else 0)
