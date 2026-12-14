#!/usr/bin/env python3
"""把 tools/spec*.py 里的“爆点改写方案”应用到 content/original_chapters/ 的原稿上，
输出 content/chapters/（新章节）与 content/修改说明.md（逐章对照）。
用法：python3 tools/build_chapters.py
"""
import glob, os, re, sys, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from spec1 import S as S1
from spec2 import S as S2
from spec3 import S as S3

SPEC = {}
for s in (S1, S2, S3):
    SPEC.update(s)

ORI = os.path.join(ROOT, 'content', 'original_chapters')
OUT = os.path.join(ROOT, 'content', 'chapters')
os.makedirs(OUT, exist_ok=True)
for f in glob.glob(os.path.join(OUT, '*.txt')):
    os.remove(f)

def safe(name):
    return re.sub(r'[\\/:*?"<>|“”"]', '', name).replace(' ', '')

log = []
problems = []
for n in sorted(SPEC):
    sp = SPEC[n]
    src = glob.glob(os.path.join(ORI, f'第{n:03d}章_*.txt'))[0]
    ps = [p.strip() for p in open(src, encoding='utf-8').read().split('\n') if p.strip()]
    old_title = ps[0].split(' ', 1)[1]
    meta = ps[1]
    body = ps[2:]  # 原始正文段落（下标从 2 起与原稿一致）
    # 下标换算：body[i-2] == ps[i]
    drop = set(sp['drop'])
    ins_map = {}  # 原稿下标 -> [插入文本]
    for prefix, text in sp['ins']:
        idx = next((i for i in range(2, len(ps)) if ps[i].startswith(prefix)), None)
        if idx is None:
            problems.append(f'第{n:03d}章 找不到插入点：{prefix}')
            continue
        ins_map.setdefault(idx, []).append(text)
    out = [f'第{n:03d}章 {sp["title"]}', meta]
    out += sp['hook']
    for i in range(2, len(ps) - 1):
        if i in drop:
            continue
        out.append(ps[i])
        out += ins_map.get(i, [])
    # 最后一段：用新的“结尾悬念”替换
    out.append(sp['end'])
    # 写出：标题、元信息、空行、正文（每段之间空一行）
    text = out[0] + '\n' + out[1] + '\n\n' + '\n\n'.join(out[2:]) + '\n'
    fn = f'第{n:03d}章_{safe(sp["title"])}.txt'
    open(os.path.join(OUT, fn), 'w', encoding='utf-8').write(text)
    log.append(dict(n=n, old=old_title, new=sp['title'], hook=sp['hook'], ins=[t for _, t in sp['ins']], end=sp['end'],
                    chars=len(text.replace('\n', '')), old_chars=len(open(src, encoding='utf-8').read().replace('\n', '')), file=fn))

if problems:
    print('\n'.join(problems)); sys.exit(1)

json.dump(log, open(os.path.join(ROOT, 'content', 'chapters.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('built', len(log), 'chapters;', sum(l['chars'] for l in log) - sum(l['old_chars'] for l in log), 'chars added')
