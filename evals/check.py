"""Reads the logs of a finished round and says whether each session was a fair test: which skill it loaded, which scans ran,
what was denied, which models worked, and whether it opened anything outside its own folder.

  check.py <work folder> [part of a name] [--denied]      --denied prints each refused call"""
import collections, json, pathlib, re, sys
work = pathlib.Path(sys.argv[1]).resolve(); logs = work.with_name(work.name + "-key") / "logs"
part = next((x for x in sys.argv[2:] if not x.startswith("--")), "")
for f in sorted(logs.glob("*.jsonl")):
    if part not in f.stem: continue
    ev = [json.loads(x) for x in f.read_text(encoding="utf-8").splitlines() if x.startswith("{")]
    first = next((e for e in ev if e.get("type") == "system" and e.get("subtype") == "init"), {}); end = next((e for e in reversed(ev) if e.get("type") == "result"), {})
    calls = [(b["name"], b.get("input") or {}) for e in ev if e.get("type") == "assistant" for b in e["message"]["content"] if b.get("type") == "tool_use"]
    models = collections.Counter(e["message"].get("model") for e in ev if e.get("type") == "assistant")
    dump = [json.dumps(i) for _, i in calls]; own = str(work / f.stem).lower().replace("\\", "/")
    scans = collections.Counter(m for (n, i), d in zip(calls, dump) if n == "Bash" for m in set(re.findall(r"[\w-]+-scan\.m?js|\bscan\.mjs|delta\.mjs|contrast-pixels\.mjs|wiring-snapshot\.js", d)))
    read = sorted({m for n, d in zip((c[0] for c in calls), dump) if n == "Read" for m in re.findall(r"references[\\/]+([\w-]+\.md)", d)})
    out = [d[:220] for d in dump if any(own not in p.lower().replace("\\\\", "/").replace("\\", "/") and "node_modules" not in p for p in re.findall(r"(?i)[a-z]:[\\/][^\s\"'`]+", d)) or re.search(r"order\.json|\.\./(in|created|\w+-[kmt])\b|-key", d)]
    print(f"\n{f.stem}: {end.get('subtype')}, {end.get('num_turns')} steps, tools {dict(collections.Counter(n for n, _ in calls))}, models {dict(models)}")
    print("  skills on offer:", first.get("skills"), "| used:", [i.get("skill") for n, i in calls if n == "Skill"], "| references read:", read)
    print("  scans:", dict(scans), "| denied:", len(end.get("permission_denials") or []), "| outside its folder:", len(out))
    for o in out[:12]: print("    outside:", o)
    if "--denied" in sys.argv:
        for x in end.get("permission_denials") or []: print("    denied:", x.get("tool_name"), str(x.get("tool_input"))[:260].replace("\n", " "))
