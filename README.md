# Wondelai Agent Skills — personal mirror (66 skills)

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

- `37signals-way`
- `architecture-optimization`
- `blue-ocean-strategy`
- `clean-architecture`
- `clean-code`
- `cold-start-problem`
- `contagious`
- `continuous-discovery`
- `conversion-optimization`
- `create-app`
- `create-business`
- `create-website`
- `cro-methodology`
- `crossing-the-chasm`
- `ddia-systems`
- `design-code-architecture`
- `design-everyday-things`
- `design-sprint`
- `domain-driven-design`
- `drive-motivation`
- `good-strategy-bad-strategy`
- `grow-app`
- `grow-business`
- `grow-website`
- `harness-audit`
- `high-output-management`
- `high-perf-browser`
- `hooked-ux`
- `hundred-million-offers`
- `improve-app`
- `improve-business`
- `improve-code-quality`
- `improve-retention`
- `improve-website`
- `influence-psychology`
- `inspired-product`
- `ios-hig-design`
- `jobs-to-be-done`
- `lean-analytics`
- `lean-startup`
- `lean-ux`
- `made-to-stick`
- `microinteractions`
- `mom-test`
- `monetizing-innovation`
- `negotiation`
- `obviously-awesome`
- `one-page-marketing`
- `pragmatic-programmer`
- `predictable-revenue`
- `refactoring-patterns`
- `refactoring-ui`
- `release-it`
- `remove-technical-debt`
- `scorecard-marketing`
- `software-design-philosophy`
- `steve-jobs-design-review`
- `storybrand-messaging`
- `system-design`
- `team-topologies`
- `technical-documentation`
- `top-design`
- `traction-eos`
- `ux-heuristics`
- `web-typography`
- `working-with-legacy-code`

## Upstream agent-skill ecosystem

Eight commit-pinned GitHub source snapshots (archives, checksums, manifest, and extraction instructions) are cataloged in [`upstreams/agent-skill-repositories/README.md`](upstreams/agent-skill-repositories/README.md). They are kept separate from active skills and are not auto-installed or executed.
