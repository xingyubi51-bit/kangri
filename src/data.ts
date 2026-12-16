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

export type Kind = "hook" | "mid" | "end" | "heading" | "text" | "shift";
export type Side = "jp" | "kmt" | "pla";

export interface Para {
  text: string;
  kind: Kind;
  side?: Side;
  /** 是否为“转变”小节里某一方的开头段 */
  sideStart?: boolean;
}

export interface ShiftSummary {
  side: Side;
  label: string;
  text: string;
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
  cover?: string;
  /** 1 = 篇一（改稿），2 = 篇二（新写） */
  part: 1 | 2;
  isNew: boolean;
  shifts: ShiftSummary[];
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

const oldChapters: Chapter[] = (log as LogItem[]).map((l) => {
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
    part: 1,
    isNew: false,
    shifts: [],
    file: l.file,
    coverFile: `第${String(l.n).padStart(3, "0")}章_封面.jpg`,
    chars: l.chars,
    oldChars: l.old_chars,
    raw: newText[l.n],
  };
});

/* ───────── 篇二：新写章节（第027章起），直接从 content/chapters/*.txt 解析 ───────── */

const SIDE_LABEL: Record<Side, string> = { jp: "日军", kmt: "中国军队", pla: "八路军" };

const detectSide = (s: string): Side | null => {
  const m =
    s.match(/^(?:先说|再说|最后说)(日军|国民革命军|中国军队|国军|八路军|新四军|东北抗联|抗联)/) ??
    s.match(/^(日军|国民革命军|中国军队|国军|八路军|新四军|东北抗联|抗联)(?:这边|这一边)/);
  if (!m) return null;
  return m[1] === "日军" ? "jp" : ["八路军", "新四军", "东北抗联", "抗联"].includes(m[1]) ? "pla" : "kmt";
};

const parseNew = (n: number, raw: string): Chapter => {
  const ps = splitParas(raw);
  const title = ps[0].replace(/^第\d+章\s*/, "");
  const meta = ps[1] ?? "";
  const body = ps.slice(2);

  // 开场钩子：标题之后连续的短句（≤40 字，最多 6 句）
  let hookN = 0;
  while (hookN < Math.min(6, body.length) && body[hookN].length <= 40 && !isHeading(body[hookN])) hookN++;

  const paras: Para[] = [];
  let inShift = false;
  let curSide: Side | undefined;
  let afterHeading = false;
  body.forEach((text, i) => {
    if (i < hookN) {
      paras.push({ text, kind: "hook" });
      return;
    }
    if (isHeading(text)) {
      inShift = /^[一二三四五六七八九十]+、转变/.test(text);
      curSide = undefined;
      afterHeading = true;
      paras.push({ text, kind: "heading" });
      return;
    }
    if (i === body.length - 1) {
      paras.push({ text, kind: "end" });
      return;
    }
    if (inShift) {
      const s = detectSide(text);
      if (s) curSide = s;
      paras.push({ text, kind: "shift", side: curSide, sideStart: !!s });
      afterHeading = false;
      return;
    }
    if (afterHeading && text.length <= 80) {
      paras.push({ text, kind: "mid" });
    } else {
      paras.push({ text, kind: "text" });
    }
    afterHeading = false;
  });

  // 转变速览：每一方取第一段较长的正文
  const shifts: ShiftSummary[] = [];
  (["jp", "kmt", "pla"] as Side[]).forEach((side) => {
    const first = paras.find((p) => p.kind === "shift" && p.side === side && p.text.length > 30);
    if (first) shifts.push({ side, label: SIDE_LABEL[side], text: first.text });
  });

  const id = `第${String(n).padStart(3, "0")}章`;
  return {
    n,
    id,
    title,
    oldTitle: "",
    meta,
    paras,
    oldOpening: [],
    hookLines: paras.filter((p) => p.kind === "hook").map((p) => p.text),
    midCount: paras.filter((p) => p.kind === "mid").length,
    cover: covers[n],
    part: 2,
    isNew: true,
    shifts,
    file: Object.keys(rawNew).find((k) => k.includes(id))!.split("/").pop()!,
    coverFile: `${id}_封面.jpg`,
    chars: raw.replace(/\s/g, "").length,
    oldChars: 0,
    raw,
  };
};

const oldNums = new Set(oldChapters.map((c) => c.n));
const newChapters: Chapter[] = Object.keys(newText)
  .map(Number)
  .filter((n) => !oldNums.has(n))
  .sort((a, b) => a - b)
  .map((n) => parseNew(n, newText[n]));

export const chapters: Chapter[] = [...oldChapters, ...newChapters];
export const part1 = oldChapters;
export const part2 = newChapters;

export const stats = {
  chapters: chapters.length,
  covers: chapters.filter((c) => c.cover).length,
  hooks: oldChapters.reduce((a, c) => a + c.hookLines.length + c.midCount + 1, 0),
  added: oldChapters.reduce((a, c) => a + (c.chars - c.oldChars), 0),
  newChapters: newChapters.length,
  newChars: newChapters.reduce((a, c) => a + c.chars, 0),
  shiftBlocks: newChapters.reduce((a, c) => a + c.shifts.length, 0),
};
