import log from "../content/chapters.json";

const rawNew = import.meta.glob("/content/chapters/*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const rawOld = import.meta.glob("/content/original_chapters/*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const coverUrls = import.meta.glob("/src/assets/covers/*.jpg", {
  query: "?url",
  import: "default",
  eager: true,
}) as Record<string, string>;

export type Kind = "hook" | "mid" | "end" | "heading" | "text";

export interface Para {
  text: string;
  kind: Kind;
}

export interface Chapter {
  n: number;
  id: string;
  title: string;
  oldTitle: string;
  meta: string;
  paras: Para[];
  oldOpening: string[];
  hookLines: string[];
  midCount: number;
  cover: string;
  file: string;
  coverFile: string;
  chars: number;
  oldChars: number;
  raw: string;
}

interface LogItem {
  n: number;
  old: string;
  new: string;
  hook: string[];
  ins: string[];
  end: string;
  file: string;
  chars: number;
  old_chars: number;
}

const byNum = (map: Record<string, string>) => {
  const out: Record<number, string> = {};
  for (const [k, v] of Object.entries(map)) {
    const m = k.match(/第(\d{3})章/);
    if (m) out[Number(m[1])] = v;
  }
  return out;
};

const newText = byNum(rawNew);
const oldText = byNum(rawOld);
const covers = byNum(coverUrls);

const splitParas = (t: string) =>
  t
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

const isHeading = (s: string) => /^[一二三四五六七八九十]+、/.test(s);

export const chapters: Chapter[] = (log as LogItem[]).map((l) => {
  const ps = splitParas(newText[l.n]);
  const oldPs = splitParas(oldText[l.n] ?? "");
  const hookSet = new Set(l.hook);
  const midSet = new Set(l.ins);
  const paras: Para[] = ps.slice(2).map((text) => {
    let kind: Kind = "text";
    if (hookSet.has(text)) kind = "hook";
    else if (midSet.has(text)) kind = "mid";
    else if (text === l.end) kind = "end";
    else if (isHeading(text)) kind = "heading";
    return { text, kind };
  });
  return {
    n: l.n,
    id: `第${String(l.n).padStart(3, "0")}章`,
    title: l.new,
    oldTitle: l.old,
    meta: ps[1] ?? "",
    paras,
    oldOpening: oldPs.slice(2, 5),
    hookLines: l.hook,
    midCount: l.ins.length,
    cover: covers[l.n],
    file: l.file,
    coverFile: `第${String(l.n).padStart(3, "0")}章_封面.jpg`,
    chars: l.chars,
    oldChars: l.old_chars,
    raw: newText[l.n],
  };
});

export const stats = {
  chapters: chapters.length,
  covers: chapters.filter((c) => c.cover).length,
  hooks: chapters.reduce((a, c) => a + c.hookLines.length + c.midCount + 1, 0),
  added: chapters.reduce((a, c) => a + (c.chars - c.oldChars), 0),
};
