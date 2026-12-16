import { useEffect, useRef, useState } from "react";
import { chapters, type Chapter, type Kind, type Side } from "../data";
import CoverFallback from "./CoverFallback";
import { saveImage, saveText } from "../download";
import { cn } from "../utils/cn";

const kindStyle: Record<Kind, string> = {
  hook: "border-l-4 border-amber-400 bg-amber-400/10 pl-5 pr-4 py-3 rounded-r-lg text-amber-50",
  mid: "border-l-4 border-rose-500 bg-rose-500/10 pl-5 pr-4 py-3 rounded-r-lg text-rose-50",
  end: "border-l-4 border-sky-400 bg-sky-400/10 pl-5 pr-4 py-3 rounded-r-lg text-sky-50",
  heading: "mt-10 text-2xl font-black tracking-wide text-white",
  text: "text-stone-300",
  shift: "pl-5 pr-4 py-3 rounded-r-lg border-l-4 text-stone-100",
};

const sideStyle: Record<Side, { box: string; tag: string; name: string }> = {
  jp: { box: "border-rose-500 bg-rose-500/[0.07]", tag: "bg-rose-500 text-white", name: "日军" },
  kmt: { box: "border-sky-400 bg-sky-400/[0.07]", tag: "bg-sky-400 text-black", name: "中国军队" },
  pla: { box: "border-emerald-400 bg-emerald-400/[0.07]", tag: "bg-emerald-400 text-black", name: "八路军" },
};

const kindLabel: Partial<Record<Kind, { text: string; cls: string }>> = {
  hook: { text: "开场钩子 · 前几秒", cls: "bg-amber-400 text-black" },
  mid: { text: "再勾一次", cls: "bg-rose-500 text-white" },
  end: { text: "结尾悬念", cls: "bg-sky-400 text-black" },
};

const isShiftHeading = (s: string) => /^[一二三四五六七八九十]+、转变/.test(s);

export default function Reader({
  chapter,
  onClose,
  onNav,
}: {
  chapter: Chapter;
  onClose: () => void;
  onNav: (n: number) => void;
}) {
  const [tab, setTab] = useState<"read" | "compare">("read");
  const [mark, setMark] = useState(true);
  const scroller = useRef<HTMLDivElement>(null);
  const idx = chapters.findIndex((c) => c.n === chapter.n);
  const prev = chapters[idx - 1];
  const next = chapters[idx + 1];

  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
    setTab("read");
  }, [chapter.n]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && prev) onNav(prev.n);
      if (e.key === "ArrowRight" && next) onNav(next.n);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [prev, next, onClose, onNav]);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div
        ref={scroller}
        className="absolute inset-x-0 bottom-0 top-0 mx-auto flex max-w-4xl flex-col overflow-y-auto bg-[#0e0e10] shadow-2xl md:top-6 md:rounded-t-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-white/10 bg-[#0e0e10]/95 px-4 py-3 backdrop-blur md:px-6">
          <button
            disabled={!prev}
            onClick={() => prev && onNav(prev.n)}
            className="rounded-md border border-white/15 px-3 py-1.5 text-sm text-stone-300 transition hover:bg-white/10 disabled:opacity-30"
          >
            ← 上一章
          </button>
          <button
            disabled={!next}
            onClick={() => next && onNav(next.n)}
            className="rounded-md border border-white/15 px-3 py-1.5 text-sm text-stone-300 transition hover:bg-white/10 disabled:opacity-30"
          >
            下一章 →
          </button>
          <span className="ml-2 hidden text-sm text-stone-500 sm:inline">{chapter.id}</span>
          <button
            onClick={onClose}
            className="ml-auto rounded-md bg-white/10 px-3 py-1.5 text-sm text-white transition hover:bg-white/20"
          >
            关闭 Esc
          </button>
        </div>

        <div className="relative">
          {chapter.cover ? (
            <>
              <img src={chapter.cover} alt={`${chapter.id}封面`} className="aspect-video w-full object-cover" />
              <div className="absolute bottom-3 right-3 flex gap-2">
                <button
                  onClick={() => saveImage(chapter.cover!, chapter.coverFile)}
                  className="rounded-md bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-black"
                >
                  下载封面
                </button>
              </div>
            </>
          ) : (
            <CoverFallback chapter={chapter} />
          )}
        </div>

        <div className="px-5 pb-24 pt-8 md:px-10">
          <div className="text-sm font-bold tracking-widest text-amber-400">{chapter.id}</div>
          <h1 className="mt-2 text-3xl font-black leading-tight text-white md:text-4xl">{chapter.title}</h1>
          {chapter.oldTitle ? (
            <p className="mt-3 text-sm text-stone-500">
              <span className="mr-2 rounded bg-white/5 px-1.5 py-0.5 text-xs text-stone-400">原标题</span>
              <span className="line-through decoration-stone-600">{chapter.oldTitle}</span>
            </p>
          ) : (
            <p className="mt-3 text-xs">
              <span className="rounded bg-amber-400 px-1.5 py-0.5 font-black text-black">{chapter.n >= 113 ? "篇四" : chapter.n >= 81 ? "篇三" : "篇二"} · 新写</span>
              <span className="ml-2 text-stone-500">约 {chapter.chars.toLocaleString()} 字</span>
            </p>
          )}
          <p className="mt-4 text-sm text-stone-400">{chapter.meta}</p>

          <div className="mt-6 flex flex-wrap items-center gap-2 border-y border-white/10 py-3">
            {(
              (chapter.isNew
                ? ([["read", "全文"]] as const)
                : ([
                    ["read", "新稿全文"],
                    ["compare", "前三秒对比"],
                  ] as const))
            ).map(([k, label]: readonly [string, string]) => (
              <button
                key={k}
                onClick={() => setTab(k as "read" | "compare")}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-semibold transition",
                  tab === k ? "bg-amber-400 text-black" : "bg-white/5 text-stone-300 hover:bg-white/10",
                )}
              >
                {label}
              </button>
            ))}
            {tab === "read" && (
              <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm text-stone-400">
                <input
                  type="checkbox"
                  checked={mark}
                  onChange={(e) => setMark(e.target.checked)}
                  className="h-4 w-4 accent-amber-400"
                />
                标注钩子与转变
              </label>
            )}
            <button
              onClick={() => saveText(chapter.raw, chapter.file)}
              className={cn(
                "rounded-full border border-white/15 px-4 py-1.5 text-sm text-stone-200 transition hover:bg-white/10",
                tab !== "read" && "ml-auto",
              )}
            >
              下载本章 .txt
            </button>
          </div>

          {tab === "read" ? (
            <>
              {chapter.isNew && chapter.shifts.length > 0 && <ShiftCard chapter={chapter} />}
              <article className="mt-8 space-y-5 font-serif text-[17px] leading-9">
                {chapter.paras.map((p, i) => {
                  const prevKind = chapter.paras[i - 1]?.kind;
                  const showLabel = mark && kindLabel[p.kind] && prevKind !== p.kind;
                  const lab = kindLabel[p.kind];
                  const isShift = p.kind === "shift";
                  const ss = isShift && p.side ? sideStyle[p.side] : null;
                  return (
                    <div key={i}>
                      {showLabel && lab && (
                        <span className={cn("mb-2 inline-block rounded px-2 py-0.5 font-sans text-xs font-bold", lab.cls)}>
                          {lab.text}
                        </span>
                      )}
                      {mark && ss && p.sideStart && (
                        <span className={cn("mb-2 inline-block rounded px-2 py-0.5 font-sans text-xs font-bold", ss.tag)}>
                          {ss.name}的转变
                        </span>
                      )}
                      <p
                        className={cn(
                          p.kind === "heading"
                            ? cn(kindStyle.heading, mark && isShiftHeading(p.text) && "text-amber-300")
                            : mark
                              ? isShift
                                ? cn(kindStyle.shift, ss ? ss.box : "border-stone-600")
                                : kindStyle[p.kind]
                              : "text-stone-300",
                        )}
                      >
                        {p.text}
                      </p>
                    </div>
                  );
                })}
              </article>
            </>
          ) : (
            <Compare chapter={chapter} />
          )}
        </div>
      </div>
    </div>
  );
}

function Compare({ chapter }: { chapter: Chapter }) {
  return (
    <div className="mt-8 grid gap-6 md:grid-cols-2">
      <section>
        <div className="mb-3 inline-block rounded bg-stone-700 px-2 py-0.5 text-xs font-bold text-stone-200">改稿前 · 原开头</div>
        <h3 className="mb-3 text-lg font-bold text-stone-400">{chapter.oldTitle}</h3>
        <div className="space-y-4 rounded-xl border border-white/10 bg-white/[0.02] p-5 font-serif leading-8 text-stone-400">
          {chapter.oldOpening.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        </div>
      </section>
      <section>
        <div className="mb-3 inline-block rounded bg-amber-400 px-2 py-0.5 text-xs font-bold text-black">改稿后 · 新开头</div>
        <h3 className="mb-3 text-lg font-bold text-white">{chapter.title}</h3>
        <div className="space-y-4 rounded-xl border border-amber-400/40 bg-amber-400/[0.06] p-5 font-serif leading-8 text-amber-50">
          {chapter.hookLines.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        </div>
      </section>
    </div>
  );
}

function ShiftCard({ chapter }: { chapter: Chapter }) {
  return (
    <section className="mt-8 rounded-2xl border border-amber-400/30 bg-amber-400/[0.04] p-5">
      <div className="flex items-center gap-2">
        <span className="rounded bg-amber-400 px-2 py-0.5 text-xs font-black text-black">转变速览</span>
        <span className="text-xs text-stone-500">对手的状态变了，各方怎么变</span>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {chapter.shifts.map((s) => (
          <div key={s.side} className={cn("rounded-xl border-l-4 p-4", sideStyle[s.side].box)}>
            <div className={cn("mb-2 inline-block rounded px-2 py-0.5 text-xs font-bold", sideStyle[s.side].tag)}>{s.label}</div>
            <p className="line-clamp-6 font-serif text-sm leading-7 text-stone-300">{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
