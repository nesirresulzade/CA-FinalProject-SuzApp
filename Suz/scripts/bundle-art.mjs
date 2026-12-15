import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";

// Keep the SVG sources editable and package the XML offline for SvgXml on all platforms.
const groups = ["icons", "illustrations"];
await mkdir("src/generated", { recursive: true });
for (const group of groups) {
  const dir = "assets/" + group;
  const entries = [];
  if (group === "icons")
    entries.push(["wing", await readFile("assets/wing.svg", "utf8")]);
  for (const file of (await readdir(dir)).sort()) {
    if (!file.endsWith(".svg")) continue;
    const xml = await readFile(dir + "/" + file, "utf8");
    entries.push([file.slice(0, -4), xml]);
  }
  await writeFile(
    "src/generated/" + group + ".ts",
    "export default " +
      JSON.stringify(Object.fromEntries(entries), null, 2) +
      " as const;\n",
  );
}
