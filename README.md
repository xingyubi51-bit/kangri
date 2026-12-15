## 烽火中的学习 · 抗日战争三方战术演进史

* `content/chapters/`：口播稿。第001–026章为篇一改稿版；**第027–058章为篇二新写**（卢沟桥 → 平津 → 南口 → 平型关 → 洛川会议 → 阳明堡 → 忻口 → 娘子关与太原 → 三大战略区 → 淞沪会战：由来、八一三、日军登陆、罗店、宝山与蕴藻浜、大场、四行仓库、空战与海军、金山卫登陆、总评 → 吴福线与锡澄线、日军越过“制令线”、南京保卫战上下、南京大屠杀）
* `content/转变追踪表.md`：篇二每章“三方转变”对照（对手状态 → 我方改变 → 代价与回应）
* `content/00_写作规范与交接说明.txt`：写作规范；第八节“开场与爆点”，**第十节“转变写作规则”**（第027章起每章必须有“转变”小节）
* `content/outline/`：七篇大纲；下一章：第059章《临汾、风陵渡与黄河晋陕防线》
* `content/covers/`：第001–058章封面已配齐（1920×1080）；真实照片优先（仍为 AI 写实图的共 10 章：008、009、014、015、022、031、036、038、056、057），均已在 `content/封面素材来源.md` 标注
* `content/修改说明.md`、`content/封面素材来源.md`、`content/original_chapters/`：篇一改稿对照、素材来源与原稿
* `tools/`：改写方案与封面脚本（`make_covers.py` 已含第001–058章文字配置与裁切设置）
* `src/`：浏览与导出用的网页（`npm run build` 生成单文件 `dist/index.html`）；篇二章节直接从 `content/chapters/*.txt` 解析，“转变”小节会按日军/中国军队/八路军三栏配色。

* 第054–058章封面所需的工具：`tools/commons_search.py`、`tools/commons_cat.py`、`tools/commons_prefix.py`（检索 Wikimedia Commons 高清素材）；字体 `fonts/NotoSansSC-Black.otf` 与素材 `raw/NN.jpg` 不入库。
