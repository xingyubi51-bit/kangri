import type { Chapter } from "./data";

export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function saveText(text: string, name: string) {
  saveBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), name);
}

export async function saveImage(url: string, name: string) {
  const blob = await (await fetch(url)).blob();
  saveBlob(blob, name);
}

export async function zipChapters(list: Chapter[]) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const dir = zip.folder("chapters")!;
  list.forEach((c) => dir.file(c.file, c.raw));
  saveBlob(await zip.generateAsync({ type: "blob" }), "烽火中的学习_全部章节.zip");
}

export async function zipCovers(list: Chapter[]) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const dir = zip.folder("covers")!;
  for (const c of list) {
    if (!c.cover) continue;
    const blob = await (await fetch(c.cover)).blob();
    dir.file(c.coverFile, blob);
  }
  saveBlob(await zip.generateAsync({ type: "blob" }), "烽火中的学习_篇一_封面(1920x1080).zip");
}
