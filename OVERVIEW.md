Replaces Paseo's built-in turn working dot loader on desktop and web with a spinning symbol, cycling status words, and three pulsing dots.

## How it works

On Paseo desktop and web clients, the plugin watches for `[data-testid="turn-working-indicator"]` in the chat timeline, hides the default 2x3 dot grid (along with any third-party overlay inside the same slot), and renders the animated symbol, status word, and pulsing dots in its place. All other turn controls stay intact unless hidden in settings.

## Setup

Requires Paseo 0.17.4 or later. No accounts, API keys, or external tools are needed. After enabling the plugin, open Settings > Paseo Loader (or search for Paseo Loader Settings in the Command Center) to adjust options live without reloading Paseo.

## Settings and capabilities

- Enable or disable the custom loader at any time to fall back to Paseo's default indicator.
- Switch word mode between 156 built-in playful English verbs, a custom comma- or newline-separated word list (supports any language), or a compact symbol-and-dots mode.
- Choose between following the active Paseo theme accent color (default) or cycling through six distinct tones with automatic dark-theme brightening.
- Configure the rotation interval between 2 and 15 seconds (default 5 seconds).
- Keep or hide Paseo's built-in elapsed timer (`turn-working-elapsed`) and in-flight fork button (`assistant-fork-menu-trigger`).
- Preview the live animation directly inside the settings screen.

## Data access and limits

Paseo Loader makes no network requests and collects no telemetry. It stores only its own display preferences on the Paseo daemon host and synchronizes them to connected clients through a plugin subscription. The custom loader applies to Paseo desktop and web clients where the browser DOM is available; native iOS and Android apps continue to show Paseo's built-in loader.

## More Paseo plugins

Companion plugins from the same author that pair well with Paseo Loader:

- **[Tree Sidebar](https://github.com/NightWatcher314/paseo-tree-sidebar)** — Agent tree sidebar that nests sub-agents, background tasks, and linked git worktrees under their parent session, with inline search, filtering, pins, and folding.
- **[Custom Title](https://github.com/NightWatcher314/paseo-custom-title)** — Customize global workspace title prompts across all workspaces (including non-Git directories), reusing Paseo's Metadata Generation model.
- **[Reply Quote](https://github.com/NightWatcher314/paseo-reply-quote)** — Quote any part of an agent's reply into the composer, with a selection bar on desktop/web and a quote sheet with turn outline on iOS and Android.
- **[Live Browser](https://github.com/NightWatcher314/paseo-live-browser)** — Shared live Chromium browser on the daemon host that agents drive while you watch and take over from desktop or phone.
- **[Usage Bridge](https://github.com/NightWatcher314/paseo-usage-bridge)** — Bridge any executable script into Paseo Usage to track quotas, rolling windows, and balances from relays or custom APIs.
