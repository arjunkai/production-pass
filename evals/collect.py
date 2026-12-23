"""Copies one finished experiment into results/ and prints its tables, for three versions a page or four.

  collect.py <work folder> <results name> [--to <folder>]

The owner's own order, given without knowing which is which, goes in `<work folder>-key/picks.json` as
{"page": ["2", "4"]}: numbers from the page they were shown, best first, as many as they gave. It counts as one more judge."""
import collections, itertools, json, pathlib, re, shutil, sys
work = pathlib.Path(sys.argv[1]).resolve(); key = work.with_name(work.name + "-key")
out = (pathlib.Path(sys.argv[sys.argv.index("--to") + 1]) if "--to" in sys.argv else pathlib.Path(__file__).parent / "results") / sys.argv[2]
order = json.loads((key / "order.json" if (key / "order.json").exists() else work / "order.json").read_text())
code = order.pop("arms", {"plain": "plain", "skill": "skill"}); arms = list(code)
pages = order.pop("pages", None) or [k[:-7] for k in order if k.endswith("-judge1")]
def text(src, dst):
    t = src.read_text(encoding="utf-8")
    t = re.sub(r"(?i)(file:/+)?[a-z]:[\\/]+[^\s\"'`)]*?(evals\d?|scratchpad|" + re.escape(work.name) + r")[\\/]+", "", t)  # no paths from the test computer
    dst.parent.mkdir(parents=True, exist_ok=True); dst.write_text(t, encoding="utf-8", newline="\n")
for p in pages:
    text(work / "created" / p / "index.html", out / p / "before.html")
    for v in arms:
        text(work / f"{p}-{code[v]}" / "index.html", out / p / f"{v}.html")
def over(rank, a, b):  # True, False, or None when the order does not say (the owner may name only the best)
    if a not in rank and b not in rank: return None
    return a in rank and (b not in rank or rank.index(a) < rank.index(b))
pairs = [(a, b) for b, a in itertools.combinations(["before", *arms], 2)]
kinds = ("overall", "look", "words", "use", "trust")
won = {k: {x: [0, 0] for x in pairs} for k in kinds}; places = {v: [] for v in ["before", *arms]}; lines = []; everyone = {x: [0, 0] for x in pairs}
def count(table, rank):
    for a, b in pairs:
        r = over(rank, a, b)
        if r is not None: table[a, b][0] += r; table[a, b][1] += 1
gaps = ["gap_first_second", "gap_second_third", "gap_third_fourth"][:len(arms)]
for k in sorted(order):
    if "-judge" not in k: continue
    m = dict(zip("ABCD", order[k])); v = json.loads((work / k / "verdict.json").read_text(encoding="utf-8"))
    for d in ("ranking", "look", "words", "use", "trust"):
        if sorted(v[d]) != sorted(m): sys.exit(f"{k}: {d} is not an order of all the versions: {v[d]}")
        count(won["overall" if d == "ranking" else d], [m[x] for x in v[d]])
    rank = [m[x] for x in v["ranking"]]; count(everyone, rank)
    for n, x in enumerate(rank): places[x].append(n + 1)
    lines.append(f"| {k.replace('-judge', ', judge ')} | {' > '.join(rank)} | " + " | ".join(v[g] for g in gaps) + f" | {v['confidence']} |")
    v["letters"] = m; (out / "verdicts").mkdir(parents=True, exist_ok=True); (out / "verdicts" / f"{k}.json").write_text(json.dumps(v, indent=1, ensure_ascii=False), encoding="utf-8")
if (key / "picks.json").exists():
    picks = json.loads((key / "picks.json").read_text(encoding="utf-8")); shown = {}
    for p, nums in picks.items():
        m = dict(zip("1234", order[f"{p}-owner"])); rank = [m[str(n)] for n in nums]; count(everyone, rank); shown[p] = {"numbers": m, "order": rank}
        lines.append(f"| {p}, owner | {' > '.join(rank)}{'' if len(rank) > len(arms) else ' > the rest'} |" + " |" * (len(gaps) + 1))
    (out / "verdicts").mkdir(parents=True, exist_ok=True); (out / "verdicts/owner.json").write_text(json.dumps(shown, indent=1), encoding="utf-8")
log, spent = [], collections.defaultdict(list)
real = {f"{p}-{code[v]}": f"{p}-{v}" for p in pages for v in arms}
for f in sorted(work.glob("*/session.json")):
    s = json.loads(f.read_text(encoding="utf-8")); [s.pop(k, None) for k in ("reply", "denied_calls", "usage")]
    s["name"] = real.get(s["name"], s["name"]); log.append(s); part = s["name"].split("-", 1)[-1]
    spent["judges" if part.startswith("judge") else part if part in arms else "other"].append(s)
(out / "sessions.json").write_text(json.dumps(log, indent=1), encoding="utf-8")
heads = ["Gap 1 to 2", "Gap 2 to 3", "Gap 3 to 4"][:len(gaps)]
print("| Page and judge | Order, best first | " + " | ".join(heads) + " | Confidence |\n|" + "---|" * (3 + len(gaps))); print("\n".join(lines))
print("\n| Which was preferred | " + " | ".join(kinds) + (" | overall with the owner" if (key / "picks.json").exists() else "") + " |\n|" + "---|" * (6 + (key / "picks.json").exists()))
for x in pairs:
    row = [won[k][x] for k in kinds] + ([everyone[x]] if (key / "picks.json").exists() else [])
    print(f"| {x[0]} over {x[1]} | " + " | ".join(f"{a} of {b}" for a, b in row) + " |")
print("\nAverage place (1 is best): " + ", ".join(f"{v} {sum(n) / len(n):.2f}" for v, n in places.items() if n))
print("\n| Sessions | How many | Tokens, all | Tokens written | Minutes | Steps | List price |\n|---|---|---|---|---|---|---|")
for k, ss in spent.items():
    t = [s.get("tokens") or {} for s in ss]
    print(f"| {k} | {len(ss)} | {sum(sum(x.values()) for x in t):,} | {sum(x.get('output', 0) for x in t):,} | {sum(s['minutes'] for s in ss):.1f} | {sum(s['turns'] or 0 for s in ss)} | ${sum(s['cost_usd'] for s in ss):.2f} |")
s = work / "score/scores.json"
if s.exists():
    text(work / "plant/key.json", out / "planted/key.json"); text(work / "plant/faulty/index.html", out / "planted/faulty.html")
    m = dict(zip("123", order["score"])); tally = collections.defaultdict(collections.Counter); sc = json.loads(s.read_text(encoding="utf-8"))
    for w in m.values(): text(work / w / "report.md", out / "planted" / f"{w}.md")
    (out / "planted/scores.json").write_text(json.dumps({f: {m[n]: x for n, x in r.items()} for f, r in sc.items()}, indent=1, ensure_ascii=False), encoding="utf-8")
    for r in sc.values():
        for n, x in r.items(): tally[m[n]][x[0]] += 1
    print({k: dict(v) for k, v in tally.items()})
    for w in m.values(): print(w, "findings:", len(re.findall(r"(?m)^\s*(?:#+\s*)?(?:\*\*)?\d+[.)]\s", (work / w / "report.md").read_text(encoding="utf-8"))))
