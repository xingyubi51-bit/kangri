#!/usr/bin/env python3
"""生成 content/修改说明.md 与 content/封面素材来源.md（依赖 content/chapters.json 与 tools/cover_sources_*.json）。"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
log = json.load(open(os.path.join(ROOT, 'content', 'chapters.json'), encoding='utf-8'))
src = {}
for fn in ('cover_sources_a.json', 'cover_sources_b.json'):
    src.update(json.load(open(os.path.join(ROOT, 'tools', fn), encoding='utf-8')))

import importlib.util
spec = importlib.util.spec_from_file_location('mc', os.path.join(ROOT, 'tools', 'make_covers.py'))
mc = importlib.util.module_from_spec(spec); spec.loader.exec_module(mc)
COVER = mc.C

AI = {8: '东北义勇军', 9: '东北抗日游击队', 14: '中央苏区反“围剿”', 15: '第五次“围剿”碉堡线', 21: '德式整军', 22: '国军作战计划', 24: '绥远抗战'}
AI_NOTE = {8: '1932年东北义勇军（高粱地、老套筒、大刀）', 9: '1930年代东北雪原游击队（乌拉草靴、棉衣）', 14: '1930年代江西山地红军行军（运动战）',
           15: '1934年江西碉堡与公路', 21: '1936年头戴德式钢盔的国军官兵与德国顾问', 22: '1937年南京参谋本部作战室', 24: '1936年冬绥远草原行军'}

md = ['# 本次修改说明（开场爆点 · 标题 · 封面）', '',
      '> 对象：篇一《山雨欲来》第001–026章。原稿存档在 `content/original_chapters/`，新稿在 `content/chapters/`，封面在 `content/covers/`。',
      '> 可在网页右上角“下载源码”里，直接在 `content/` 目录下看到全部章节与封面。', '',
      '## 改写原则', '',
      '1. **前三句抓人**：每章开头用“反常识的细节 / 惊人的数字 / 悬而未决的问题”开场，不再先交代“这一章我们讲……”。',
      '2. **标题带爆点，但只用已核实的事实**：标题里的数字与细节，均出自原稿或《写作规范》里已确认的口径（如“调整师计划六十个，实际约二十个”）。',
      '3. **行文中途“再勾一次”**：在各小节的开头，加入一两句短钩子，让观众在长段战术叙述中不掉线。',
      '4. **结尾留悬念**：把原来程式化的“下一章我们……”改成带具体画面和问题的悬念。',
      '5. **口径不变**：对日军保持“侵略者”立场，不赞美；对中方伤亡保持庄重；不编造引文、不新增精确到个位的数字。', '',
      '## 逐章对照', '']
for l in log:
    n = l['n']
    c = COVER[n]
    md += [f'### 第{n:03d}章', '',
           f'- **原标题**：{l["old"]}',
           f'- **新标题**：{l["new"]}',
           f'- **封面文字**：{c[0]} / {c[1]}　（副题：{c[2]}）',
           f'- **文件**：`content/chapters/{l["file"]}`　封面：`content/covers/第{n:03d}章_封面.jpg`',
           '- **开场钩子（前几秒）**：']
    md += [f'  > {h}' for h in l['hook']]
    md += [f'- **中途钩子（{len(l["ins"])}处）**：']
    md += [f'  - {t}' for t in l['ins']]
    md += [f'- **新结尾悬念**：{l["end"]}', '']
open(os.path.join(ROOT, 'content', '修改说明.md'), 'w', encoding='utf-8').write('\n'.join(md))

# 来源
rows = ['# 封面素材来源与授权', '',
        '封面选图原则：**优先真实历史照片 / 真实地点实拍**（来自 Wikimedia Commons，公有领域或 CC 授权，标题文字为后期合成）；找不到清晰、相关的真实照片时，才使用 AI 生成的“写实纪实风格”图片，并在下表明确标注。', '',
        '| 章节 | 类型 | 素材 | 授权 | 作者 / 来源 |', '|---|---|---|---|---|']
def row(n, key):
    m = src[key]
    page = m['page']
    art = (m['artist'] or '—').replace('|', '/').replace('\n', ' ')[:70]
    return f'| 第{n:03d}章 | 真实照片 | [{m["file"][5:]}]({page}) ({m["w"]}×{m["h"]}) | {m["license"]} | {art} |'
for n in range(1, 27):
    if n == 1:
        for k, nm in (('01a', '日军'), ('01b', '国军'), ('01c', '红军')):
            rows.append(row(n, k).replace('真实照片', f'真实照片（{nm}）'))
    elif n in AI:
        rows.append(f'| 第{n:03d}章 | **AI 生成**（写实） | {AI_NOTE[n]} | 本项目生成 | 无合适的清晰真实照片，故用 AI 补足 |')
    else:
        rows.append(row(n, f'{n:02d}'))
rows += ['', '> 说明：使用 CC BY / CC BY-SA 素材的封面（第006、017、018、026章），已在此处署名并给出原始页面链接；其余为公有领域或 CC0。',
         '> 第012章使用的是同一场战役中的吴淞炮台战后照片；第020章使用的是1933年山海关日军照片，用于表现“华北被日军逼近”。',
         '> 封面为 1920×1080（16:9），由 `tools/make_covers.py` 合成（统一调色、压暗、叠加标题）。']
open(os.path.join(ROOT, 'content', '封面素材来源.md'), 'w', encoding='utf-8').write('\n'.join(rows) + '\n')
print('docs ok')
