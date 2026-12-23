import { readFileSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync(file, "utf8");
const code =
  read("dist/engine.js").replace(/^export /gm, "") +
  "\n" +
  read("dist/app.js").replace(/^import .*$/gm, "");
writeFileSync(
  "dist/StageCue.html",
  read("index.html").replace("/* inline */", () => code),
);
