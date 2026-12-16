#!/usr/bin/env python3
"""Build a standalone Git repository for the vendored wondelai/skills pack.

    python3 scripts/export_wondelai_repo.py --out build/wondelai-skills-repo
    python3 scripts/export_wondelai_repo.py --publish poriyafj-cod/wondelai-skills

The source of truth is `library/github-skills/` (the 66 `wondelai/skills` rows of
`INDEX.json`, their companions, `SOURCE.md` files and the MIT license). Nothing is
fetched from the network. `--publish` initializes the output as a git repository and
runs `gh repo create OWNER/REPO --public --source <out> --push`; it needs a GitHub CLI
login that is allowed to create repositories.
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "library/github-skills"
LICENSE = SOURCE / "_licenses" / "wondelai__skills__LICENSE"
LICENSE_RELATIVE = Path("_licenses") / LICENSE.name
README_HEADER = """# Wondelai Agent Skills — personal mirror (66 skills)

MIT-licensed skill pack vendored from [wondelai/skills](https://github.com/wondelai/skills)
(commit `436074a61568d7805e94607bdedec4a73784a6da`), extracted from
`MegaSkillClaude/library/github-skills/` so it can be installed on its own.

Each top-level folder is one upstream skill: the unmodified `SKILL.md`, its `references/`
companions and a `SOURCE.md` pointing at the upstream folder. The license text ships at
`LICENSE` and `_licenses/wondelai__skills__LICENSE` (MIT, © Wondel.ai sp. z o.o.).

## Install

Copy any skill folder (or all of them) into `.claude/skills/` of a project, or into
`~/.claude/skills/` for every project:

```bash
for d in */; do
  [ -f "$d/SKILL.md" ] && cp -r "$d" ~/.claude/skills/
done
```

## Skills

"""


def pack_names() -> list[str]:
    index = json.loads((SOURCE / "INDEX.json").read_text(encoding="utf-8"))
    names = sorted({row["name"] for row in index if row.get("repo") == "wondelai/skills"})
    if len(names) != 66:
        raise SystemExit(f"expected 66 wondelai/skills rows, found {len(names)}")
    for name in names:
        if not (SOURCE / name / "SKILL.md").is_file():
            raise SystemExit(f"missing vendored skill: {name}")
    if not LICENSE.is_file():
        raise SystemExit(f"missing license: {LICENSE}")
    return names


def assemble(out: Path, names: list[str]) -> None:
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    for name in names:
        shutil.copytree(SOURCE / name, out / name)
    (out / LICENSE_RELATIVE).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(LICENSE, out / LICENSE_RELATIVE)
    shutil.copyfile(LICENSE, out / "LICENSE")
    rows = "\n".join(f"- `{name}`" for name in names)
    (out / "README.md").write_text(README_HEADER + rows + "\n", encoding="utf-8")
    print(f"assembled {len(names)} skills into {out}")


def run(*cmd: str) -> None:
    print("+", " ".join(cmd))
    subprocess.run(cmd, check=True)


def publish(out: Path, repo: str) -> int:
    if not (out / ".git").exists():
        run("git", "-C", str(out), "init", "-q", "-b", "main")
        run("git", "-C", str(out), "add", "-A")
        run("git", "-C", str(out), "-c", "user.name=poriyafj-cod",
            "-c", "user.email=307077362+poriyafj-cod@users.noreply.github.com",
            "commit", "-q", "-m", "Import the wondelai/skills MIT pack (66 skills)")
    try:
        run("gh", "repo", "create", repo, "--public", "--source", str(out),
            "--remote", "origin", "--push")
    except subprocess.CalledProcessError as exc:
        print(
            "Could not create the GitHub repository. The login needs permission to create "
            "repositories (administration:write or repository_creation:write; the Arena "
            "GitHub App token usually only writes this monorepo).\n"
            f"The repository is ready at {out}; create an empty public repo named {repo} "
            "on GitHub, then run:\n"
            f"  git -C {out} remote add origin https://github.com/{repo}.git\n"
            f"  git -C {out} push -u origin main",
            file=sys.stderr,
        )
        return 2
    print(f"published {repo} from {out}")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--out", type=Path, default=ROOT / "build/wondelai-skills-repo",
                        help="output directory (default: build/wondelai-skills-repo, gitignored)")
    parser.add_argument("--publish", metavar="OWNER/REPO",
                        help="create a public GitHub repo from the output and push it (needs gh repo-create access)")
    args = parser.parse_args(argv)
    out = args.out if args.out.is_absolute() else (ROOT / args.out)
    names = pack_names()
    assemble(out, names)
    if args.publish:
        return publish(out, args.publish)
    return 0


if __name__ == "__main__":
    sys.exit(main())
