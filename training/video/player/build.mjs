// Bundle the interactive player page into dist/player (index.html + player.js + vo/*.mp3).
import { build } from "esbuild";
import { cpSync, mkdirSync, readdirSync, copyFileSync } from "node:fs";

const out = "dist/player";
mkdirSync(`${out}/vo`, { recursive: true });
await build({
  entryPoints: ["player/index.tsx"],
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  outfile: `${out}/player.js`,
  loader: { ".json": "json" },
  define: { "process.env.NODE_ENV": '"production"' },
  jsx: "automatic",
  logLevel: "warning",
});
for (const f of readdirSync("public/vo")) if (f.endsWith(".mp3")) copyFileSync(`public/vo/${f}`, `${out}/vo/${f}`);
cpSync("player/index.html", `${out}/index.html`);
cpSync("public/shots", `${out}/shots`, { recursive: true });
console.log("built", out);
