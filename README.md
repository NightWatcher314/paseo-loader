# Paseo Loader

A lightweight [Paseo](https://paseo.sh) plugin that replaces the turn working dot loader on desktop and web with a spinning symbol, cycling status words, and three pulsing dots.

![Paseo Loader preview](assets/preview.png)

## Features

- **Playful animated indicator**: Six text-variant symbols (`✳ ✧ ❋ ✺ ❖ ✥`) rotating smoothly alongside cycling status words and three pulsing dots.
- **Word modes**: Built-in 156 English verbs (shuffled without adjacent repeats), custom word lists (comma- or newline-separated, any language), or a compact symbol-and-dots mode.
- **Theme-aware colors**: Follows your active Paseo theme accent color by default, or switches to a six-color palette that automatically brightens on dark themes.
- **Configurable native controls**: Keep or hide Paseo's built-in elapsed timer (`turn-working-elapsed`) and in-flight fork button (`assistant-fork-menu-trigger`).
- **Live settings screen**: Native Paseo settings page with a live animation preview and instant sync across connected clients.
- **Plugin-friendly**: Works cleanly alongside `paseo-chat-polish` and respects `prefers-reduced-motion`.

## Installation

Install directly from GitHub:

```bash
paseo plugin add git:NightWatcher314/paseo-loader
```

Or install from a local clone:

```bash
git clone https://github.com/NightWatcher314/paseo-loader.git
cd paseo-loader
paseo plugin install "$(pwd)"
```

## More Paseo plugins

Companion plugins from the same author that pair well with Paseo Loader:

- **[Tree Sidebar](https://github.com/NightWatcher314/paseo-tree-sidebar)** — Agent tree sidebar that nests sub-agents, background tasks, and linked git worktrees under their parent session, with inline search, filtering, pins, and folding.
- **[Custom Title](https://github.com/NightWatcher314/paseo-custom-title)** — Customize global workspace title prompts across all workspaces (including non-Git directories), reusing Paseo's Metadata Generation model.
- **[Reply Quote](https://github.com/NightWatcher314/paseo-reply-quote)** — Quote any part of an agent's reply into the composer, with a selection bar on desktop/web and a quote sheet with turn outline on iOS and Android.
- **[Live Browser](https://github.com/NightWatcher314/paseo-live-browser)** — Shared live Chromium browser on the daemon host that agents drive while you watch and take over from desktop or phone.
- **[Usage Bridge](https://github.com/NightWatcher314/paseo-usage-bridge)** — Bridge any executable script into Paseo Usage to track quotas, rolling windows, and balances from relays or custom APIs.

## Development

```bash
npm install
npm run typecheck
paseo plugin reload paseo-loader
```

## License

[MIT](LICENSE)
