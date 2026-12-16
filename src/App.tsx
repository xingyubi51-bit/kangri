import { useCallback, useMemo, useState } from "react";
import { chapters, part1, part2, stats, type Chapter } from "./data";
import Reader from "./components/Reader";
import CoverFallback from "./components/CoverFallback";
import { zipChapters, zipCovers } from "./download";
import { cn } from "./utils/cn";

const techniques = [
  {
    tag: "01",
    name: "开场钩子",
    desc: "前三句就抛出反常识的细节、惊人的对比或没有答案的问题，不再用“这一章我们来讲”开头。",
    color: "bg-amber-400 text-black",
  },
  {
    tag: "02",
    name: "标题爆点",
    desc: "“主句＋副句”结构：主句给最反常识的事实，副句交代主题。数字只用已核实的口径。",
    color: "bg-rose-500 text-white",
  },
  {
    tag: "03",
    name: "中途再勾一次",
    desc: "在各小节开头插入一两句短钩子：一个对比、一个悬念、一句“记住这个数字”。",
    color: "bg-sky-400 text-black",
  },
  {
    tag: "04",
    name: "结尾悬念",
    desc: "把程式化的“下一章我们……”，改成具体画面加具体问题，推着观众点下一集。",
    color: "bg-emerald-400 text-black",
  },
];

const shiftRule = [
  {
    step: "看",
    name: "对手现在是什么状态",
    desc: "兵力分散还是集中？有没有空中和炮火？补给线多长？侧翼薄不薄？上一仗之后，士气与判断变成了什么样？",
  },
  {
    step: "变",
    name: "我方于是改了什么",
    desc: "不是“变强了”，而是“针对性地改了”：打法、时间、地形、编成、目标选择，哪一项变了，为什么变。",
  },
  {
    step: "价",
    name: "改的代价与对手的回应",
    desc: "放弃了什么？付出了什么？对手看见这个变化之后，又怎样回应？下一章接着写这一环。",
  },
];

function Card({ c, onOpen }: { c: Chapter; onOpen: (n: number) => void }) {
  return (
    <button
      onClick={() => onOpen(c.n)}
      className="group overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] text-left transition hover:-translate-y-1 hover:border-amber-400/60"
    >
      <div className="relative aspect-video overflow-hidden">
        {c.cover ? (
          <img
            src={c.cover}
            alt={`${c.id}封面`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <CoverFallback chapter={c} className="transition duration-500 group-hover:scale-105" />
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400">
          {c.id}
          {c.isNew && <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-black">新写</span>}
        </div>
        <h3 className="mt-1.5 line-clamp-2 min-h-[3rem] font-bold leading-6 text-white">{c.title}</h3>
        {c.oldTitle && <p className="mt-2 line-clamp-1 text-xs text-stone-600 line-through">{c.oldTitle}</p>}
        <p className="mt-3 line-clamp-2 border-l-2 border-amber-400 pl-3 font-serif text-sm leading-6 text-stone-400">
          {c.hookLines[0]}
        </p>
      </div>
    </button>
  );
}

export default function App() {
  const [open, setOpen] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<"" | "ch" | "cv">("");

  const match = useCallback(
    (list: Chapter[]) => {
      const k = q.trim();
      if (!k) return list;
      return list.filter(
        (c) =>
          c.title.includes(k) ||
          c.oldTitle.includes(k) ||
          c.id.includes(k) ||
          c.hookLines.some((h) => h.includes(k)) ||
          c.shifts.some((s) => s.text.includes(k)),
      );
    },
    [q],
  );
  const list2 = useMemo(() => match(part2), [match]);
  const list1 = useMemo(() => match(part1), [match]);

  const current = chapters.find((c) => c.n === open) ?? null;
  const onClose = useCallback(() => setOpen(null), []);
  const demo = part2[part2.length - 1] ?? part1[2];
  const heroCover = part1[2]?.cover;

  const run = async (kind: "ch" | "cv") => {
    setBusy(kind);
    try {
      if (kind === "ch") await zipChapters(chapters);
      else await zipCovers(chapters);
    } finally {
      setBusy("");
    }
  };

  const lastNo = part2.length ? part2[part2.length - 1].n : 26;
  const nextNo = lastNo + 1;

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-stone-200 antialiased">
      {/* 顶栏：右侧留白给平台的“下载源码”按钮 */}
      <header className="flex items-center gap-3 px-5 py-4 pr-44 md:px-10">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-400 text-lg font-black text-black">烽</div>
        <div className="leading-tight">
          <div className="font-bold text-white">烽火中的学习</div>
          <div className="text-xs text-stone-500">抗日战争三方战术演进史 · 写作与改稿工作台</div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        {heroCover && (
          <img
            src={heroCover}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-sm"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0b]/40 via-[#0a0a0b]/70 to-[#0a0a0b]" />
        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-10 md:px-10 md:pt-16">
          <p className="mb-4 inline-block rounded bg-amber-400 px-2.5 py-1 text-xs font-black tracking-widest text-black">
            篇二 · 篇三 · 篇四 · 已写至第{String(lastNo).padStart(3, "0")}章
          </p>
          <h1 className="max-w-3xl text-4xl font-black leading-[1.15] text-white md:text-6xl">
            对手一变，
            <br />
            <span className="text-amber-400">打法</span>就得跟着变。
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-300">
            从第027章起，接着篇一往下写：卢沟桥、平津、南口、平型关、洛川、阳明堡、三大战略区、上海八一三、罗店、南京、华北平原、山东黄河防线、晋察冀反围攻、神头岭与响堂铺、台儿庄、徐州突围、兰封、花园口决堤、武汉会战与长江要塞、广州失守、八路军敌后与平原游击战、新四军、山东纵队、日军“治安肃正”、国军游击战、篇二总评、点线占领与军区制……每一章都有专门的“转变”小节，写清楚日军、国民革命军、八路军，面对对手不同的状态、不同的战术环境，各自改了什么、放弃了什么、付出了什么。
          </p>

          <dl className="mt-10 grid max-w-3xl grid-cols-2 gap-4 md:grid-cols-4">
            {[
              [stats.newChapters, "章新写（篇二）"],
              [`${(stats.newChars / 10000).toFixed(1)}万`, "字新增正文"],
              [stats.shiftBlocks, "组“转变”对照"],
              [stats.chapters, "章，累计"],
            ].map(([v, l]) => (
              <div key={String(l)} className="rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                <dt className="text-3xl font-black text-white">{v}</dt>
                <dd className="mt-1 text-xs text-stone-400">{l}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#part2"
              className="rounded-lg bg-amber-400 px-5 py-3 text-sm font-black text-black transition hover:bg-amber-300"
            >
              读篇二新章 ↓
            </a>
            <button
              onClick={() => run("ch")}
              disabled={!!busy}
              className="rounded-lg border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10 disabled:opacity-60"
            >
              {busy === "ch" ? "打包中…" : "导出全部章节 .zip"}
            </button>
            <button
              onClick={() => run("cv")}
              disabled={!!busy}
              className="rounded-lg border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10 disabled:opacity-60"
            >
              {busy === "cv" ? "打包中…" : "导出已有封面 .zip"}
            </button>
          </div>
        </div>
      </section>

      {/* 转变法则 */}
      <section className="mx-auto max-w-6xl px-5 py-14 md:px-10">
        <h2 className="text-2xl font-black text-white md:text-3xl">本篇的写作主线：每一场仗里，各方的“转变”</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-stone-400">
          战术史不是“谁越来越强”，而是“谁在对手变化之后，改得更对、也改得更疼”。所以每章专设一节“转变”，按下面三步写，并分日军、中国军队、八路军三栏对照；同一场战役内部，也要写前期、中期、后期的转变。
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {shiftRule.map((s) => (
            <div key={s.step} className="relative rounded-xl border border-white/10 bg-white/[0.03] p-5">
              <span className="absolute -top-3 left-5 flex h-7 w-7 items-center justify-center rounded bg-amber-400 text-sm font-black text-black">
                {s.step}
              </span>
              <h3 className="mt-2 text-lg font-bold text-white">{s.name}</h3>
              <p className="mt-2 text-sm leading-7 text-stone-400">{s.desc}</p>
            </div>
          ))}
        </div>

        {demo?.shifts.length > 0 && (
          <div className="mt-10 rounded-2xl border border-amber-400/30 bg-amber-400/[0.04] p-5 md:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-amber-400 px-2 py-0.5 text-xs font-black text-black">示例</span>
              <button onClick={() => setOpen(demo.n)} className="text-sm font-bold text-white underline-offset-4 hover:underline">
                {demo.id} · {demo.title}
              </button>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {demo.shifts.map((s) => (
                <div
                  key={s.side}
                  className={cn(
                    "rounded-xl border-l-4 p-4",
                    s.side === "jp" && "border-rose-500 bg-rose-500/[0.07]",
                    s.side === "kmt" && "border-sky-400 bg-sky-400/[0.07]",
                    s.side === "pla" && "border-emerald-400 bg-emerald-400/[0.07]",
                  )}
                >
                  <div
                    className={cn(
                      "mb-2 inline-block rounded px-2 py-0.5 text-xs font-bold",
                      s.side === "jp" && "bg-rose-500 text-white",
                      s.side === "kmt" && "bg-sky-400 text-black",
                      s.side === "pla" && "bg-emerald-400 text-black",
                    )}
                  >
                    {s.label}
                  </div>
                  <p className="line-clamp-6 font-serif text-sm leading-7 text-stone-300">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-7 text-stone-400">
          <b className="text-stone-200">口径不变：</b>
          对日军写技术改进、不赞美、不改变“侵略者”立场；对中方伤亡保持庄重；八路军写创造性也写代价；国民革命军写事实与制度原因，不替其粉饰；不编造引文，数字一律用“约”和“各方统计存在差异”。
        </p>
      </section>

      {/* 搜索 */}
      <section className="mx-auto max-w-6xl px-5 md:px-10">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索标题、开场或“转变”里的关键词，如：夜战、迂回、机场、铁路"
          className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-stone-600 focus:border-amber-400 focus:outline-none"
        />
      </section>

      {/* 篇二 */}
      <section id="part2" className="mx-auto max-w-6xl px-5 pb-16 pt-12 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-2xl font-black text-white md:text-3xl">
            篇二至篇五（开篇） <span className="ml-1 text-base font-bold text-stone-500">第027—144章（已写 {part2.length} 章；篇二至第080章，篇三第081—112章，篇四第113—142章，篇五自第143章起）</span>
          </h2>
          <span className="text-xs text-stone-500">下一章：第{String(nextNo).padStart(3, "0")}章</span>
        </div>
        {list2.length === 0 && <p className="mt-10 text-stone-500">没有匹配的章节。</p>}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list2.map((c) => (
            <Card key={c.n} c={c} onOpen={setOpen} />
          ))}
        </div>
      </section>

      {/* 怎么改的（篇一） */}
      <section className="mx-auto max-w-6xl border-t border-white/10 px-5 py-14 md:px-10">
        <h2 className="text-2xl font-black text-white md:text-3xl">篇一的改稿方法（第001–026章）</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {techniques.map((t) => (
            <div key={t.tag} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
              <span className={cn("inline-block rounded px-2 py-0.5 text-xs font-black", t.color)}>{t.tag}</span>
              <h3 className="mt-3 text-lg font-bold text-white">{t.name}</h3>
              <p className="mt-2 text-sm leading-7 text-stone-400">{t.desc}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-stone-500">篇二的每一章，都已按这四条直接写成带钩子的版本。</p>
      </section>

      {/* 篇一章节墙 */}
      <section id="chapters" className="mx-auto max-w-6xl px-5 pb-20 md:px-10">
        <h2 className="text-2xl font-black text-white md:text-3xl">
          篇一 · 山雨欲来 <span className="ml-1 text-base font-bold text-stone-500">第001—026章 · 标题与封面</span>
        </h2>
        {list1.length === 0 && <p className="mt-10 text-stone-500">没有匹配的章节。</p>}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list1.map((c) => (
            <Card key={c.n} c={c} onOpen={setOpen} />
          ))}
        </div>
      </section>

      {/* 文件位置 */}
      <footer className="border-t border-white/10 bg-black/40">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-10">
          <h2 className="text-xl font-black text-white">在“下载源码”里怎么找</h2>
          <p className="mt-2 text-sm text-stone-400">点击页面右上角的下载源码，解压后，所有稿件都在 content 文件夹：</p>
          <ul className="mt-6 grid gap-3 text-sm md:grid-cols-2">
            {[
              ["content/chapters/", `全部章节口播稿（.txt）：第001–026章改稿版 + 第027–${String(lastNo).padStart(3, "0")}章新写`],
              ["content/转变追踪表.md", "篇二每章“三方转变”对照：对手状态 → 我方改变 → 代价与回应"],
              ["content/00_写作规范与交接说明.txt", "已更新进度，并新增第十节“转变”写作规则"],
              ["content/outline/", "七篇大纲，下一章从第" + String(nextNo).padStart(3, "0") + "章接着写"],
              ["content/covers/", "第001–144章封面全部配齐（真实照片优先，AI 图已在来源表标注）"],
              ["content/修改说明.md · 封面素材来源.md", "篇一改稿对照与素材授权"],
              ["tools/make_covers.py", "封面合成脚本，含第001–144章文字与裁切配置"],
            ].map(([p, d]) => (
              <li key={p} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <code className="text-amber-300">{p}</code>
                <div className="mt-1 text-stone-400">{d}</div>
              </li>
            ))}
          </ul>
        </div>
      </footer>

      {current && <Reader chapter={current} onClose={onClose} onNav={setOpen} />}
    </div>
  );
}
