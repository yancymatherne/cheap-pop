"""Render Design-canvas .dc.html artboards into standalone static HTML (default state)."""
import json, os, re, subprocess, sys
from html import escape
from html.parser import HTMLParser

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}


class Node:
    def __init__(self, tag, attrs=None, parent=None):
        self.tag, self.attrs, self.parent, self.children = tag, attrs or [], parent, []


class TreeBuilder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.root = Node('#root')
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs, self.cur)
        self.cur.children.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        self.cur.children.append(Node(tag, attrs, self.cur))

    def handle_endtag(self, tag):
        n = self.cur
        while n is not self.root and n.tag != tag:
            n = n.parent
        if n is not self.root:
            self.cur = n.parent

    def handle_data(self, data):
        self.cur.children.append(data)

    def handle_entityref(self, name):
        self.cur.children.append('&%s;' % name)

    def handle_charref(self, name):
        self.cur.children.append('&#%s;' % name)


def lookup(path, ctx):
    path = path.strip()
    if path in ('true', 'false'):
        return path == 'true'
    if re.fullmatch(r'-?\d+(\.\d+)?', path):
        return float(path)
    cur = ctx
    for part in path.split('.'):
        if isinstance(cur, dict) and part in cur:
            cur = cur[part]
        else:
            return None
    return cur


HOLE = re.compile(r'\{\{\s*([^}]+?)\s*\}\}')


def interp(text, ctx, esc=True):
    def sub(m):
        v = lookup(m.group(1), ctx)
        if v is None or isinstance(v, (dict, list)):
            return ''
        if isinstance(v, bool):
            v = 'true' if v else 'false'
        elif isinstance(v, float) and v.is_integer():
            v = int(v)
        return escape(str(v), quote=False) if esc else str(v)
    return HOLE.sub(sub, text)


def render(node, ctx, out, head):
    if isinstance(node, str):
        out.append(interp(node, ctx))
        return
    t = node.tag
    a = dict(node.attrs)
    if t == 'sc-for':
        items = lookup(HOLE.search(a.get('list', '')).group(1), ctx) or []
        name = a.get('as', 'item')
        for i, it in enumerate(items):
            c = dict(ctx); c[name] = it; c['$index'] = i
            for ch in node.children:
                render(ch, c, out, head)
        return
    if t == 'sc-if':
        if lookup(HOLE.search(a.get('value', '')).group(1), ctx):
            for ch in node.children:
                render(ch, ctx, out, head)
        return
    if t == 'helmet':
        for ch in node.children:
            render(ch, ctx, head, head)
        return
    if t == 'x-dc':
        for ch in node.children:
            render(ch, ctx, out, head)
        return
    if t == 'script' and ('src' in a and a['src'].endswith('support.js') or 'data-dc-script' in a):
        return
    attrs = []
    for k, v in node.attrs:
        if k.startswith('on') or k.startswith('hint-'):
            continue
        if k == 'href' and v and v.endswith('.dc.html'):
            v = v[:-len('.dc.html')] + '.html'
        attrs.append(' %s' % k if v is None else ' %s="%s"' % (k, interp(v, ctx).replace('"', '&quot;')))
    out.append('<%s%s>' % (t, ''.join(attrs)))
    if t in VOID:
        return
    for ch in node.children:
        render(ch, ctx, out, head)
    out.append('</%s>' % t)


def render_vals(src):
    m = re.search(r'<script type="text/x-dc" data-dc-script[^>]*>(.*?)</script>', src, re.S)
    js = ("class DCLogic{constructor(p){this.props=p||{};this.state={}}setState(x){Object.assign(this.state,x)}forceUpdate(){}}\n"
          + m.group(1) + "\nconst c=new Component({});if(c.componentDidMount)c.componentDidMount();"
          "process.stdout.write(JSON.stringify(c.renderVals(),(k,v)=>typeof v==='function'?undefined:v));")
    return json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)


def convert(path, out_dir):
    src = open(path, encoding='utf-8').read()
    ctx = render_vals(src)
    tb = TreeBuilder(); tb.feed(src)
    title = re.search(r'<title>(.*?)</title>', src).group(1)
    lang = re.search(r'<html lang="([^"]+)"', src)
    body_node = next(n for n in tb.root.children if isinstance(n, Node) and n.tag == 'html')
    body_node = next(n for n in body_node.children if isinstance(n, Node) and n.tag == 'body')
    head, out = [], []
    for ch in body_node.children:
        render(ch, ctx, out, head)
    html = ('<!doctype html>\n<html lang="%s">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>%s</title>\n%s\n</head>\n<body>\n%s\n</body>\n</html>\n'
            % (lang.group(1) if lang else 'en', title, ''.join(head).strip(), ''.join(out).strip()))
    name = os.path.basename(path)[:-len('.dc.html')] + '.html'
    open(os.path.join(out_dir, name), 'w', encoding='utf-8').write(html)
    return name


if __name__ == '__main__':
    src_dir, out_dir = sys.argv[1], sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    for f in sorted(os.listdir(src_dir)):
        if f.endswith('.dc.html'):
            print(convert(os.path.join(src_dir, f), out_dir))
