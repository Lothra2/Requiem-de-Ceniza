#!/usr/bin/env python3
# circulos.py: archivos que se importan en redondo y uno hereda una clase del otro. Según cuál cargue primero, la clase todavía no existe y la tierra no arma («Cannot access 'X' before initialization»). Tiene que decir 0.
import re, os, collections
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src'); root = os.path.normpath(root); C = {}
def deps(f):
    if f in C: return C[f]
    s = open(f).read(); out = []
    for m in re.finditer(r"^(?:import|export)\s+(?!type\b)[^;]*?from\s+'(\.[^']+)'|^import\s+'(\.[^']+)'", s, re.M):
        q = os.path.normpath(os.path.join(os.path.dirname(f), m.group(1) or m.group(2))); st = m.group(0); b = re.search(r"\{([^}]*)\}", st)
        if b and all(x.strip().startswith('type ') for x in b.group(1).split(',') if x.strip()) and not re.match(r"import\s+\w", st): continue  # (solo tipos: al cargar no existe)
        for e in ('.ts', '/index.ts', ''):
            if os.path.isfile(q + e): out.append(q + e); break
    C[f] = out; return out
cl, he = {}, []
for d, _, fs in os.walk(root):
    for f in fs:
        if not f.endswith('.ts'): continue
        p = d + '/' + f; s = open(p).read()
        for m in re.finditer(r"class (\w+)(?: extends (\w+))?", s):
            cl.setdefault(m.group(1), p)
            if m.group(2): he.append((p, m.group(2)))
def camino(a, b):
    q = collections.deque([a]); pre = {a: None}
    while q:
        x = q.popleft()
        if x == b and a != b:
            o = []
            while x: o.append(os.path.relpath(x, root)); x = pre[x]
            return o[::-1]
        for d in deps(x):
            if d not in pre: pre[d] = x; q.append(d)
n = 0
for p, b in sorted(set(he)):
    if b in cl and cl[b] != p and cl[b] in deps(p):
        c = camino(cl[b], p)
        if c: n += 1; print(b, ':', ' -> '.join(c))
# y el que al cargar escribe en algo que trae de un archivo que lo trae a él (`GUARDIAS.berserker = ...` arriba de todo): el 2 de enero rompió el banco de todos y esto decía 0
AL = {}
def alcanza(a):
    if a in AL: return AL[a]
    v, q = {a}, collections.deque([a])
    while q:
        for d in deps(q.popleft()):
            if d not in v: v.add(d); q.append(d)
    AL[a] = v; return v
for d, _, fs in os.walk(root + '/mundo3d'):
    for f in fs:
        if not f.endswith('.ts'): continue
        p = d + '/' + f; s = open(p).read()
        for m in re.finditer(r"^import\s+(?!type\b)[^;{]*\{([^}]*)\}\s*from\s+'(\.[^']+)'", s, re.M):
            q = os.path.normpath(os.path.join(os.path.dirname(p), m.group(2))) + '.ts'
            if not os.path.isfile(q): continue
            for x in m.group(1).split(','):
                x = x.strip()
                if not x or x.startswith('type '): continue
                nom = x.split(' as ')[-1].strip()
                if re.search(r"^(?:/\*.*?\*/\s*)*(?:Object\.assign\(\s*)?" + re.escape(nom) + r"(?:\.|\[)", s, re.M) and p in alcanza(q): n += 1; print(nom, 'se escribe al cargar', os.path.relpath(p, root), 'y', os.path.relpath(q, root), 'lo trae a él:', ' -> '.join(camino(q, p) or []))
print('círculos que rompen:', n); raise SystemExit(1 if n else 0)
