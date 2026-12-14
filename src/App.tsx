import { useCallback, useMemo, useState } from "react";
import { chapters, stats } from "./data";
import Reader from "./components/Reader";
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

export default function App() {
  const [open, setOpen] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<"" | "ch" | "cv">("");

  const list = useMemo(() => {
    const k = q.trim();
    if (!k) return chapters;
    return chapters.filter(
      (c) => c.title.includes(k) || c.oldTitle.includes(k) || c.id.includes(k) || c.hookLines.some((h) => h.includes(k)),
    );
  }, [q]);

  const current = chapters.find((c) => c.n === open) ?? null;
  const onClose = useCallback(() => setOpen(null), []);
  const demo = chapters[2];

  const run = async (kind: "ch" | "cv") => {
    setBusy(kind);
    try {
      if (kind === "ch") await zipChapters(chapters);
      else await zipCovers(chapters);
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-stone-200 antialiased">
      {/* 顶栏：右侧留白给平台的“下载源码”按钮 */}
      <header className="flex items-center gap-3 px-5 py-4 pr-44 md:px-10">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-400 text-lg font-black text-black">烽</div>
        <div className="leading-tight">
          <div className="font-bold text-white">烽火中的学习</div>
          <div className="text-xs text-stone-500">抗日战争三方战术演进史 · 爆点改稿工作台</div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <img
          src={chapters[2].cover}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-sm"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0b]/40 via-[#0a0a0b]/70 to-[#0a0a0b]" />
        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-10 md:px-10 md:pt-16">
          <p className="mb-4 inline-block rounded bg-amber-400 px-2.5 py-1 text-xs font-black tracking-widest text-black">
            篇一 · 山雨欲来 · 第001–026章
          </p>
          <h1 className="max-w-3xl text-4xl font-black leading-[1.15] text-white md:text-6xl">
            前三秒，
            <br />
            就得让人<span className="text-amber-400">停下来</span>。
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-300">
            26 章口播稿，全部重写了标题、开场、行文中的钩子和结尾悬念；每章配一张 1920×1080 封面——优先真实历史照片，找不到清晰素材才用 AI 写实生成。战术内容与史实口径，一字未动。
          </p>

          <dl className="mt-10 grid max-w-3xl grid-cols-2 gap-4 md:grid-cols-4">
            {[
              [stats.chapters, "章已改稿"],
              [stats.covers, "张封面"],
              [stats.hooks, "处爆点钩子"],
              [`+${stats.added.toLocaleString()}`, "字新增文字"],
            ].map(([v, l]) => (
              <div key={String(l)} className="rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                <dt className="text-3xl font-black text-white">{v}</dt>
                <dd className="mt-1 text-xs text-stone-400">{l}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => run("ch")}
              disabled={!!busy}
              className="rounded-lg bg-amber-400 px-5 py-3 text-sm font-black text-black transition hover:bg-amber-300 disabled:opacity-60"
            >
              {busy === "ch" ? "打包中…" : "导出全部新章节 .zip"}
            </button>
            <button
              onClick={() => run("cv")}
              disabled={!!busy}
              className="rounded-lg border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10 disabled:opacity-60"
            >
              {busy === "cv" ? "打包中…" : "导出全部封面 .zip"}
            </button>
            <a
              href="#chapters"
              className="rounded-lg px-5 py-3 text-sm font-bold text-stone-300 transition hover:text-white"
            >
              浏览 26 章 ↓
            </a>
          </div>
        </div>
      </section>

      {/* 怎么改的 */}
      <section className="mx-auto max-w-6xl px-5 py-14 md:px-10">
        <h2 className="text-2xl font-black text-white md:text-3xl">这次是怎么改的</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {techniques.map((t) => (
            <div key={t.tag} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
              <span className={cn("inline-block rounded px-2 py-0.5 text-xs font-black", t.color)}>{t.tag}</span>
              <h3 className="mt-3 text-lg font-bold text-white">{t.name}</h3>
              <p className="mt-2 text-sm leading-7 text-stone-400">{t.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <div className="mb-3 inline-block rounded bg-stone-700 px-2 py-0.5 text-xs font-bold text-stone-200">
              以{demo.id}为例 · 改稿前
            </div>
            <h3 className="font-bold text-stone-400">{demo.oldTitle}</h3>
            <p className="mt-4 font-serif leading-8 text-stone-500">{demo.oldOpening[0]}</p>
          </div>
          <div className="rounded-2xl border border-amber-400/40 bg-amber-400/[0.06] p-6">
            <div className="mb-3 inline-block rounded bg-amber-400 px-2 py-0.5 text-xs font-bold text-black">改稿后</div>
            <h3 className="font-bold text-white">{demo.title}</h3>
            <div className="mt-4 space-y-2 font-serif leading-8 text-amber-50">
              {demo.hookLines.map((h) => (
                <p key={h}>{h}</p>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-7 text-stone-400">
          <b className="text-stone-200">口径不变：</b>
          爆点只来自原稿与《写作规范》里已确认的事实；对日军保持侵略者立场、不赞美，对中方伤亡保持庄重，不编造引文，不新增精确到个位的数字。
        </p>
      </section>

      {/* 章节墙 */}
      <section id="chapters" className="mx-auto max-w-6xl px-5 pb-20 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-black text-white md:text-3xl">26 章 · 标题与封面</h2>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索标题或开场关键词，如：火车、碉堡、大刀"
            className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-stone-600 focus:border-amber-400 focus:outline-none md:w-96"
          />
        </div>

        {list.length === 0 && <p className="mt-10 text-stone-500">没有匹配的章节。</p>}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((c) => (
            <button
              key={c.n}
              onClick={() => setOpen(c.n)}
              className="group overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] text-left transition hover:-translate-y-1 hover:border-amber-400/60"
            >
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={c.cover}
                  alt={`${c.id}封面`}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <div className="text-xs font-bold tracking-widest text-amber-400">{c.id}</div>
                <h3 className="mt-1.5 line-clamp-2 min-h-[3rem] font-bold leading-6 text-white">{c.title}</h3>
                <p className="mt-2 line-clamp-1 text-xs text-stone-600 line-through">{c.oldTitle}</p>
                <p className="mt-3 line-clamp-2 border-l-2 border-amber-400 pl-3 font-serif text-sm leading-6 text-stone-400">
                  {c.hookLines[0]}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 文件位置 */}
      <footer className="border-t border-white/10 bg-black/40">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-10">
          <h2 className="text-xl font-black text-white">在“下载源码”里怎么找</h2>
          <p className="mt-2 text-sm text-stone-400">点击页面右上角的下载源码，解压后，本次修改与导出的内容都在 content 文件夹：</p>
          <ul className="mt-6 grid gap-3 text-sm md:grid-cols-2">
            {[
              ["content/chapters/", "改稿后的 26 章口播稿（.txt，可直接朗读）"],
              ["content/covers/", "26 张 1920×1080 封面（.jpg）"],
              ["content/修改说明.md", "逐章对照：原标题、新标题、开场钩子、中途钩子、结尾"],
              ["content/封面素材来源.md", "每张封面的素材、授权、作者；AI 生成的已明确标注"],
              ["content/original_chapters/", "改稿前的原稿存档，方便比对"],
              ["content/00_写作规范与交接说明.txt", "新增“开场与爆点写作规范”，后续章节照此执行"],
              ["tools/", "改写方案与构建脚本，可一键重新生成章节与封面"],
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
