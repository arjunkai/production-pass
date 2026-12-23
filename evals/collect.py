"""Copies one finished experiment into results/ and prints its tables. Usage: collect.py <work folder> <results name>"""
import collections, json, pathlib, re, shutil, sys
work, out = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent / "results" / sys.argv[2]
order = json.loads((work / "order.json").read_text())
pages = [k[:-7] for k in order if k.endswith("-judge1")]
def text(src, dst):
    t = src.read_text(encoding="utf-8")
    t = re.sub(r"(?i)(file:/+)?[a-z]:[\\/]+[^\s\"'`)]*?(evals\d?|scratchpad)[\\/]+", "", t)  # no paths from the test computer
    dst.parent.mkdir(parents=True, exist_ok=True); dst.write_text(t, encoding="utf-8", newline="\n")
for p in pages:
    text(work / "created" / p / "index.html", out / p / "before.html")
    for v in ("plain", "skill"):
        text(work / f"{p}-{v}" / "index.html", out / p / f"{v}.html")
wins, dims, lines, cost = collections.Counter(), collections.defaultdict(collections.Counter), [], collections.Counter()
for k in sorted(order):
    if "-judge" not in k: continue
    m = dict(zip("ABC", order[k])); v = json.loads((work / k / "verdict.json").read_text(encoding="utf-8"))
    rank = [m[x] for x in v["ranking"]]; lines.append(f"| {k.replace('-judge', ', judge ')} | {' > '.join(rank)} | {v['gap_first_second']} | {v['gap_second_third']} | {v['confidence']} |")
    wins["skill over before"] += rank.index("skill") < rank.index("before"); wins["plain over before"] += rank.index("plain") < rank.index("before"); wins["skill over plain"] += rank.index("skill") < rank.index("plain"); wins["judgements"] += 1
    for d in ("look", "words", "use", "trust"):
        r = [m[x] for x in v[d]]; dims[d]["skill" if r.index("skill") < r.index("plain") else "plain"] += 1
    v["letters"] = m; (out / "verdicts").mkdir(parents=True, exist_ok=True); (out / "verdicts" / f"{k}.json").write_text(json.dumps(v, indent=1, ensure_ascii=False), encoding="utf-8")
log = []
for f in sorted(work.glob("*/session.json")):
    s = json.loads(f.read_text(encoding="utf-8")); [s.pop(k, None) for k in ("reply", "denied_calls", "usage")]; log.append(s)
    cost["all"] += s["cost_usd"]; cost["skill" if s["name"].endswith("-skill") else "plain" if s["name"][:-6] in pages else "other"] += s["cost_usd"]
(out / "sessions.json").write_text(json.dumps(log, indent=1), encoding="utf-8")
print("| Page and judge | Order, best first | Gap 1 to 2 | Gap 2 to 3 | Confidence |\n|---|---|---|---|---|"); print("\n".join(lines))
print(dict(wins)); print({d: dict(c) for d, c in dims.items()}); print({k: round(v, 2) for k, v in cost.items()})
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
