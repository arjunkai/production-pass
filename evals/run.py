"""Runs one test session of the production-pass skill, cut off from everything else.

Each session is a separate `claude -p` process in its own folder. It loads no user settings, memories,
other skills or earlier messages. The skill arm gets one copy of the skill in its own folder; the plain
arm gets none. What each session cost is written beside its output.

  python evals/run.py <work folder> <name> <prompt file> [--skill <skill folder>] [--from <folder>] [--budget 8]

`--from` copies starting files in. Set CLAUDE to the Claude Code program if it is not on the path. The
work folder needs `playwright-core` installed in it (npm i playwright-core) and Chrome on the computer.
"""
import argparse, json, os, pathlib, shutil, subprocess, sys

a = argparse.ArgumentParser()
a.add_argument("work"); a.add_argument("name"); a.add_argument("prompt")
a.add_argument("--skill"); a.add_argument("--from", dest="src"); a.add_argument("--budget", default="8")
a.add_argument("--model", default="claude-opus-5-6"); a.add_argument("--effort", default="high")
o = a.parse_args()
here = pathlib.Path(o.work).resolve() / o.name
if here.exists():
    sys.exit(f"{here} exists already: pick another name, so no result is overwritten")
here.mkdir(parents=True)
if o.src:
    shutil.copytree(o.src, here, dirs_exist_ok=True)
cmd = [os.environ.get("CLAUDE", "claude"), "-p", "--model", o.model, "--effort", o.effort, "--setting-sources", "project",
       "--strict-mcp-config", "--no-session-persistence", "--output-format", "json", "--max-budget-usd", o.budget,
       "--allowedTools", "Read,Write,Edit,Glob,Grep,Bash(node *),Bash(ls *),Bash(mkdir *),Bash(cp *)" + (",Skill" if o.skill else "")]
if o.skill:
    to = here / ".claude/skills/production-pass"
    to.mkdir(parents=True)
    for part in ("SKILL.md", "references", "scripts"):
        s = pathlib.Path(o.skill) / part
        (shutil.copytree if s.is_dir() else shutil.copy)(s, to / part)
else:
    cmd.append("--disable-slash-commands")
text = pathlib.Path(o.prompt).read_text(encoding="utf-8")
r = subprocess.run(cmd, input=text, cwd=here, capture_output=True, text=True, encoding="utf-8")
try:
    d = json.loads(r.stdout); d = d if isinstance(d, dict) else d[-1]
except ValueError:
    sys.exit(f"no result: {r.stdout[-400:]} {r.stderr[-400:]}")
log = {"name": o.name, "skill": bool(o.skill), "effort": o.effort, "models": sorted((d.get("modelUsage") or {})), "cost_usd": round(d.get("total_cost_usd", 0), 2),
       "minutes": round(d.get("duration_ms", 0) / 60000, 1), "turns": d.get("num_turns"), "ended": d.get("subtype"), "denied": len(d.get("permission_denials") or []), "denied_calls": [{"tool": x.get("tool_name"), "input": str(x.get("tool_input"))[:300]} for x in d.get("permission_denials") or []], "usage": d.get("modelUsage"), "reply": d.get("result")}
(here / "session.json").write_text(json.dumps(log, indent=1, ensure_ascii=False), encoding="utf-8")
print(json.dumps({k: v for k, v in log.items() if k != "reply"}))
