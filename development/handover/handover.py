#!/usr/bin/env python3
"""Portable Loon task coordination; never pushes or deploys. Python >=3.9, Git."""
import argparse
import datetime as dt
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys
import tempfile

TASK_DIR = PurePosixPath("development/handover/tasks")
TOKEN = re.compile(r"[a-z0-9][a-z0-9._-]{0,79}\Z")
SHA = re.compile(r"(?:[0-9a-f]{40}|[0-9a-f]{64})\Z")
LIVE = {"active", "ready"}

class Problem(Exception):
    pass

def git(*args, cwd=None):
    r = subprocess.run(["git", *args], cwd=cwd, text=True, encoding="utf-8", errors="replace",
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if r.returncode:
        raise Problem("git command failed: " + args[0] + " (exit " + str(r.returncode) + ")")
    return r.stdout

def now():
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat()

def token(value, label):
    if not TOKEN.fullmatch(value):
        raise Problem(label + " must be a lowercase identifier [a-z0-9._-]")
    return value

def resource(value):
    # Component-boundary comparisons; normalize separators to prevent accidental bypass.
    value = value.replace("\\", "/")
    parts = value.split("/")
    if not value or value.startswith("/") or any(p in ("", ".", "..") for p in parts) or ":" in value:
        raise Problem("resource must be a repository-relative canonical path: " + value)
    # Filesystems can be case-insensitive; reject overlapping case variants.
    if any(p.lower() == ".git" for p in parts):
        raise Problem("Git internals cannot be a resource")
    if overlap(value, str(TASK_DIR)):
        raise Problem("task coordination records are automatically reserved")
    return value

def overlap(a, b):
    a, b = a.casefold(), b.casefold()
    return a == b or a.startswith(b + "/") or b.startswith(a + "/")

def latest(root, remote, branch):
    # No fetch, no credentials handling. Existing legal git access only.
    head = git("rev-parse", "HEAD", cwd=root).strip()
    branch_now = git("branch", "--show-current", cwd=root).strip()
    if branch_now != branch:
        raise Problem("use the shared coordination branch " + branch + "; current branch: " + branch_now)
    git("check-ref-format", "refs/heads/" + branch, cwd=root)
    # Restrict remote to a configured alias, not a secret-bearing URL or command.
    if remote not in git("remote", cwd=root).splitlines():
        raise Problem("remote must be an existing configured alias")
    found = git("ls-remote", "--exit-code", "--heads", remote, "refs/heads/" + branch, cwd=root).strip().splitlines()
    if len(found) != 1 or len(found[0].split()) != 2:
        raise Problem("cannot resolve a single current remote branch")
    tip, ref = found[0].split()
    if not SHA.fullmatch(tip) or ref != "refs/heads/" + branch:
        raise Problem("unexpected remote branch response")
    if head != tip:
        raise Problem("stale or unpublished HEAD: local " + head + "; remote " + tip
                      + ". Inspect changes and fetch/fast-forward or commit/push normally. Never force-push.")
    return head

def task_dir(root):
    d = root / str(TASK_DIR)
    if d.exists() and (d.is_symlink() or not d.is_dir() or root not in d.resolve().parents):
        raise Problem("unsafe task directory")
    return d

def read_tasks(root):
    d = task_dir(root)
    if not d.exists():
        return {}
    result = {}
    for path in sorted(d.glob("*.json")):
        if path.is_symlink() or not path.is_file():
            raise Problem("unsafe task file: " + path.name)
        try:
            obj = json.loads(path.read_text(encoding="utf-8"))
            if obj["schema"] != 1 or token(obj["id"], "task ID") + ".json" != path.name:
                raise ValueError("record schema/id")
            if obj["status"] not in ("active", "ready", "complete"):
                raise ValueError("status")
            if obj["status"] == "active":
                token(obj["owner"], "owner")
            elif obj["owner"] is not None:
                raise ValueError("inactive task has owner")
            token(obj["plugin"], "plugin")
            if not obj["resources"]:
                raise ValueError("missing resources")
            for value in obj["resources"]:
                resource(value)
            if not SHA.fullmatch(obj["baseline"]):
                raise ValueError("invalid baseline")
        except (KeyError, ValueError, UnicodeError, TypeError, OSError, Problem) as exc:
            raise Problem("invalid task record " + path.name + ": " + str(exc)) from exc
        result[obj["id"]] = obj
    return result

def path_for(task_id):
    return str(TASK_DIR / (token(task_id, "task ID") + ".json"))

def clean(root, permitted=None):
    raw = git("status", "--porcelain=v1", "-z", "--untracked-files=all", cwd=root)
    records = raw.split("\0")
    paths = []
    i = 0
    while i < len(records):
        entry = records[i]
        i += 1
        if not entry:
            continue
        if len(entry) < 4:
            raise Problem("unexpected git status")
        xy, path = entry[:2], entry[3:]
        paths.append(path)
        if "R" in xy or "C" in xy:
            if i == len(records):
                raise Problem("unexpected renamed file status")
            paths.append(records[i])
            i += 1
    permitted = permitted or []
    illegal = [p for p in paths if not any(overlap(p, a) and
                  (p.casefold() == a.casefold() or p.casefold().startswith(a.casefold()+"/"))
                  for a in permitted)]
    if illegal:
        raise Problem("unexpected working-tree paths: " + ", ".join(illegal))
    return paths

def collision(tasks, plugin, resources, skip=None):
    for k, other in tasks.items():
        if k == skip or other["status"] not in LIVE:
            continue
        if other["plugin"] == plugin:
            raise Problem("same-plugin reservation: " + k)
        pairs = [(a, b) for a in resources for b in other["resources"] if overlap(a, b)]
        if pairs:
            raise Problem("resource conflict with " + k + ": " + str(pairs))

def write(root, obj):
    d = task_dir(root)
    d.mkdir(parents=True, exist_ok=True)
    if d.resolve() != root / str(TASK_DIR):
        raise Problem("task path must not use symlinks")
    path = root / path_for(obj["id"])
    if path.is_symlink():
        raise Problem("unsafe task file")
    fd, tmp = tempfile.mkstemp(dir=d, prefix=".pending-", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as f:
            json.dump(obj, f, ensure_ascii=False, indent=2, sort_keys=True)
            f.write("\n")
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)

def state(root, args):
    tip = latest(root, args.remote, args.branch)
    tasks = read_tasks(root)
    if args.command == "status":
        clean(root)
        return {"remote_head": tip, "tasks": list(tasks.values())}
    if args.command == "claim":
        clean(root)
        task_id = token(args.task, "task ID")
        if task_id in tasks:
            raise Problem("task ID already exists; use resume for handed-off work")
        owner, plugin = token(args.owner, "owner"), token(args.plugin, "plugin")
        resources = sorted(set(resource(p) for p in args.resource))
        collision(tasks, plugin, resources)
        obj = {"schema": 1, "id": task_id, "plugin": plugin, "owner": owner,
               "status": "active", "baseline": tip, "last_checkpoint_head": tip,
               "resources": resources, "goal": args.goal, "completed": [], "tests": [],
               "risks": [], "next": args.goal, "updated_at": now(),
               "events": [{"action": "claim", "actor": owner, "head": tip, "at": now()}]}
        write(root, obj)
    else:
        if args.task not in tasks:
            raise Problem("unknown task")
        obj = tasks[args.task]
        owner = token(args.owner, "owner")
        if args.command == "resume":
            clean(root)
            if obj["status"] != "ready":
                raise Problem("only a ready handoff may be resumed")
            collision(tasks, obj["plugin"], obj["resources"], skip=obj["id"])
            obj["owner"] = owner
            obj["status"] = "active"
        else:
            if obj["status"] != "active" or obj["owner"] != owner:
                raise Problem("active reservation belongs to a different developer")
            # Reservation must already be committed and published. Changes to the task
            # record itself are not accepted as proof of ownership.
            git("show", "HEAD:" + path_for(obj["id"]), cwd=root)
            clean(root, obj["resources"])
            if args.command == "confirm":
                return {"remote_head": tip, "task": obj, "reservation_published": True}
            if args.command in ("checkpoint", "handoff", "complete"):
                for k in ("completed", "tests", "risks"):
                    obj[k].extend(getattr(args, k))
                obj["next"] = args.next
                obj["last_checkpoint_head"] = tip
                if args.command in ("handoff", "complete"):
                    obj["owner"] = None
                    obj["status"] = "ready" if args.command == "handoff" else "complete"
        obj["updated_at"] = now()
        obj["events"].append({"action": args.command, "actor": owner, "head": tip, "at": now()})
        write(root, obj)
    return {"remote_head": tip, "task": obj, "reservation_published": False,
            "next_step": "Review and commit declared changes and this task record together, then a normal non-force push. "
                         "Check confirm/status again after remote acceptance. If push loses a race, do not start/continue from stale state."}

def patch(root, args):
    clean(root)
    if not SHA.fullmatch(args.base):
        raise Problem("patch base must be a full commit SHA")
    # Require reachable base; no patch across unrelated or rewritten history.
    git("merge-base", "--is-ancestor", args.base, "HEAD", cwd=root)
    if git("rev-list", "--merges", args.base + "..HEAD", cwd=root).strip():
        raise Problem("patch range contains merges; produce a linear review branch")
    cmd = ["git", "diff", "--binary", "--full-index", args.base, "HEAD", "--"]
    return subprocess.call(cmd, cwd=root)

def parser():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--remote", default="origin")
    p.add_argument("--branch", default="main")
    s = p.add_subparsers(dest="command", required=True)
    s.add_parser("status", help="show latest published tasks; reject dirty/stale checkout")
    c = s.add_parser("claim")
    c.add_argument("--task", required=True)
    c.add_argument("--owner", required=True)
    c.add_argument("--plugin", required=True)
    c.add_argument("--goal", required=True)
    c.add_argument("--resource", required=True, action="append")
    for name in ("confirm", "checkpoint", "handoff", "resume", "complete"):
        x = s.add_parser(name)
        x.add_argument("--task", required=True)
        x.add_argument("--owner", required=True)
        if name in ("checkpoint", "handoff", "complete"):
            x.add_argument("--completed", action="append", default=[])
            x.add_argument("--tests", action="append", default=[])
            x.add_argument("--risks", action="append", default=[])
            x.add_argument("--next", required=True)
    x = s.add_parser("patch", help="emit a binary-safe diff from a full SHA to local committed HEAD; no upload")
    x.add_argument("--base", required=True)
    return p

def main():
    args = parser().parse_args()
    try:
        root = Path(git("rev-parse", "--show-toplevel").strip()).resolve()
        if args.command == "patch":
            return patch(root, args)
        print(json.dumps(state(root, args), ensure_ascii=False, indent=2))
        return 0
    except (Problem, OSError) as exc:
        print("handover: " + str(exc), file=sys.stderr)
        return 2

if __name__ == "__main__":
    raise SystemExit(main())
