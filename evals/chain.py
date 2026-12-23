"""Runs the whole experiment: before and after on three pages, then planted faults. Safe to start again: finished steps are skipped."""
import json, pathlib, random, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
work, new, old = (pathlib.Path(x).resolve() for x in sys.argv[1:4])
round2 = "--round-2" in sys.argv
here = pathlib.Path(__file__).resolve().parent
secret = work / "order.json"
order = json.loads(secret.read_text()) if secret.exists() else {}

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

def shuffled(name, items):
    if name not in order:
        items = list(items); random.SystemRandom().shuffle(items); order[name] = items; secret.write_text(json.dumps(order, indent=1))
    return order[name]

pages = ["library", "energy", "docs"] if round2 else ["bakery", "team", "clinic"]
session("created", "create-2.md" if round2 else "create.md", budget="12")
if not all((work / "created" / p / "index.html").exists() for p in pages):
    sys.exit("the pages were not built")
with ThreadPoolExecutor(3) as pool:
    jobs = [("plant", "plant-hard.md", work / "created/energy", None) if round2 else ("plant", "plant.md", work / "created/clinic", None)]
    for p in pages:
        jobs += [(f"{p}-plain", "improve-plain.md", work / "created" / p, None), (f"{p}-skill", "improve-skill.md", work / "created" / p, new)]
    list(pool.map(lambda j: session(*j), jobs))

judge = []
for p in pages:
    for n in (1, 2):
        name = f"{p}-judge{n}"; src = work / "in" / name
        for letter, v in zip("ABC", shuffled(name, ["before", "plain", "skill"])):
            f = work / ("created/" + p if v == "before" else f"{p}-{v}") / "index.html"
            (src / letter).mkdir(parents=True, exist_ok=True); shutil.copy(f, src / letter / "index.html")
        judge.append((name, "judge.md", src))
finders = []
if (work / "plant/faulty/index.html").exists():
    src = work / "in/faulty"; src.mkdir(parents=True, exist_ok=True); shutil.copy(work / "plant/faulty/index.html", src / "index.html")
    finders = [("find-plain", "find-plain.md", src), ("find-new", "find-skill.md", src, new), ("find-old", "find-skill.md", src, old)]
with ThreadPoolExecutor(3) as pool:
    list(pool.map(lambda j: session(*j), finders + judge))

def clean(t):  # take out what shows how a report was made
    t = re.sub(r"(?im)^.*(production.?pass|\bskill\b|layout-scan|state-scan|contrast-scan|wiring-snapshot|rubric|ledger|[\w-]+\.md\b).*$", "", t)
    return re.sub(r"\n{3,}", "\n\n", t)
if finders and all((work / f[0] / "report.md").exists() for f in finders):
    src = work / "in/score"; src.mkdir(parents=True, exist_ok=True); shutil.copy(work / "plant/key.json", src / "key.json")
    for n, who in zip("123", shuffled("score", [f[0] for f in finders])):
        (src / f"report-{n}.md").write_text(clean((work / who / "report.md").read_text(encoding="utf-8")), encoding="utf-8")
    session("score", "score.md", src, budget="4")
print("done", flush=True)
