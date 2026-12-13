// The fingerprint (sha256) of every file the site serves as immutable (_headers: /js/*, /css/*). Used by
// scripts/bump.mjs (to write tests/versions.json) and tests/versions.js (to check it).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export function empremtes(root) {
  const res = {};
  const recorre = (d) => {
    for (const f of fs.readdirSync(path.join(root, d), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const r = `${d}/${f.name}`;
      if (f.isDirectory()) recorre(r);
      else if (/\.(js|css)$/.test(f.name)) res[r] = crypto.createHash("sha256").update(fs.readFileSync(path.join(root, r))).digest("hex").slice(0, 16);
    }
  };
  for (const d of ["js", "css"]) recorre(d);
  return res;
}
