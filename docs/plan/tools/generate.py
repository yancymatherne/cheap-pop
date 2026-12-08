import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from issues_src import I, MILESTONES

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
by = {i['id']: i for i in I}
assert len(by) == len(I), 'duplicate ids'
mname = dict((k, n) for k, n, _ in MILESTONES)

# validation
for i in I:
    for b in i['blocked_by']:
        assert b in by, (i['id'], b)
        assert b != i['id']
    if 'children' in i:
        for c in i['children']:
            assert c in by and by[c]['milestone'] == i['milestone'], (i['id'], c)
for k, _, _ in MILESTONES:
    members = {x['id'] for x in I if x['milestone'] == k and 'children' not in x}
    epic = [x for x in I if x['milestone'] == k and 'children' in x][0]
    assert members == set(epic['children']), (k, members ^ set(epic['children']))
# cycle check + depth
state, depth = {}, {}
def visit(n):
    if state.get(n) == 1: raise SystemExit('cycle at ' + n)
    if state.get(n) == 2: return depth[n]
    state[n] = 1
    depth[n] = 1 + max([visit(b) for b in by[n]['blocked_by']] or [0])
    state[n] = 2
    return depth[n]
for n in by: visit(n)
blocks = {n: [] for n in by}
for i in I:
    for b in i['blocked_by']:
        blocks[b].append(i['id'])
epic_of = {c: e['id'] for e in I if 'children' in e for c in e['children']}

# issues.md
L = ['# Cheap Pop — issue plan', '',
     'Generated from `tools/issues_src.py`; edit that file, not this one. IDs (`CH-xxx`) are temporary and get mapped to real issue numbers when the issues are created. See [README](README.md) for conventions and [dependencies](dependencies.md) for diagrams.', '',
     '| Milestone | Issues |', '|---|---|']
for k, n, _ in MILESTONES:
    L.append('| %s · %s | %d |' % (k, n, sum(1 for x in I if x['milestone'] == k)))
L.append('')
for k, n, d in MILESTONES:
    L += ['## %s · %s' % (k, n), '', d, '']
    for i in [x for x in I if x['milestone'] == k]:
        L += ['### %s — %s' % (i['id'], i['title']), '']
        L.append('**Labels:** ' + ', '.join('`%s`' % l for l in i['labels']))
        if i['id'] in epic_of:
            L.append('**Epic:** ' + epic_of[i['id']])
        if i['blocked_by']:
            L.append('**Blocked by:** ' + ', '.join('%s (%s)' % (b, by[b]['title']) for b in i['blocked_by']))
        if blocks[i['id']]:
            L.append('**Blocks:** ' + ', '.join(blocks[i['id']]))
        if 'children' in i:
            L.append('**Sub-issues:** ' + ', '.join(i['children']))
        L += ['', i['body'], '', '**Done when:**']
        L += ['- [ ] ' + d for d in i['done']]
        if i['refs']:
            L += ['', '**Refs:** ' + ', '.join('[%s](../%s)' % (r.split('/')[-1], r[len('docs/'):]) for r in i['refs'])]
        L.append('')
open(os.path.join(OUT, 'issues.md'), 'w').write('\n'.join(L))

# issues.yaml (hand-written YAML, all strings quoted via JSON)
q = json.dumps
Y = ['# Generated from issues_src.py. Machine-readable plan for a future `gh issue create` script.', 'milestones:']
for k, n, d in MILESTONES:
    Y += ['  - key: ' + k, '    title: ' + q(n), '    description: ' + q(d)]
Y.append('issues:')
for i in I:
    Y += ['  - id: ' + i['id'], '    title: ' + q(i['title']), '    milestone: ' + i['milestone'],
          '    labels: ' + q(i['labels']), '    epic: ' + q(epic_of.get(i['id'])),
          '    blocked_by: ' + q(i['blocked_by']), '    sub_issues: ' + q(i.get('children', [])),
          '    refs: ' + q(i['refs']), '    body: ' + q(i['body']), '    done: ' + q(i['done'])]
open(os.path.join(OUT, 'issues.yaml'), 'w').write('\n'.join(Y) + '\n')

# dependencies.md
D = ['# Dependencies', '', 'Generated from `tools/issues_src.py`. Arrows point from a blocking issue to the issue it unblocks. GitHub renders these diagrams.', '',
     '## Milestones', '', '```mermaid', 'flowchart LR']
mdeps = set()
for i in I:
    for b in i['blocked_by']:
        a, c = by[b]['milestone'], i['milestone']
        if a != c: mdeps.add((a, c))
for k, n, _ in MILESTONES:
    D.append('  %s["%s · %s"]' % (k, k, n))
for a, c in sorted(mdeps):
    D.append('  %s --> %s' % (a, c))
D += ['```', '']
for k, n, _ in MILESTONES:
    D += ['## %s · %s' % (k, n), '', '```mermaid', 'flowchart TD']
    mem = [x for x in I if x['milestone'] == k and 'children' not in x]
    ext = set()
    for x in mem:
        D.append('  %s["%s<br/>%s"]' % (x['id'].replace('-', ''), x['id'], x['title'].replace('"', "'")))
    for x in mem:
        for b in x['blocked_by']:
            if by[b]['milestone'] != k: ext.add(b)
            D.append('  %s --> %s' % (b.replace('-', ''), x['id'].replace('-', '')))
    for b in sorted(ext):
        D.append('  %s["%s<br/>%s"]:::ext' % (b.replace('-', ''), b, by[b]['title'].replace('"', "'")))
    D += ['  classDef ext fill:#eee,stroke:#999,color:#555,stroke-dasharray: 4 3', '```', '']
# critical path
end = max(by, key=lambda n: depth[n])
path, n = [], end
while True:
    path.append(n)
    bb = by[n]['blocked_by']
    if not bb: break
    n = max(bb, key=lambda x: depth[x])
D += ['## Longest dependency chain', '', 'The longest chain (%d issues) sets the minimum sequence of work:' % len(path), '']
D += ['%d. %s — %s' % (k + 1, p, by[p]['title']) for k, p in enumerate(reversed(path))]
open(os.path.join(OUT, 'dependencies.md'), 'w').write('\n'.join(D) + '\n')
print('issues', len(I), 'longest chain', len(path))
