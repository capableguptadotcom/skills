"""Run one headless Claude Code step in the sandbox and summarize its stream.

Usage: python run_step.py <sandbox> <raw_dir> <name> <prompt_file> [--resume SID] [--extra ARG ...]
Writes <raw_dir>/<name>.jsonl and <raw_dir>/<name>.summary.json.
"""
import json, os, subprocess, sys, time, collections

def main():
    sandbox, raw, name, prompt_file = sys.argv[1:5]
    rest = sys.argv[5:]
    resume = None
    extra = []
    i = 0
    while i < len(rest):
        if rest[i] == "--resume":
            resume = rest[i + 1]; i += 2
        elif rest[i] == "--extra":
            extra.append(rest[i + 1]); i += 2
        else:
            raise SystemExit("bad arg " + rest[i])
    prompt = open(prompt_file, encoding="utf-8").read().strip()
    env = {k: v for k, v in os.environ.items()
           if not (k.startswith("CLAUDE") or k in ("AI_AGENT", "BAGGAGE"))}
    cmd = ["claude", "-p", prompt, "--output-format", "stream-json", "--verbose",
           "--permission-mode", "acceptEdits",
           "--allowedTools", "Read,Edit,Write,Glob,Grep,Bash,Skill,WebSearch,WebFetch,TodoWrite"]
    if resume:
        cmd += ["--resume", resume]
    cmd += extra
    out_path = os.path.join(raw, name + ".jsonl")
    t0 = time.time()
    with open(out_path, "w", encoding="utf-8") as out:
        p = subprocess.run(cmd, cwd=sandbox, env=env, stdout=out, stderr=subprocess.PIPE,
                           stdin=subprocess.DEVNULL, shell=(os.name == "nt" and False))
    wall = time.time() - t0
    summary = summarize(out_path)
    summary.update({"name": name, "prompt": prompt, "resume": resume, "extra_args": extra,
                    "wall_s": round(wall, 1), "exit_code": p.returncode,
                    "stderr_tail": p.stderr.decode("utf-8", "replace")[-2000:]})
    with open(os.path.join(raw, name + ".summary.json"), "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
    print(json.dumps({k: summary[k] for k in ("session_id", "skill_loaded", "tool_summary", "cost_usd",
                                              "num_turns", "duration_s", "exit_code", "is_error",
                                              "permission_denials")}, indent=1))
    print("---- FINAL ----")
    print(summary["final_text"])

def summarize(path):
    tools = collections.Counter()
    skills, files_read, bash_cmds, denials = [], [], [], []
    session_id = None
    result = {}
    texts = []
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if not line:
            continue
        try:
            ev = json.loads(line)
        except ValueError:
            continue
        if ev.get("session_id") and not session_id:
            session_id = ev["session_id"]
        if ev.get("type") == "assistant":
            for c in ev.get("message", {}).get("content", []):
                if c.get("type") == "tool_use":
                    tools[c["name"]] += 1
                    inp = c.get("input", {})
                    if c["name"] == "Skill":
                        skills.append(inp.get("skill") or inp.get("command") or json.dumps(inp))
                    if c["name"] == "Read":
                        files_read.append(inp.get("file_path"))
                    if c["name"] == "Bash":
                        bash_cmds.append(inp.get("command", "")[:300])
                elif c.get("type") == "text":
                    texts.append(c["text"])
        if ev.get("type") == "result":
            result = ev
    return {
        "session_id": session_id,
        "skill_loaded": skills,
        "tool_summary": dict(tools),
        "files_read": files_read,
        "bash_commands": bash_cmds,
        "duration_s": round(result.get("duration_ms", 0) / 1000, 1),
        "cost_usd": result.get("total_cost_usd"),
        "num_turns": result.get("num_turns"),
        "is_error": result.get("is_error"),
        "permission_denials": result.get("permission_denials"),
        "final_text": result.get("result") or (texts[-1] if texts else ""),
    }

if __name__ == "__main__":
    main()
