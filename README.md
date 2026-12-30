# Metadata Hider

Metadata Hider keeps Obsidian's Properties UI focused by hiding empty or explicitly selected properties.

This repository is a maintained fork of [Benature/obsidian-metadata-hider](https://github.com/Benature/obsidian-metadata-hider). Benature remains the original author; the fork modernizes the implementation and build tooling for Obsidian 1.13 and later.

## Features

- Hide empty properties in document Properties.
- Optionally hide empty properties in the File Properties side panel.
- Keep selected empty properties visible.
- Hide selected properties when document Properties is inactive or at all times.
- Hide selected properties in File Properties and All Properties.
- Hide the entire Properties section when a configured property is checked or set to the text `true`.
- Automatically fold document Properties when a note opens.
- Temporarily show empty properties from the command palette.
- Preserve and migrate settings from older releases.
- Support Obsidian windows and pop-out documents without global CSS injection.

Metadata Hider only changes presentation. It does not modify note frontmatter or send vault data over the network.

## Compatibility

- Obsidian 1.13.0 or later
- Desktop and mobile (`isDesktopOnly: false`)

## Install this fork

### BRAT

1. Install [BRAT](https://obsidian.md/plugins?id=obsidian42-brat).
2. Choose **Add beta plugin**.
3. Enter `https://github.com/hellozappa/obsidian-metadata-hider`.
4. Enable **Metadata Hider** in **Settings → Community plugins**.

The Community Plugins listing currently points to the original upstream repository, not this fork.

### Manual installation

1. Download `main.js`, `manifest.json`, and `styles.css` from a release.
2. Copy all three files into `<vault>/.obsidian/plugins/metadata-hider/`.
3. Reload community plugins and enable **Metadata Hider**.

## Configure

Open **Settings → Community plugins → Metadata Hider**.

Property names are matched case-insensitively. The “Properties that remain visible” field accepts comma- or line-separated names. Explicit hide rules take precedence over empty-property visibility.

The default `hide` property hides the entire Properties section when it is checked (`hide: true`) or contains the text `true` (`hide: "true"`). Set a different property name or clear the setting to disable the rule. Use **Hide the whole section in File Properties** to control whether the rule also applies to the sidebar.

## Commands

- **Toggle empty property visibility** — temporarily switches between showing empty properties and applying the configured empty-property rules.

## Development

Requirements:

- Node.js 22.12 or later
- npm

Commands:

```sh
npm ci
npm run dev
npm run check
```

`npm run check` runs linting, strict TypeScript checks, unit tests, and a production build. Release tags must exactly match the versions in `package.json`, `manifest.json`, and `versions.json`.

## Release assets

Each GitHub release publishes the three files Obsidian expects:

- `main.js`
- `manifest.json`
- `styles.css`

The release workflow verifies the source, validates version alignment, and creates build-provenance attestations before publishing.

## Support the original author

If Metadata Hider is useful to you, you can support Benature through [Buy Me a Coffee](https://www.buymeacoffee.com/benature).

## License

[MIT](LICENSE)

