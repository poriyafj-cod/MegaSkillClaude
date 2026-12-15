"""Ranking tests for both copies of the Mega Skills Router (project skill and plugin)."""

from __future__ import annotations

import importlib.util
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COPIES = {
    "project": ROOT / ".claude/skills/mega-skills-router",
    "plugin": ROOT / "plugins/mega-skills-router/skills/mega-skills-router",
}


def _load(skill_dir: Path):
    spec = importlib.util.spec_from_file_location(f"route_{skill_dir.parent.name}", skill_dir / "scripts" / "route.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class RouterRankingTest(unittest.TestCase):
    def search(self, copy: str, query: str) -> list[str]:
        skill_dir = COPIES[copy]
        results = _load(skill_dir).search_index(skill_dir / "references" / "triggers.json", query)
        return [item["name"] for item in results]

    def test_exact_skill_name_ranks_first(self):
        for copy in COPIES:
            with self.subTest(copy=copy):
                self.assertEqual(self.search(copy, "react performance")[0], "react-performance")

    def test_inflected_words_match_skill_names(self):
        for copy in COPIES:
            with self.subTest(copy=copy):
                self.assertIn(self.search(copy, "write a python test")[0], {"python-testing", "python-testing-patterns"})

    def test_persian_query_routes(self):
        for copy in COPIES:
            with self.subTest(copy=copy):
                self.assertEqual(self.search(copy, "طراحی لوگو")[0], "visual-design-brief")

    def test_copies_return_the_same_ranking(self):
        for query in ("instagram content", "excel dashboard", "تحلیل داده فروش"):
            with self.subTest(query=query):
                self.assertEqual(self.search("project", query), self.search("plugin", query))

    def test_incomplete_skills_are_opt_in_only(self):
        for copy, directory in COPIES.items():
            with self.subTest(copy=copy):
                module = _load(directory)
                path = directory / "references/triggers.json"
                default = module.search_index(path, "configure-ecc")
                self.assertNotIn("configure-ecc", [s["name"] for s in default])
                reviewed = module.search_index(path, "configure-ecc", include_incomplete=True)
                self.assertEqual(reviewed[0]["name"], "configure-ecc")

    def test_both_indexes_mirror_the_canonical_incomplete_flags(self):
        github = json.loads((ROOT / "library/github-skills/INDEX.json").read_text())
        expected = {s["name"] for s in github if s.get("incomplete")}
        self.assertEqual(len(expected), 281)
        for directory in COPIES.values():
            index = json.loads((directory / "references/triggers.json").read_text())
            self.assertEqual({s["name"] for s in index["skills"] if s.get("incomplete")}, expected)
            self.assertEqual(index["counts"]["routable_skills"], len(index["skills"]) - len(expected))

    def test_matt_pocock_pack_survives_canonical_portable_synchronization(self):
        github = json.loads((ROOT / "library/github-skills/INDEX.json").read_text())
        pack = {s["name"] for s in github if s["repo"] == "mattpocock/skills"}
        self.assertGreaterEqual(len(pack), 31)
        self.assertTrue({"ask-matt", "mp-code-review", "tdd", "to-tickets"} <= pack)
        for directory in COPIES.values():
            index = json.loads((directory / "references/triggers.json").read_text())
            self.assertTrue(pack <= {s["name"] for s in index["skills"]})
        for name in pack:
            canonical = ROOT / "library/github-skills" / name / "SKILL.md"
            portable = COPIES["plugin"] / "references/skills" / name / "INSTRUCTIONS.md"
            self.assertEqual(canonical.read_bytes(), portable.read_bytes())
        license_name = "mattpocock__skills__LICENSE"
        self.assertEqual((ROOT / "library/github-skills/_licenses" / license_name).read_bytes(),
                         (COPIES["plugin"] / "references/licenses" / license_name).read_bytes())

    def test_wondelai_pack_survives_canonical_portable_synchronization(self):
        github = json.loads((ROOT / "library/github-skills/INDEX.json").read_text())
        pack = {s["name"] for s in github if s["repo"] == "wondelai/skills"}
        self.assertEqual(len(pack), 66)
        self.assertTrue({"jobs-to-be-done", "refactoring-ui", "design-sprint", "clean-code"} <= pack)
        self.assertTrue(all(not s["incomplete"] for s in github if s["repo"] == "wondelai/skills"))
        for directory in COPIES.values():
            index = json.loads((directory / "references/triggers.json").read_text())
            self.assertTrue(pack <= {s["name"] for s in index["skills"]})
        for name in pack:
            canonical = ROOT / "library/github-skills" / name / "SKILL.md"
            portable = COPIES["plugin"] / "references/skills" / name / "INSTRUCTIONS.md"
            self.assertEqual(canonical.read_bytes(), portable.read_bytes())
            self.assertTrue((canonical.parent / "SOURCE.md").is_file(), name)
            for companion in canonical.parent.rglob("*.md"):
                if companion.name == "SKILL.md":
                    continue
                target = portable.parent / companion.relative_to(canonical.parent)
                self.assertEqual(target.read_bytes(), companion.read_bytes(), str(target))
        license_name = "wondelai__skills__LICENSE"
        self.assertEqual((ROOT / "library/github-skills/_licenses" / license_name).read_bytes(),
                         (COPIES["plugin"] / "references/licenses" / license_name).read_bytes())

    def test_wondelai_pack_is_installed_in_project_claude_skills(self):
        github = json.loads((ROOT / "library/github-skills/INDEX.json").read_text())
        pack = sorted(s["name"] for s in github if s["repo"] == "wondelai/skills")
        installed = sorted(p.name for p in (ROOT / ".claude/skills").iterdir() if p.is_dir())
        self.assertTrue(set(pack) <= set(installed))
        self.assertEqual(len(pack), 66)
        for name in pack:
            canonical = ROOT / "library/github-skills" / name
            installed_dir = ROOT / ".claude/skills" / name
            for source in canonical.rglob("*"):
                if not source.is_file():
                    continue
                target = installed_dir / source.relative_to(canonical)
                self.assertEqual(target.read_bytes(), source.read_bytes(), str(target))

    def test_wondelai_export_builds_a_standalone_repo_tree(self):
        import subprocess
        import sys
        import tempfile

        with tempfile.TemporaryDirectory(prefix="wondelai repo ") as directory:
            out = Path(directory) / "repo"
            result = subprocess.run(
                [sys.executable, str(ROOT / "scripts/export_wondelai_repo.py"), "--out", str(out)],
                cwd=ROOT, text=True, capture_output=True, timeout=120,
            )
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            skills = sorted(p.name for p in out.iterdir() if (p / "SKILL.md").is_file())
            self.assertEqual(len(skills), 66)
            self.assertTrue((out / "LICENSE").read_bytes()
                            == (ROOT / "library/github-skills/_licenses/wondelai__skills__LICENSE").read_bytes())
            self.assertTrue((out / "_licenses/wondelai__skills__LICENSE").is_file())
            self.assertIn("66", (out / "README.md").read_text(encoding="utf-8"))
            self.assertEqual(
                (out / "jobs-to-be-done/SKILL.md").read_bytes(),
                (ROOT / "library/github-skills/jobs-to-be-done/SKILL.md").read_bytes(),
            )

    def test_wondelai_pack_is_routable_by_its_own_name(self):
        for copy in COPIES:
            with self.subTest(copy=copy):
                self.assertEqual(self.search(copy, "jobs to be done")[0], "jobs-to-be-done")
                self.assertEqual(self.search(copy, "design sprint")[0], "design-sprint")
                self.assertEqual(self.search(copy, "refactoring UI visual hierarchy")[0], "refactoring-ui")

    def test_indexed_paths_exist(self):
        project = _load(COPIES["project"])
        results = project.search_index(COPIES["project"] / "references" / "triggers.json", "code", min_score=0.0)
        self.assertTrue(results)
        for item in results[:200]:
            self.assertTrue(Path(item["path"]).is_file(), item["path"])


if __name__ == "__main__":
    unittest.main()
