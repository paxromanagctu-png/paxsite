// Checks that page definitions and their views agree:
//  - every literal content key a view reads (c["..."]) is defined
//  - every group anchor exists as an id="..." in the view
//  - keys are unique and follow <slug>.<group>.<field>
//  - every registered page has a view and a definition
// Run: npm run check:content
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const defsDir = join(root, "lib/content/definitions");
const viewsDir = join(root, "components/content-views");

// Definitions import each other without extensions; load each file on its own.
async function loadDefinition(file) {
  const src = readFileSync(join(defsDir, file), "utf8");
  const url = "data:text/javascript;base64," + Buffer.from(src).toString("base64");
  return (await import(url)).default;
}

const viewIndex = readFileSync(join(viewsDir, "index.js"), "utf8");
// Parses lines like:  history: { main: HistoryView, share: HistoryShareView },
const registered = [...viewIndex.matchAll(/["']?([\w-]+)["']?\s*:\s*\{([^}]*)\}/g)].map((m) => ({
  slug: m[1],
  views: Object.fromEntries([...m[2].matchAll(/(\w+)\s*:\s*(\w+View)/g)].map((v) => [v[1], v[2]])),
}));

let failures = 0;
const fail = (msg) => {
  failures++;
  console.error("  ✗ " + msg);
};

const defFiles = readdirSync(defsDir).filter((f) => f.endsWith(".js") && f !== "index.js");
const definitions = {};
for (const file of defFiles) {
  const def = await loadDefinition(file);
  definitions[def.slug] = def;
}

for (const { slug, views } of registered) {
  console.log(`• ${slug}`);
  const def = definitions[slug];
  if (!def) {
    fail(`no definition for "${slug}"`);
    continue;
  }
  const sources = Object.fromEntries(Object.entries(views).map(([id, file]) => [id, readFileSync(join(viewsDir, `${file}.jsx`), "utf8")]));
  const src = Object.values(sources).join("\n");
  if (!views.main) fail(`"${slug}" has no main view`);
  for (const v of def.views || []) if (!views[v.id]) fail(`definition lists view "${v.id}" but no component is registered for it`);
  const keys = def.groups.flatMap((g) => g.fields.map((f) => f.key));

  const seen = new Set();
  for (const key of keys) {
    if (seen.has(key)) fail(`duplicate key ${key}`);
    seen.add(key);
    if (!key.startsWith(`${slug}.`) || key.split(".").length !== 3) fail(`key ${key} should be ${slug}.<group>.<field>`);
  }

  for (const m of src.matchAll(/c\[\s*"([^"]+)"\s*\]/g)) {
    if (!seen.has(m[1])) fail(`view reads undefined key ${m[1]}`);
  }

  const hasId = (viewId, anchor) => {
    const src = sources[viewId] || "";
    if (new RegExp(`id=["']${anchor}["']`).test(src)) return true;
    // Sections rendered in a loop: id={`section-${n}`} covers "section-1", "section-2"...
    const cut = anchor.lastIndexOf("-");
    return cut > 0 && src.includes("id={`" + anchor.slice(0, cut + 1) + "${");
  };
  for (const group of def.groups) {
    const viewId = group.view || "main";
    if (!views[viewId]) fail(`group ${group.id} targets unknown view "${viewId}"`);
    if (group.anchor && !hasId(viewId, group.anchor)) fail(`anchor "${group.anchor}" (group ${group.id}) not found in ${views[viewId]}`);
    for (const field of group.fields) {
      if (field.anchor && !hasId(viewId, field.anchor)) fail(`anchor "${field.anchor}" (${field.key}) not found in ${views[viewId]}`);
    }
  }

  for (const field of def.groups.flatMap((g) => g.fields)) {
    if (field.default === undefined) fail(`${field.key} has no default`);
    if (field.type !== "image" && field.type !== "images" && field.maxLength && field.default.length > field.maxLength) {
      fail(`${field.key} default is longer than its maxLength`);
    }
  }
}

if (failures) {
  console.error(`\n${failures} problem${failures === 1 ? "" : "s"} found.`);
  process.exit(1);
}
console.log("\nAll content definitions and views agree.");
