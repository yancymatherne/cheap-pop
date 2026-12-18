"""Create GitHub issues for one or more milestones of the plan.

    python3 docs/plan/tools/create_issues.py M0 M1            # create
    python3 docs/plan/tools/create_issues.py M0 M1 --dry-run  # print what would happen

Needs the `gh` CLI, authenticated, run from inside the repo. Safe to re-run:
`docs/plan/issue-numbers.json` records the real number for every `CH-xxx`
already created, and those are skipped. Blockers must already exist or be
part of the same run.

Last, each epic's sub-issues are put in the order its `children` list gives
in issues_src.py, which is the order issues are picked in. Re-running for a
milestone that already exists creates nothing and only re-applies that order.
"""
import json, os, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from issues_src import I, MILESTONES

MAP_PATH = os.path.join(HERE, '..', 'issue-numbers.json')
LABELS = {
    'area:infra': ('5319e7', 'Workspace, CI, deploy'),
    'area:core': ('5319e7', 'Shared types and contracts'),
    'area:ingest': ('5319e7', 'Export reading, local store, publish flow'),
    'area:games': ('5319e7', 'Game definitions and parsers'),
    'area:stats': ('5319e7', 'Scoring, ratings, leaderboards, achievements'),
    'area:web': ('5319e7', 'The static site'),
    'area:docs': ('5319e7', 'Documentation'),
    'type:epic': ('0e8a16', 'Parent issue for a milestone'),
    'type:feature': ('0e8a16', 'New behaviour'),
    'type:chore': ('0e8a16', 'Tooling, setup, upkeep'),
    'type:decision': ('0e8a16', 'Closed by merging an ADR'),
    'type:discover': ('0e8a16', 'Review real data and open follow-up issues'),
    'type:bug': ('0e8a16', 'Something is broken'),
}

args = [a for a in sys.argv[1:] if not a.startswith('--')]
DRY = '--dry-run' in sys.argv
mname = {k: n for k, n, _ in MILESTONES}
mdesc = {k: d for k, _, d in MILESTONES}
if not args or any(a not in mname for a in args):
    raise SystemExit('usage: create_issues.py <milestone>... [--dry-run]   milestones: ' + ' '.join(mname))
by = {i['id']: i for i in I}
epic_of = {c: e['id'] for e in I if 'children' in e for c in e['children']}
numbers = json.load(open(MAP_PATH)) if os.path.exists(MAP_PATH) else {}


def gh(*a, input=None):
    r = subprocess.run(('gh',) + a, input=input, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit('gh %s failed:\n%s' % (' '.join(a[:3]), r.stderr))
    return r.stdout.strip()


def ms_title(k):
    return '%s %s' % (k, mname[k])


def body_of(i, repo):
    def link(m):
        n = numbers.get(m.group(0))
        return '#%d' % n if n else m.group(0)
    sub = lambda s: re.sub(r'CH-\d{3}', link, s)
    L = [sub(i['body']), '', '## Done when', ''] + ['- [ ] ' + sub(d) for d in i['done']]
    if i['refs']:
        L += ['', '## Refs', ''] + ['- [%s](https://github.com/%s/blob/main/%s)' % (r[len('docs/'):], repo, r) for r in i['refs']]
    L += ['', '<sub>Plan ID: %s</sub>' % i['id']]
    return '\n'.join(L)


# Order: epics first, then milestone by milestone, blockers before the issues they block.
depth = {}
def d(n):
    if n not in depth:
        depth[n] = 1 + max([d(b) for b in by[n]['blocked_by']] or [0])
    return depth[n]
todo = [i for i in I if i['milestone'] in args and i['id'] not in numbers]
order = [k for k, _, _ in MILESTONES]
is_issue = lambda i: 'children' not in i
todo.sort(key=lambda i: (is_issue(i), order.index(i['milestone']), d(i['id'])))
pos = {i['id']: n for n, i in enumerate(todo)}
if any(pos.get(b, -1) > pos[i['id']] for i in todo for b in i['blocked_by']):
    todo.sort(key=lambda i: (is_issue(i), d(i['id'])))  # a blocker sits in a later milestone
ids = {i['id'] for i in todo}
for i in todo:
    for b in i['blocked_by']:
        if b not in numbers and b not in ids:
            raise SystemExit('%s is blocked by %s (%s), which is not created and not in this run' % (i['id'], b, by[b]['milestone']))
    e = epic_of.get(i['id'])
    if e and e not in numbers and e not in ids:
        raise SystemExit('%s has epic %s, which is not created and not in this run' % (i['id'], e))

# Every issue says how to see it working (CONTRIBUTING, "Every issue can be checked").
# Epics and decisions are exempt: their check is their sub-issues or their ADR.
unchecked = [i['id'] for i in todo if is_issue(i) and 'type:decision' not in i['labels']
             and not any(item.startswith('Check: ') for item in i['done'])]
if unchecked:
    raise SystemExit('No "Check: " item in Done when: ' + ', '.join(unchecked))

print('%d to create, %d already created' % (len(todo), sum(1 for i in I if i['milestone'] in args) - len(todo)))
epics = [i for i in I if 'children' in i and i['milestone'] in args]
if DRY:
    for i in todo:
        print('  %s  %-58s blocked by %s' % (i['id'], i['title'][:58], ', '.join(i['blocked_by']) or '-'))
    for e in epics:
        print('%s sub-issue order: %s' % (e['id'], ', '.join('#%d' % numbers[c] if c in numbers else c for c in e['children'])))
    raise SystemExit(0)

repo = gh('repo', 'view', '--json', 'nameWithOwner', '--jq', '.nameWithOwner')
for name in sorted({l for i in todo for l in i['labels']} & set(LABELS)):
    gh('label', 'create', name, '--color', LABELS[name][0], '--description', LABELS[name][1], '--force')
have = set(gh('api', 'repos/%s/milestones?state=all&per_page=100' % repo, '--jq', '.[].title').splitlines())
for k in args:
    if ms_title(k) not in have:
        gh('api', 'repos/%s/milestones' % repo, '-f', 'title=' + ms_title(k), '-f', 'description=' + mdesc[k])

sent = {}
for i in todo:
    body = body_of(i, repo)
    a = ['issue', 'create', '--title', i['title'], '--body-file', '-', '--milestone', ms_title(i['milestone'])]
    for l in i['labels']:
        a += ['--label', l]
    if i['id'] in epic_of:
        a += ['--parent', str(numbers[epic_of[i['id']]])]
    if i['blocked_by']:
        a += ['--blocked-by', ','.join(str(numbers[b]) for b in i['blocked_by'])]
    url = gh(*a, input=body)
    numbers[i['id']] = int(url.rstrip('/').split('/')[-1])
    sent[i['id']] = body
    json.dump(dict(sorted(numbers.items())), open(MAP_PATH, 'w'), indent=2)
    open(MAP_PATH, 'a').write('\n')
    print('  %s -> #%d  %s' % (i['id'], numbers[i['id']], i['title']))
    time.sleep(1)

# Bodies written before a later issue existed may still say CH-xxx; rewrite those.
for i in todo:
    body = body_of(i, repo)
    if body != sent[i['id']]:
        gh('issue', 'edit', str(numbers[i['id']]), '--body-file', '-', input=body)
        print('  updated references in #%d' % numbers[i['id']])


def order_sub_issues(epic):
    """Puts an epic's sub-issues in its children's order: the order they are picked in."""
    want = [numbers[c] for c in epic['children'] if c in numbers]
    path = 'repos/%s/issues/%d/sub_issues' % (repo, numbers[epic['id']])
    have = json.loads(gh('api', path + '?per_page=100'))
    # An issue moved here from another milestone already exists: make it a sub-issue first.
    for n in set(want) - {x['number'] for x in have}:
        sub = json.loads(gh('api', 'repos/%s/issues/%d' % (repo, n)))['id']
        gh('api', '-X', 'POST', path, '-F', 'sub_issue_id=%d' % sub, '-F', 'replace_parent=true')
        have = json.loads(gh('api', path + '?per_page=100'))
    if [x['number'] for x in have if x['number'] in want] == want:
        return
    ids = {x['number']: x['id'] for x in have}
    # The first goes to the top; each next one goes after the one before it.
    for prev, n in zip([None] + want, want):
        place = ('before_id=%d' % have[0]['id']) if prev is None else ('after_id=%d' % ids[prev])
        if prev is None and have[0]['number'] == n:
            continue
        gh('api', '-X', 'PATCH', path + '/priority', '-F', 'sub_issue_id=%d' % ids[n], '-F', place)
    print('  %s: sub-issues put in plan order' % epic['id'])


for e in epics:
    if e['id'] in numbers:
        order_sub_issues(e)
