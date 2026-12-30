# Metadata Hider

## Project routing and completion

Read [shared Obsidian plugin guidance](/Users/chris/Obsidian/Vault/AI/Skills/_guidance/obsidian-plugins.md) for installation, runtime verification, and completion requirements.

- Identity: **Metadata Hider**, manifest ID `metadata-hider`. Preserve both exactly.
- Entry points: `main.ts`; supporting feature modules in `src/`.
- Existing tests: `tests/`.
- Styling: `styles.css`.
- User behavior: `README.md`.
- Installed runtime: `/Users/chris/Obsidian/Vault/.obsidian/plugins/metadata-hider/`.

After code changes, run these existing checks from the repository root:

```sh
npm run check
```

Run `git diff --check`; preserve unrelated edits and leave changes uncommitted. Documentation-only changes do not require production builds or runtime reloads.
