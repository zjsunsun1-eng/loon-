#!/usr/bin/env python3
"""Offline Git coordination tests: only temporary local bare repo and clones."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

CLI = Path(__file__).with_name("handover.py").resolve()
TASK = "development/handover/tasks/clean-weibo.json"

class HandoverTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix="loon-handover-test-")
        self.root = Path(self.tmp.name)
        self.remote = self.root / "origin.git"
        self.a, self.b = self.root / "actor-a", self.root / "actor-b"
        self.git(self.root, "init", "--bare", "--initial-branch=main", str(self.remote))
        self.git(self.root, "clone", str(self.remote), str(self.a))
        self.identify(self.a, "Actor A")
        (self.a / "plugins").mkdir()
        (self.a / "plugins/weibo.plugin").write_text("baseline\n")
        (self.a / "plugins/hupu.plugin").write_text("baseline\n")
        (self.a / "shared").mkdir()
        (self.a / "shared/common.js").write_text("baseline\n")
        self.commit_push(self.a, "baseline")
        self.git(self.root, "clone", str(self.remote), str(self.b))
        self.identify(self.b, "Actor B")
    def tearDown(self):
        self.tmp.cleanup()
    def run_proc(self, cwd, *args, expect=0):
        r = subprocess.run(args, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if expect is not None:
            self.assertEqual(r.returncode, expect, (args, r.stdout, r.stderr))
        return r
    def git(self, cwd, *args, expect=0):
        return self.run_proc(cwd, "git", *args, expect=expect)
    def cli(self, cwd, *args, expect=0):
        return self.run_proc(cwd, sys.executable, "-B", str(CLI), *args, expect=expect)
    def identify(self, cwd, name):
        self.git(cwd, "config", "user.name", name)
        self.git(cwd, "config", "user.email", "local-test@example.invalid")
    def commit_push(self, cwd, reason, push=True):
        self.git(cwd, "add", ".")
        self.git(cwd, "commit", "-m", reason)
        if push:
            self.git(cwd, "push", "origin", "main")
    def update(self, cwd):
        self.git(cwd, "pull", "--ff-only")
    def claim(self, cwd, task="clean-weibo", plugin="weibo", owner="actor-a", paths=("plugins/weibo.plugin",)):
        args = ["claim", "--task", task, "--owner", owner, "--plugin", plugin, "--goal", "净化测试"]
        for p in paths:
            args += ["--resource", p]
        return self.cli(cwd, *args, expect=None)
    def confirm(self, cwd, owner="actor-a", expect=0):
        return self.cli(cwd, "confirm", "--task", "clean-weibo", "--owner", owner, expect=expect)
    def task(self, cwd):
        return json.loads((cwd / TASK).read_text(encoding="utf-8"))
    def claim_publish(self, paths=("plugins/weibo.plugin",)):
        self.assertEqual(self.claim(self.a, paths=paths).returncode, 0)
        self.commit_push(self.a, "publish reservation")
        self.update(self.b)
    def test_a_b_a_cold_clones(self):
        self.claim_publish()
        self.confirm(self.a)
        file = self.a / "plugins/weibo.plugin"
        file.write_text("baseline\nA source\n")
        self.cli(self.a, "handoff", "--task", "clean-weibo", "--owner", "actor-a",
                 "--completed", "A source edits", "--tests", "A regression passed", "--next", "B diagnosis")
        self.commit_push(self.a, "A checkpoint and handoff")
        self.update(self.b)
        self.assertEqual(self.task(self.b)["status"], "ready")
        self.assertIn("A source", (self.b / "plugins/weibo.plugin").read_text())
        self.cli(self.b, "resume", "--task", "clean-weibo", "--owner", "actor-b")
        self.commit_push(self.b, "B published ownership")
        self.confirm(self.b, "actor-b")
        file_b = self.b / "plugins/weibo.plugin"
        file_b.write_text(file_b.read_text() + "B source\n")
        self.cli(self.b, "handoff", "--task", "clean-weibo", "--owner", "actor-b",
                 "--completed", "B diagnosis", "--tests", "B regression passed", "--risks", "device pending", "--next", "A review")
        self.commit_push(self.b, "B checkpoint and handoff")
        # Entirely fresh A workspace, not relying on a prior checkout.
        cold = self.root / "actor-a-return"
        self.git(self.root, "clone", str(self.remote), str(cold))
        self.identify(cold, "Actor A")
        self.assertEqual(self.task(cold)["next"], "A review")
        self.assertEqual(self.task(cold)["tests"], ["A regression passed", "B regression passed"])
        self.assertEqual(self.task(cold)["risks"], ["device pending"])
        self.assertEqual((cold / "plugins/weibo.plugin").read_text(), "baseline\nA source\nB source\n")
        self.cli(cold, "resume", "--task", "clean-weibo", "--owner", "actor-a")
        self.commit_push(cold, "A reclaims")
        self.confirm(cold)
        self.cli(cold, "complete", "--task", "clean-weibo", "--owner", "actor-a", "--tests", "A review passed", "--next", "none")
        self.commit_push(cold, "A completion")
        self.assertEqual(self.task(cold)["status"], "complete")
        self.assertEqual([e["action"] for e in self.task(cold)["events"]], ["claim","handoff","resume","handoff","resume","complete"])
    def test_stale_checkout_fail_closed(self):
        self.assertEqual(self.claim(self.a).returncode, 0)
        self.commit_push(self.a, "A published reservation")
        r = self.cli(self.b, "status", expect=2)
        self.assertIn("stale", r.stderr)
    def test_simultaneous_reservation_nonforce_push_rejected(self):
        # Both actors saw same HEAD and each prepared local claims before first push.
        self.assertEqual(self.claim(self.a).returncode, 0)
        self.assertEqual(self.claim(self.b, task="racing", owner="actor-b").returncode, 0)
        self.commit_push(self.a, "A owns")
        self.commit_push(self.b, "B local ownership", push=False)
        self.assertNotEqual(self.git(self.b, "push", "origin", "main", expect=None).returncode, 0)
        self.assertEqual(self.cli(self.b, "status", expect=2).returncode, 2)
        self.confirm(self.a)
    def test_same_plugin_and_shared_paths(self):
        self.claim_publish(paths=("plugins/weibo.plugin", "shared"))
        r = self.claim(self.b, task="same", owner="actor-b", paths=("plugins/hupu.plugin",))
        self.assertEqual(r.returncode, 2)
        self.assertIn("same-plugin", r.stderr)
        r = self.claim(self.b, task="shared", plugin="hupu", owner="actor-b", paths=("Shared/common.js",))
        self.assertEqual(r.returncode, 2)
        self.assertIn("resource conflict", r.stderr)
        r = self.claim(self.b, task="parallel", plugin="hupu", owner="actor-b", paths=("plugins/hupu.plugin",))
        self.assertEqual(r.returncode, 0)
    def test_ready_reservation_preserved(self):
        self.claim_publish()
        self.cli(self.a, "handoff", "--task", "clean-weibo", "--owner", "actor-a", "--next", "resume")
        self.commit_push(self.a, "ready")
        self.update(self.b)
        self.assertIn("same-plugin", self.claim(self.b, task="another", owner="actor-b").stderr)
    def test_unpublished_claim_cannot_confirm(self):
        self.assertEqual(self.claim(self.a).returncode, 0)
        self.confirm(self.a, expect=2)
        self.commit_push(self.a, "local only", push=False)
        self.confirm(self.a, expect=2)
    def test_wrong_owner_and_unexpected_paths(self):
        self.claim_publish()
        self.confirm(self.b, "actor-b", expect=2)
        (self.a / "shared/common.js").write_text("unreserved\n")
        r = self.cli(self.a, "checkpoint", "--task", "clean-weibo", "--owner", "actor-a", "--next", "next", expect=2)
        self.assertIn("unexpected working-tree", r.stderr)
    def test_record_tamper_rejected(self):
        self.claim_publish()
        p = self.b / TASK
        state = self.task(self.b)
        state["owner"] = "actor-b"
        p.write_text(json.dumps(state))
        self.confirm(self.b, "actor-b", expect=2)
    def test_empty_and_traversal_resources(self):
        for path in ["../secret", "/etc/passwd", "plugins/../shared", "development/handover/tasks/x.json", ".git/config", "plugins//x"]:
            with self.subTest(path=path):
                self.assertEqual(self.claim(self.a, paths=(path,)).returncode, 2)
    def test_read_only_patch_check(self):
        baseline = self.git(self.a, "rev-parse", "HEAD").stdout.strip()
        (self.a / "plugins/weibo.plugin").write_text("local patch only\n")
        self.commit_push(self.a, "local candidate", push=False)
        diff = self.cli(self.a, "patch", "--base", baseline).stdout
        self.assertIn("local patch only", diff)
        p = self.root / "candidate.diff"
        p.write_text(diff)
        self.git(self.b, "apply", "--check", str(p))
        self.git(self.b, "apply", str(p))
        self.assertEqual((self.b / "plugins/weibo.plugin").read_text(), "local patch only\n")
        # The remote stayed on original baseline throughout.
        self.assertEqual(self.git(self.b, "ls-remote", "origin", "refs/heads/main").stdout.split()[0], baseline)
    def test_tracking_wrong_branch_fails(self):
        self.git(self.a, "checkout", "-b", "candidate")
        self.assertIn("coordination branch", self.cli(self.a, "status", expect=2).stderr)
    def test_patch_rejects_dirty_tree(self):
        baseline = self.git(self.a, "rev-parse", "HEAD").stdout.strip()
        (self.a / "plugins/weibo.plugin").write_text("not committed\n")
        self.cli(self.a, "patch", "--base", baseline, expect=2)

if __name__ == "__main__":
    unittest.main(verbosity=2)
