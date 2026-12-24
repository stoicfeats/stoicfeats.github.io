(function () {
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);

  // theme: follows the system until someone picks one
  const btn = $("theme");
  const system = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => (root.dataset.theme || (system.matches ? "dark" : "light")) === "dark";
  const label = () => { btn.textContent = isDark() ? "light" : "dark"; };
  const flip = () => {
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    label();
  };
  btn.hidden = false;
  btn.addEventListener("click", flip);
  system.addEventListener("change", label);
  label();

  const form = $("prompt");
  if (!form) return;

  // flags: /#recruiter, /#engineer and /#human are links you can send
  const FLAGS = ["recruiter", "engineer", "human"];
  const picks = [...document.querySelectorAll("[data-pick]")];
  const setFlag = (f) => {
    if (f) root.dataset.flag = f; else delete root.dataset.flag;
    paint();
    history.replaceState(null, "", f ? "#" + f : location.pathname);
  };
  const paint = () => picks.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pick === root.dataset.flag)));
  picks.forEach((b) => b.addEventListener("click", () => {
    out.textContent = "";
    setFlag(root.dataset.flag === b.dataset.pick ? "" : b.dataset.pick);
  }));
  addEventListener("hashchange", () => {
    const f = location.hash.slice(1);
    if (FLAGS.includes(f)) { root.dataset.flag = f; paint(); }
  });

  const out = $("out"), cmd = $("cmd");
  const pages = JSON.parse($("index").textContent);
  const HELP = [
    "--recruiter   the 30 second version",
    "--engineer    architecture and setup",
    "--human       sport, brains, wisdom",
    "ls            list projects (or: ls posts)",
    "man <name>    open a project, post or section",
    "theme         light or dark",
    "clear         start over",
  ].join("\n");

  const find = (q) => {
    const by = (test) => pages.filter((p) => test(p.t));
    const exact = by((t) => t === q);
    if (exact.length) return exact;
    return by((t) => t.startsWith(q)).concat(by((t) => !t.startsWith(q) && t.includes(q)));
  };

  const run = (raw) => {
    const line = raw.trim().toLowerCase().replace(/^stoicfeats\s+/, "");
    const flag = line.replace(/^-+/, "");
    if (FLAGS.includes(flag)) { setFlag(flag); return ""; }
    if (line === "" || line === "clear") { setFlag(""); return ""; }
    if (flag === "help") return HELP;
    if (line === "theme") { flip(); return ""; }
    if (line === "whoami") return "a visitor. try --recruiter, --engineer or --human";
    if (line.startsWith("sudo")) return "permission denied. nice try";
    const [verb, ...rest] = line.split(/\s+/);
    if (verb === "ls") {
      const dir = (rest.join(" ") || "projects").replace(/\/$/, "");
      const list = pages.filter((p) => p.s === dir).map((p) => p.t);
      return list.length ? list.join("\n") : "ls: " + dir + ": no such directory";
    }
    const q = (["man", "open", "cat", "cd"].includes(verb) ? rest.join(" ") : line).replace(/\/$/, "");
    if (!q) return "what manual page do you want?";
    const hits = find(q);
    if (hits.length === 1 || (hits.length && hits[0].t === q)) { location.href = hits[0].u; return "opening " + hits[0].t; }
    if (hits.length) return "which one?\n" + hits.map((h) => "  " + h.t).join("\n");
    return "no manual entry for " + q + ". try help";
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    out.textContent = run(cmd.value);
    cmd.value = "";
  });
  // "/" jumps to the prompt, like searching inside man
  addEventListener("keydown", (e) => {
    if (e.key === "/" && !e.metaKey && !e.ctrlKey && document.activeElement !== cmd) { e.preventDefault(); cmd.focus(); }
  });

  form.hidden = false;
  $("flags").hidden = false;
  paint();
})();
