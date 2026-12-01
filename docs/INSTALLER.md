# Installer guarantees and limits

The CLI uses only Node's filesystem APIs and bundled files. There is no network fetch, telemetry, shell execution, package-manager invocation or lifecycle installation script. `--cwd` selects an existing project; omitting it selects the current directory. `--dry-run` performs validation and returns a plan without creating directories.

Destinations are an allowlisted set for core source and registered skill folders. Names and flags are validated; arbitrary skill paths are rejected. Each destination is checked for project containment. Symbolic links and Windows junctions are rejected in the destination ancestry, including the target root. Existing files must be byte-identical or installation stops before writes. Directories where a file is expected are conflicts.

All writes use exclusive creation (`wx`), so a file introduced after preflight is not overwritten. An ordinary write failure triggers best-effort cleanup of files this invocation created, only if their content still matches what it wrote, followed by removal of empty directories it created. Existing files and changed files are preserved. Every installed skill and the copied component source carry the original MIT license.

This is not a filesystem transaction or protection against a hostile concurrent process. Do not run installations concurrently into the same project. Concurrent directory/link swaps remain outside the guarantee; Node's portable path APIs cannot eliminate every such race. An abrupt process termination or machine failure may leave a partial install. Rerun to complete identical files, or inspect the printed/planned paths before manual recovery. There is no automatic recursive deletion of user projects and no force-overwrite option.

Install scope is project-local only. Global skill installation, uninstall, custom component destinations and arbitrary remote registries are intentionally not implemented in this scaffold. Existing `CLAUDE.md`, `AGENTS.md`, package.json, lockfiles and non-Aether skills are never changed by the CLI.
