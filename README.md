# Note Tabs Fork

Personal fork of [Joplin Note Tabs](https://github.com/benji300/joplin-note-tabs) for reliable Talon voice commands. It adds direct tab endpoint selection and movement, avoiding repeated navigation and unwanted intermediate entries in Joplin’s Back history.

For the original plugin’s installation, settings and usage, see the [official documentation](https://github.com/benji300/joplin-note-tabs#readme). This repository contains a personal variant; installing the official plugin does not install these additions.

## Added functionality

- [Direct first/last tab selection and movement](docs/fork-features/endpoint-tab-commands.md) — four commands available in Tools → Tabs, the command palette and keyboard shortcut settings.

## Branches and pull requests

- `main` preserves the chosen upstream base (`ea73f68`, Note Tabs 1.4.0 source line).
- `first-last-tab-commands` carries the endpoint functionality and its [internal pull request](https://github.com/dejafait/joplin-note-tabs/pull/1). Each future functionality gets its own branch and open internal PR, stacked on the previous one.
- `release`, the default branch, points to the complete stack’s tip. Its feature index is cumulative.
- [Upstream PR #81](https://github.com/benji300/joplin-note-tabs/pull/81) is maintained alongside the internal PR, using the same feature branch. Internal PRs remain open; the upstream contribution is separate.

## License

[MIT](LICENSE). Original plugin copyright © 2021 Benjamin Seifert; original artwork is retained unchanged.
