# AGENTS.md — jz-tools

> Personal CLI toolkit by Jimzord Stam. TypeScript/Bun. `jz` binary.

## Commands

```bash
bun run dev          # Run CLI in watch mode
bun run build        # pkgroll → dist/ (CJS + ESM)
bun run test         # bun test
bun run check        # biome check
bun run format       # biome format --write
bun run typecheck    # tsc --noEmit
```

## Architecture

```
src/
  cli.ts               # CLI entry (commander). Binary name: jz
  index.ts             # Library entry. Exports from lib/
  commands/            # CLI wiring + Zod validation. NO domain logic.
    git/
      rename-branch.command.ts
  lib/                 # Domain logic. Depends on core/ only. Testable.
    git/
      git-client.ts    # GitClient interface + SystemGitClient
      git-branch.ts    # localBranchExists(), isDefaultBranch()
      rename-branch.ts # renameGitBranch() — main operation
  core/
    process.ts         # runProcess() via Bun.spawnSync
    result.ts          # Result<T,E> discriminated union
    errors.ts          # CliError(message, exitCode)
    output.ts          # Colored console helpers
  types/
    index.ts           # CommandOptions
test/                  # Mirrors src/ structure
```

### Layer Rule

`commands/` → `lib/` → `core/`. Never import upward. `lib/` must never import `commander`.

## Patterns

- **DI for testing**: `GitClient` interface injected into lib functions. Tests pass fakes.
- **Dry-run**: Checked in `runIfNeeded()` wrapper — prints command, skips execution.
- **Validation**: Zod in commands layer. `CliError` thrown from lib.
- **Result type**: `Result<T,E>` available in `core/result.ts` but not yet used in git flow.

## Conventions

- **Runtime**: Bun. Use `Bun.spawnSync` in core, `node:child_process` in git-client (historical; prefer Bun going forward).
- **Module**: ESM (`"type": "module"`). Imports use `.js` extension.
- **Formatting**: Biome — 2-space indent, single quotes, trailing commas, semicolons, line width 100.
- **TS strictness**: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`.
- **Build**: `pkgroll` produces dual CJS/ESM + declaration maps.

## Adding a New Command

1. Create `src/lib/<domain>/<feature>.ts` — domain logic, accepts injected clients.
2. Create `src/commands/<domain>/<feature>.command.ts` — Zod schemas, wires to lib, registers with commander.
3. Register in `src/commands/index.ts` via `registerCommands()`.
4. Export from `src/index.ts` if it should be a public API.
5. Add tests in `test/` mirroring the path.

## Current Commands

| Command | Description |
|---|---|
| `jz git rename-branch <old> <new>` | Rename local + remote branch. Flags: `--dry-run`, `--remote`, `--base` |
