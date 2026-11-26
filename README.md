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

## Development

```bash
npm install
npm run typecheck
paseo plugin reload paseo-loader
```

## License

[MIT](LICENSE)
