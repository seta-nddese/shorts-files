// 試し絵をまとめて出す：node gstills.mjs 出力フォルダ 倍率 組ID "名前|コマ|props(JSON)" ...
import { bundle } from "@remotion/bundler"; import { selectComposition, renderStill, openBrowser } from "@remotion/renderer"; import path from "path"; import fs from "fs";
const [out, scale, id, ...jobs] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const url = await bundle({ entryPoint: path.resolve("src/index.ts"), onProgress: () => {} });
const opt = { chromiumOptions: { gl: "angle" }, timeoutInMilliseconds: 400000, logLevel: "error" };
const N = Math.min(+(process.env.N || 3), jobs.length); let k = 0;
await Promise.all(Array.from({ length: N }, async () => {
  const br = await openBrowser("chrome", { chromiumOptions: { gl: "angle" }, logLevel: "error" });
  while (k < jobs.length) { const [n, fr, pr] = jobs[k++].split("|"); const inputProps = pr ? JSON.parse(pr) : {}; const t0 = Date.now();
    try { const c = await selectComposition({ serveUrl: url, id, inputProps, puppeteerInstance: br, ...opt }); await renderStill({ composition: c, serveUrl: url, output: `${out}/${n}.png`, frame: +fr, inputProps, scale: +scale, puppeteerInstance: br, ...opt }); console.log(n, ((Date.now() - t0) / 1000).toFixed(1)); } catch (e) { console.log(n, "失敗", String(e.message).slice(0, 300)); } }
  await br.close({ silent: true });
}));
process.exit(0);
