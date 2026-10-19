// Runs the UI-suite checks in the real Construct 3 editor (headless Chromium via c3cli), in
// worker mode and in DOM mode, against the .c3addon builds in each repo's dist/ folder.
//
// Setup once: npm install, then npx playwright install chromium.
// Run: npm run build in the four addon repos, then npm run test:editor [-- --headed]
// Needs a network connection (the editor is editor.construct.net). Runs logged out.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { C3Editor } from "@skymen75/c3cli";
import { makeProject } from "./makeProject.mjs";
import { runSuite } from "./suite.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const addonsRoot = path.resolve(here, "../../.."); // the folder holding the four addon repos
const work = path.join(os.tmpdir(), "uiforge-editor-tests");
const headed = process.argv.includes("--headed");

// The newest .c3addon of each addon, by the version in its repo's version.js.
const ADDONS = [
  ["uiforge", "salmanshh_uiforge"],
  ["UI Director", "salmanshh_uidirector"],
  ["buttonkit", "salmanshh_buttonkit"],
  ["virtual_cursor", "salmanshh_virtual_cursor"],
];
const addonsDir = path.join(work, "addons");
fs.rmSync(addonsDir, { recursive: true, force: true });
fs.mkdirSync(addonsDir, { recursive: true });
for (const [repo, id] of ADDONS) {
  const version = fs.readFileSync(path.join(addonsRoot, repo, "version.js"), "utf8").match(/"([\d.]+)"/)?.[1];
  const file = path.join(addonsRoot, repo, "dist", `${id}-${version}.c3addon`);
  if (!fs.existsSync(file)) {
    console.error(`missing ${file}: run npm run build in ${repo}`);
    process.exit(4);
  }
  fs.copyFileSync(file, path.join(addonsDir, path.basename(file)));
}

let failed = false;
const editor = await C3Editor.launch({ sharedSession: false, headed });
try {
  const blank = path.join(work, "blank");
  if (!fs.existsSync(path.join(blank, "project.c3proj"))) {
    fs.rmSync(blank, { recursive: true, force: true });
    const created = await editor.create(blank, { name: "UISuiteTest" });
    await created.close();
  }
  const spritePng = path.join(here, "fixtures", "sprite.png");
  for (const dom of [false, true]) {
    const project = makeProject(blank, path.join(work, dom ? "suite-dom" : "suite"), { dom, spritePng });
    const shots = path.join(work, dom ? "shots-dom" : "shots");
    fs.mkdirSync(shots, { recursive: true });
    const { results, errors, runtimeIn } = await runSuite(editor, project, addonsDir, shots);
    console.log(`\n== runtime in ${runtimeIn}`);
    for (const r of results) console.log(r.join("  "));
    const passed = results.filter((r) => r[0] === "ok  ").length;
    console.log(`${passed}/${results.length} passed; runtime errors: ${errors.length}`);
    if (errors.length) console.log(errors.slice(0, 10).join("\n"));
    if (passed !== results.length || errors.length) {
      failed = true;
      console.log(`failure screenshots: ${shots}`);
    }
  }
} finally {
  await editor.close();
}
process.exit(failed ? 1 : 0);
