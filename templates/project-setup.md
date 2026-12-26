# Connect the system to one real project

Installation adds skills and reference assets; it does **not** modify application code, install testing dependencies, enable MCP, run a server, or merge existing AGENTS.md. Copy mode is the team default. Link mode is for local authors and follows this checkout immediately; junctions are not portable Git content.

1. Read the project's real framework, package/solution files, launch scripts, existing instructions and test fixtures. Preserve them. Fill in launch, targeted test, build/typecheck and fixture-reset commands in the project's AGENTS.md.
2. Record user/task/platform, supported widths/DPI/devices and data safety boundary in PRODUCT.md. Record approved structure, tokens, component ownership and taste reasons in DESIGN.md. Use existing equivalents if already present; do not create competing context files.
   If no visual direction exists, use [reference-study.md](reference-study.md) to extract measured rules from shipped products and apply them to an original component. An approved design needs no new research round.
3. Merge the short [AGENTS template](AGENTS.md) once. With Claude Code, add a pointer from the existing CLAUDE.md to AGENTS.md if that host does not load it; `--host claude` installs only the skill location, not agent configuration.
4. Start with one acceptance slice using [acceptance.md](acceptance.md). Choose the platform recipe from [verification](../verification/README.md). Replace example IDs/locators and seed data with real product contracts. Keep output/session artifacts ignored and sanitized.
5. Reload the agent's skill configuration and explicitly invoke `shaping-products` for the first real task. Check the host lists the six installed skills. This is the human/agent activation step, not something a file copy proves.

## Updating safely

Pin the system's local commit in the consuming team's setup notes. Rerunning the installer skips byte-identical copies or matching links and refuses differences before writing. To update a copied install, install into a separate staging project, compare with the current `.agents/skills` and `.ai-design`, merge approved changes, then test. There is no automatic overwrite, background updater, hook or telemetry.

To uninstall, remove only the six directories this installer added and its `.ai-design` resource directories after checking for project edits. Merge out the AGENTS rules manually. Do not delete the whole `.agents` directory or other people's skills.
