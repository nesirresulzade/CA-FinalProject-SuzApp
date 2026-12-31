import { build } from "esbuild";
import { mkdir, writeFile } from "node:fs/promises";
const { outputFiles } = await build({
  entryPoints: ["src/features/cabin/scene.ts"],
  bundle: true,
  write: false,
  minify: true,
  format: "iife",
  target: "es2020",
  legalComments: "eof",
});
const html =
  '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>*{margin:0}html,body,canvas{width:100%;height:100%;overflow:hidden;display:block;touch-action:none;background:#102f38}p{color:white;font:16px sans-serif;padding:24px}</style></head><body><script>' +
  outputFiles[0].text.replace(/<\/script/gi, "<\\/script") +
  "</script></body></html>";
await mkdir("src/generated", { recursive: true });
await writeFile(
  "src/generated/cabin.ts",
  "export default " + JSON.stringify(html) + ";\n",
);
