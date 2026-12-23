"""Runs the whole experiment: before and after on three pages, then planted faults (rounds 1 and 2).
Safe to start again: finished steps are skipped.

  chain.py <work> <skill> <older skill>             round 1: before, plain, skill
  chain.py <work> <skill> <older skill> --round-2   round 2: the same, on new pages
  chain.py <work> <skill> <older skill> --round-3 [--pages inbox]
                                                    round 3: before, plain, older skill, skill. No planted faults.
  chain.py <work> <skill> <older skill> --round-4   round 4: the same, on new pages
  chain.py <work> <skill> <skill> --round-5         round 5: before, plain, skill. No AI judges: the owner picks (pick.py)
"""
import json, pathlib, random, re, shutil, subprocess, sys, threading
from concurrent.futures import ThreadPoolExecutor
work, new, old = (pathlib.Path(x).resolve() for x in sys.argv[1:4])
rnd = 5 if "--round-5" in sys.argv else 4 if "--round-4" in sys.argv else 3 if "--round-3" in sys.argv else 2 if "--round-2" in sys.argv else 1
here = pathlib.Path(__file__).resolve().parent
# Who is who. Kept outside the work folder, where a judge could open it.
secret = work.with_name(work.name + "-key") / "order.json"; secret.parent.mkdir(parents=True, exist_ok=True)
order = json.loads(secret.read_text()) if secret.exists() else {}
lock = threading.Lock()

def version(folder): return re.search(r'version: "([\d.]+)"', (folder / "SKILL.md").read_text(encoding="utf-8")).group(1)
if rnd == 5: arms = {"plain": None, version(new): new}; code = dict(zip(arms, "kt"))
elif rnd >= 3:  # one skill folder per version; a session's own folder has a letter, not the name of its version
    arms = {"plain": None, version(old): old, version(new): new}
    code = dict(zip(arms, "kmt"))
    if len(arms) != 3: sys.exit("the two skill folders hold the same version")
else:
    arms = {"plain": None, "skill": new}; code = {v: v for v in arms}
order["arms"] = code; secret.write_text(json.dumps(order, indent=1))

def session(name, prompt, src=None, skill=None, budget="8"):
    if (work / name / "session.json").exists():
        return
    if (work / name).exists():
        shutil.move(work / name, work / f"{name}.stopped{random.randrange(9999)}")
    cmd = [sys.executable, "-X", "utf8", str(here / "run.py"), str(work), name, str(here / "prompts" / prompt), "--budget", budget]
    cmd += ["--from", str(src)] if src else []
    cmd += ["--skill", str(skill)] if skill else []
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")
    print(r.stdout.strip() or r.stderr[-300:], flush=True)

def ended(names):  # a session cut short is not a result
    for n in names:
        f = work / n / "session.json"
        s = json.loads(f.read_text(encoding="utf-8"))["ended"] if f.exists() else "nothing"
        if s != "success": sys.exit(f"{n} ended with {s}: look at its log before going on")

def shuffled(name, items):
    with lock:
        if name not in order:
            items = list(items); random.SystemRandom().shuffle(items); order[name] = items; secret.write_text(json.dumps(order, indent=1))
        return order[name]

pages = {1: ["bakery", "team", "clinic"], 2: ["library", "energy", "docs"], 3: ["inbox", "ferry", "recipe"], 4: ["invoices", "claim", "exhibition"], 5: ["rota", "guesthouse", "reading"]}[rnd]
order["pages"] = pages; secret.write_text(json.dumps(order, indent=1))
session("created", {1: "create.md", 2: "create-2.md", 3: "create-3.md", 4: "create-4.md", 5: "create-5.md"}[rnd], budget="12")
if not all((work / "created" / p / "index.html").exists() for p in pages):
    sys.exit("the pages were not built")
ended(["created"])
if "--pages" in sys.argv: pages = sys.argv[sys.argv.index("--pages") + 1].split(",")
with ThreadPoolExecutor(3) as pool:
    jobs = {1: [("plant", "plant.md", work / "created/clinic", None)], 2: [("plant", "plant-hard.md", work / "created/energy", None)], 3: [], 4: [], 5: []}[rnd]
    for p in pages:
        for v, skill in arms.items():
            jobs.append((f"{p}-{code[v]}", "improve-skill.md" if skill else "improve-plain.md", work / "created" / p, skill, "16" if rnd >= 3 else "8"))
    list(pool.map(lambda j: session(*j), jobs))
ended([j[0] for j in jobs])

judge = []
for p in pages:
    for v in arms:  # nothing in a page may say which arm made it
        t = (work / f"{p}-{code[v]}/index.html").read_text(encoding="utf-8")
        if re.search(r"(?i)production.?pass|scan\.mjs|layout-scan|claude", t): sys.exit(f"{p}, {v}: the page names the skill or the model")
    for n in (1, 2) if rnd < 5 else ():
        name = f"{p}-judge{n}"; src = work / "in" / name
        for letter, v in zip("ABCD", shuffled(name, ["before", *arms])):
            f = work / ("created/" + p if v == "before" else f"{p}-{code[v]}") / "index.html"
            (src / letter).mkdir(parents=True, exist_ok=True); shutil.copy(f, src / letter / "index.html")
        judge.append((name, "judge-4.md" if rnd >= 3 else "judge.md", src))
finders = []
if (work / "plant/faulty/index.html").exists():
    src = work / "in/faulty"; src.mkdir(parents=True, exist_ok=True); shutil.copy(work / "plant/faulty/index.html", src / "index.html")
    finders = [("find-plain", "find-plain.md", src), ("find-new", "find-skill.md", src, new), ("find-old", "find-skill.md", src, old)]
with ThreadPoolExecutor(3) as pool:
    list(pool.map(lambda j: session(*j), finders + judge))
ended([j[0] for j in finders + judge])

def clean(t):  # take out what shows how a report was made
    t = re.sub(r"(?im)^.*(production.?pass|\bskill\b|layout-scan|state-scan|contrast-scan|wiring-snapshot|rubric|ledger|[\w-]+\.md\b).*$", "", t)
    return re.sub(r"\n{3,}", "\n\n", t)
if finders and all((work / f[0] / "report.md").exists() for f in finders):
    src = work / "in/score"; src.mkdir(parents=True, exist_ok=True); shutil.copy(work / "plant/key.json", src / "key.json")
    for n, who in zip("123", shuffled("score", [f[0] for f in finders])):
        (src / f"report-{n}.md").write_text(clean((work / who / "report.md").read_text(encoding="utf-8")), encoding="utf-8")
    session("score", "score.md", src, budget="4")
print("done", flush=True)
