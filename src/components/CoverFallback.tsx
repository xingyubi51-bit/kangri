import type { Chapter } from "../data";
import { cn } from "../utils/cn";

/** 新章节暂无封面图时，用字体排版生成的占位封面（16:9）。 */
export default function CoverFallback({ chapter, className }: { chapter: Chapter; className?: string }) {
  const [main, sub] = chapter.title.split(/[：:]/);
  return (
    <div
      className={cn(
        "relative flex aspect-video w-full flex-col justify-end overflow-hidden bg-[#111114] p-5 md:p-8",
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 85% 10%, rgba(251,191,36,0.22), transparent 55%), radial-gradient(ellipse at 0% 100%, rgba(244,63,94,0.18), transparent 50%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "repeating-linear-gradient(135deg, #fff 0, #fff 1px, transparent 1px, transparent 14px)",
        }}
      />
      <div className="absolute right-4 top-1 select-none font-black leading-none text-white/[0.07] text-[7rem] md:text-[10rem]">
        {String(chapter.n).padStart(3, "0")}
      </div>
      <span className="relative mb-3 w-fit rounded bg-amber-400 px-2 py-0.5 text-[11px] font-black tracking-widest text-black">
        第{String(chapter.n).padStart(3, "0")}章｜烽火中的学习
      </span>
      <div className="relative line-clamp-3 text-lg font-black leading-tight text-white md:text-2xl">{main}</div>
      {sub && <div className="relative mt-1 line-clamp-2 text-sm font-bold leading-snug text-amber-300 md:text-base">{sub}</div>}
    </div>
  );
}
