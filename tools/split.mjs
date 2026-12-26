// One-off migration: splits the old globals-based sources into ES modules.
import fs from "node:fs";
import path from "node:path";
import { parse } from "@babel/parser";
import _traverse from "@babel/traverse";
const traverse = _traverse.default ?? _traverse;
const SRC = "/home/claude/game/react", OUT = "/home/claude/khammenpal/src";
const rd = f => fs.readFileSync(path.join(SRC, f), "utf8");
const P = (src) => parse(src, { sourceType: "module", plugins: ["jsx"] });

const decls = []; // {name, code, mod, hasJSX}
const names = n => {
  const out = [];
  const walk = p => {
    if (!p) return;
    if (p.type === "Identifier") out.push(p.name);
    else if (p.type === "ObjectPattern") p.properties.forEach(x => walk(x.value ?? x.argument));
    else if (p.type === "ArrayPattern") p.elements.forEach(walk);
    else if (p.type === "AssignmentPattern") walk(p.left);
    else if (p.type === "RestElement") walk(p.argument);
  };
  if (n.type === "FunctionDeclaration" || n.type === "ClassDeclaration") out.push(n.id.name);
  else if (n.type === "VariableDeclaration") n.declarations.forEach(d => walk(d.id));
  return out;
};
function collect(file, assign, pre = "") {
  const src = pre + rd(file);
  const ast = P(src);
  let prev = 0;
  for (const n of ast.program.body) {
    const nm = names(n);
    const slice = src.slice(prev, n.start) + "export " + src.slice(n.start, n.end);
    prev = n.end;
    if (!nm.length) { decls.push({ name: null, code: src.slice(prev - (n.end - n.start), n.end), mod: "main", stmt: true }); continue; }
    if (nm.some(x => ["useState"].includes(x)) && n.type === "VariableDeclaration" && /= React;?\s*$/.test(src.slice(n.start, n.end))) continue;
    let init = n.type === "VariableDeclaration" ? n.declarations[0].init : null;
    const mod = assign(nm[0], n, init, src);
    decls.push({ name: nm, code: slice, mod, line: src.slice(0, n.start).split("\n").length });
  }
}
collect("data.js", name => ({ SIZES: "config", FIREBASE: "config", APPCHECK_KEY: "config", ADMIN_UID: "config", VAPID_PUBLIC: "config", WORDLISTS: "data/words", EXTRA: "data/words", AR_FIX: "data/words", fixWord: "data/words" }[name]),
  'const SIZES={sm:"87.5%",md:"100%",lg:"118%"};\n');
collect("stories.js", () => "data/stories");
collect("i18n.js", () => "i18n/langs");
const CTX = new Set(["LangContext", "useT"]);
const isJsxFn = (n, init) => n.type === "FunctionDeclaration" || (init && (init.type === "ArrowFunctionExpression" || (init.type === "CallExpression" && init.callee.name === "memo")));
collect("app.jsx", (name, n, init) => {
  if (name === "App") return "App";
  if (CTX.has(name)) return "lib/ctx";
  if (name === "Sfx") return "lib/sfx";
  if (name === "ICONS" || name === "SUPPORT" || /_ICON$/.test(name)) return "lib/icons";
  if (/^use[A-Z]/.test(name)) return "hooks/" + name;
  if (/^[A-Z]/.test(name) && name !== name.toUpperCase() && isJsxFn(n, init)) return "components/" + name;
  if (name === "App") return "App";
  if (/^[A-Z_0-9]+$/.test(name) || ["ACH"].includes(name)) return "lib/consts";
  const line = null;
  return "lib/misc";
});
// game-logic block (lines 5..143 of app.jsx) -> lib/game
const GAME_END = "reducer";
let inGame = true;
const appStart = decls.findIndex(d => d.name && d.name.includes("DAILY_FROM"));
for (let i = appStart; i < decls.length; i++) {
  const d = decls[i];
  if (!d.name) continue;
  if (d.mod === "lib/misc" || d.mod === "lib/consts") { if (inGame) d.mod = "lib/game"; }
  if (d.name.includes(GAME_END)) inGame = false;
}
// map name -> module
const where = new Map();
decls.forEach(d => d.name && d.name.forEach(n => where.set(n, d.mod)));
const mods = new Map();
decls.forEach(d => { if (!d.mod || d.stmt) return; (mods.get(d.mod) ?? mods.set(d.mod, []).get(d.mod)).push(d); });
const REACT = ["useState", "useReducer", "useEffect", "useMemo", "useRef", "useCallback", "memo"];
const mainStmts = decls.filter(d => d.stmt).map(d => d.code.replace(/^export /, ""));
const report = [];
for (const [mod, list] of mods) {
  let code = list.map(d => d.code).join("\n");
  const ast = P(code.replace(/^\s*export /gm, "export "));
  let jsx = false; const used = new Set(); let usesReact = false;
  traverse(ast, {
    JSXElement() { jsx = true; }, JSXFragment() { jsx = true; },
    Program(p) { Object.keys(p.scope.globals).forEach(g => used.add(g)); },
  });
  const own = new Set(list.flatMap(d => d.name));
  const imports = new Map(); const reactNames = [];
  for (const g of used) {
    if (own.has(g)) continue;
    if (REACT.includes(g)) { reactNames.push(g); continue; }
    if (g === "React") { usesReact = true; continue; }
    const m = where.get(g);
    if (m && m !== mod) (imports.get(m) ?? imports.set(m, []).get(m)).push(g);
  }
  const ext = jsx ? ".jsx" : ".js";
  const file = path.join(OUT, mod + ext);
  const rel = m => { let r = path.relative(path.dirname(file), path.join(OUT, m)); if (!r.startsWith(".")) r = "./" + r; return r; };
  // resolve extension for imports
  const extOf = m => (mods.get(m) ? (modHasJsx.get(m) ? ".jsx" : ".js") : ".js");
  report.push({ mod, file, imports, reactNames, usesReact, code, jsx });
}
const modHasJsx = new Map(report.map(r => [r.mod, r.jsx]));
for (const r of report) {
  const rel = m => { let x = path.relative(path.dirname(r.file), path.join(OUT, m)); if (!x.startsWith(".")) x = "./" + x; return x + (modHasJsx.get(m) ? ".jsx" : ".js"); };
  let head = "";
  if (r.reactNames.length || r.usesReact) head += `import React${r.reactNames.length ? `, { ${r.reactNames.sort().join(", ")} }` : ""} from "react";\n`;
  for (const [m, ns] of [...r.imports].sort()) head += `import { ${[...new Set(ns)].sort().join(", ")} } from "${rel(m)}";\n`;
  fs.mkdirSync(path.dirname(r.file), { recursive: true });
  let code = r.code;
  if (r.mod === "App") code = code.replace(/^\s*export function App/m, "export default function App");
  fs.writeFileSync(r.file, head + (head ? "\n" : "") + code.trim() + "\n");
}
fs.writeFileSync(path.join(OUT, "_main_stmts.txt"), mainStmts.join("\n"));
console.log(report.map(r => r.mod).join("\n"));
