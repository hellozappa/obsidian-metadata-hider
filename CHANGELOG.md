# Changelog

## 1.1.0 - 2026-10-02

- Modernize the plugin for Obsidian 1.13 with declarative settings definitions.
- Replace dynamically generated CSS and global document listeners with scoped per-window controllers.
- Add strict settings validation and migration for legacy hidden-property fields.
- Correct empty-value handling so valid values such as unchecked checkboxes and zero are preserved.
- Support File Properties, All Properties, and pop-out windows without applying rules to Bases.
- Remove use of Obsidian's private command registry for automatic folding.
- Add strict TypeScript, current ESLint rules, unit tests, CI, release validation, and provenance attestations.
- Document the maintained fork, runtime requirements, privacy boundary, and release assets.

## 1.0.0-b1
- [feature] support [#4](https://github.com/Benature/obsidian-metadata-hider/issues/4)
- [update] refactor settings structure

## 0.1.4
- [feature] auto fold table #6

## 0.1.3
- [feature] Provide option to not hide empty properties #5

## 0.1.2
- [fix] verbose console

## 0.1.1
- [fix] #3

## 0.1.0
- [feature] display all metadata properties when the metadata properties is focused.
- [updated] ignore `\n` in settings.

## 0.0.8
- [fix] `onunload`: remove style tag

## 0.0.7
- [updated] directly write to document, rather than to snippet file.

## 0.0.6
- [fix] bug: always show when sidebar is false

## 0.0.5
- [fix] case when setting text is empty
- [updated] Chinese language support
- [feature] hide the whole metadata table

## 0.0.4
- [updated] setting: whether to hide empty metadata in sidebar.

## 0.0.3
- [fix] allow all metadata shown in side leaf.

## 0.0.2
- In order to publish in plugin community, I need to change plugin ID as requested. (<https://github.com/obsidianmd/obsidian-releases/pull/2878>)

## 0.0.1
- Basic feature: hide custom metadata
