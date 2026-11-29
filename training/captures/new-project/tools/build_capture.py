"""Merge raw/<name>.summary.json with hand-written tools/steps.json into capture.json."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)

def rel(p):
    q = p.replace("\\", "/")
    for pre in ("<home>/repos/skills-video/sandboxes/agentboard-baseline/",
                "<home>/repos/skills-video/sandboxes/agentboard/"):
        if q.lower().startswith(pre.lower()):
            return q[len(pre):]
    return q.replace("<home>", "~")

def main():
    steps = load(os.path.join(HERE, "steps.json"))
    out = []
    last_cost = {}
    for st in steps:
        if not st.get("raw"):
            out.append({"id": st["id"], "stage": st["stage"], "prompt": None, "session": None,
                        "skill_loaded": [], "tool_summary": {}, "files_read": [],
                        "files_changed": st.get("files_changed", []), "commit": st.get("commit"),
                        "duration_s": 0, "cost_usd": 0, "num_turns": 0, "final_text": None,
                        "key_excerpts": [], "tests": st.get("tests"), "notes": st.get("notes", ""),
                        "raw_file": None})
            continue
        s = load(os.path.join(ROOT, "raw", st["raw"] + ".summary.json"))
        sid = s["session_id"]
        reported = s["cost_usd"] or 0.0
        resumed = bool(s.get("resume"))
        cost = reported - last_cost.get(sid, 0.0) if resumed else reported
        last_cost[sid] = reported
        entry = {
            "id": st["id"],
            "stage": st["stage"],
            "prompt": s["prompt"],
            "session": "resumed" if resumed else "new",
            "session_id": sid,
            "skill_loaded": s["skill_loaded"],
            "tool_summary": s["tool_summary"],
            "files_read": st.get("files_read", sorted(set(rel(p) for p in s["files_read"] if p))),
            "files_changed": st.get("files_changed", []),
            "commit": st.get("commit"),
            "duration_s": s["duration_s"],
            "cost_usd": round(cost, 4),
            "cost_usd_reported_cumulative": reported if resumed else None,
            "num_turns": s["num_turns"],
            "final_text": s["final_text"],
            "key_excerpts": st.get("key_excerpts", []),
            "tests": st.get("tests"),
            "notes": st.get("notes", ""),
            "raw_file": "raw/" + st["raw"] + ".jsonl",
        }
        if st.get("skill_via_slash_command"):
            entry["skill_via_slash_command"] = st["skill_via_slash_command"]
        entry["wall_s"] = s.get("wall_s")
        if s.get("extra_args"):
            entry["extra_cli_args"] = s["extra_args"]
        out.append(entry)
    with open(os.path.join(ROOT, "capture.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, indent=2, ensure_ascii=False)
    tot = sum(e["cost_usd"] for e in out)
    dur = sum(e["duration_s"] for e in out)
    wall = sum(e.get("wall_s") or 0 for e in out)
    print(f"wall {wall/60:.1f} min")
    print(f"{len(out)} entries, total cost ${tot:.2f}, total agent time {dur/60:.1f} min")

if __name__ == "__main__":
    main()
