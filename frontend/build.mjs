// Builds src/index.ts into ../custom_components/heizplan/www/heizplan-card.js
// (one minified ES2022 module, committed: the Marketplace installs sources).
// `--check` fails if the committed bundle differs from a fresh build.
import { build } from "esbuild";
import { readFileSync } from "node:fs";

const OUT = "../custom_components/heizplan/www/heizplan-card.js";
const manifest = JSON.parse(readFileSync("../custom_components/heizplan/manifest.json", "utf8"));
const check = process.argv.includes("--check");

const result = await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  legalComments: "none",
  charset: "utf8",
  write: !check,
  outfile: OUT,
  define: { __CARD_VERSION__: JSON.stringify(manifest.version) },
  banner: { js: `/* heizplan-card ${manifest.version} – built from frontend/, do not edit */` },
});

if (check) {
  const built = result.outputFiles[0].text;
  const committed = readFileSync(OUT, "utf8");
  if (built !== committed) {
    console.error(`${OUT} is outdated: run "npm run build" and commit the result.`);
    process.exit(1);
  }
  console.log("bundle is up to date");
}
