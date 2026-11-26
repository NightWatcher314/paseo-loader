import { Platform } from "react-native";
import {
  DEFAULT_LOADER_SETTINGS,
  resolveWordPool,
  type LoaderSettings,
} from "../shared/settings";
import { COLOR_PALETTE, RUNNING_SYMBOLS, shuffleWords } from "../shared/words";

interface DomStyle {
  getPropertyValue(name: string): string;
}

interface DomElement {
  readonly isConnected: boolean;
  readonly firstElementChild: DomElement | null;
  readonly parentElement: DomElement | null;
  readonly children: ArrayLike<DomElement>;
  id: string;
  textContent: string | null;
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  getAttribute(name: string): string | null;
  hasAttribute(name: string): boolean;
  appendChild<T extends DomElement>(node: T): T;
  remove(): void;
  querySelector(selector: string): DomElement | null;
  querySelectorAll(selector: string): ArrayLike<DomElement>;
  closest(selector: string): DomElement | null;
}

interface WebDocument {
  readonly documentElement: DomElement;
  readonly head: DomElement | null;
  readonly body: DomElement | null;
  createElement(tag: string): DomElement;
  getElementById(id: string): DomElement | null;
  querySelectorAll(selector: string): ArrayLike<DomElement>;
}

interface MutationRecordLike {
  readonly target: unknown;
}

interface MutationObserverLike {
  observe(
    target: DomElement,
    options: {
      childList?: boolean;
      subtree?: boolean;
      attributes?: boolean;
      attributeFilter?: string[];
      characterData?: boolean;
    },
  ): void;
  disconnect(): void;
}

interface MediaQueryListLike {
  readonly matches: boolean;
  addEventListener?(type: "change", cb: () => void): void;
  removeEventListener?(type: "change", cb: () => void): void;
}

declare const document: WebDocument | undefined;
declare const MutationObserver:
  | (new (callback: (records: readonly MutationRecordLike[]) => void) => MutationObserverLike)
  | undefined;
declare function getComputedStyle(el: DomElement): DomStyle;
declare function matchMedia(query: string): MediaQueryListLike;
declare function setInterval(cb: () => void, ms: number): number;
declare function clearInterval(id: number): void;
declare function setTimeout(cb: () => void, ms: number): number;
declare function clearTimeout(id: number): void;
declare const requestAnimationFrame: ((cb: () => void) => number) | undefined;
declare const cancelAnimationFrame: ((id: number) => void) | undefined;

const STYLE_ID = "paseo-loader-style";
const INDICATOR_SELECTOR = '[data-testid="turn-working-indicator"]';
const FORK_TRIGGER_SELECTOR = '[data-testid="assistant-fork-menu-trigger"]';

const TONE_RULES = COLOR_PALETTE.map(
  (hex, index) =>
    `html[data-pl-color="colorful"] [data-pl-root="1"][data-pl-tone="${index}"] { --pl-tone: ${hex}; }`,
).join("\n");

const LOADER_CSS = `
html[data-pl-enabled="1"] [data-testid="turn-working-indicator"] > div > [data-pl-slot="1"] {
  width: auto !important;
  max-width: none !important;
  flex-shrink: 0 !important;
  margin-left: 0 !important;
  display: inline-flex !important;
  align-items: center !important;
}
html[data-pl-enabled="1"] [data-testid="turn-working-indicator"] > div > [data-pl-slot="1"] > :not([data-pl-root="1"]) {
  display: none !important;
}
html[data-pl-enabled="1"] [data-testid="turn-working-indicator"] > div {
  height: auto !important;
  min-height: 24px !important;
}
html[data-pl-enabled="1"][data-pl-hide-timer="1"] [data-testid="turn-working-indicator"] [data-testid="turn-working-elapsed"] {
  display: none !important;
}
html[data-pl-enabled="1"][data-pl-hide-fork="1"] [data-testid="turn-working-indicator"] [data-pl-fork-slot="1"],
html[data-pl-enabled="1"][data-pl-hide-fork="1"] [data-testid="turn-working-indicator"] [data-testid="assistant-fork-menu-trigger"] {
  display: none !important;
}
[data-pl-root="1"] {
  --pl-tone: var(--colors-accent, var(--colors-foreground, currentColor));
  display: inline-flex;
  align-items: center;
  color: var(--pl-tone);
  font-size: 14px;
  font-weight: 500;
  line-height: 24px;
  user-select: none;
}
${TONE_RULES}
html[data-pl-color="colorful"][data-pl-dark="1"] [data-pl-root="1"] {
  color: color-mix(in srgb, var(--pl-tone), white 35%);
}
[data-pl-visual="1"] {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
[data-pl-symbol="1"] {
  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 24px;
  font-size: 21px;
  line-height: 1;
  transform-origin: center;
  animation: pl-turn 5s linear infinite;
}
[data-pl-word="1"] {
  white-space: nowrap;
}
html[data-pl-word-mode="symbol-only"] [data-pl-word="1"] {
  display: none;
}
[data-pl-dots="1"] {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
[data-pl-dots="1"] > i {
  display: block;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: currentColor;
  animation: pl-pulse 1.5s ease-in-out infinite;
}
[data-pl-dots="1"] > i:nth-child(2) { animation-delay: 0.2s; }
[data-pl-dots="1"] > i:nth-child(3) { animation-delay: 0.4s; }
@keyframes pl-turn {
  to { transform: rotate(360deg); }
}
@keyframes pl-pulse {
  0%, 70%, 100% { opacity: 0.3; }
  35% { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  [data-pl-symbol="1"],
  [data-pl-dots="1"] > i {
    animation: none !important;
  }
}
`;

interface MountedIndicator {
  slot: DomElement;
  root: DomElement;
  symbolEl: DomElement;
  wordEl: DomElement;
  variant: number;
  previous: string;
  deck: string[];
  timerId: number | null;
}

interface Controller {
  apply(settings: LoaderSettings): void;
  dispose(): void;
}

let activeController: Controller | null = null;
let latestSettings: LoaderSettings = DEFAULT_LOADER_SETTINGS;

function parseRgbSum(color: string): number | null {
  const trimmed = color.trim();
  const hex6 = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(trimmed);
  if (hex6) {
    return parseInt(hex6[1]!, 16) + parseInt(hex6[2]!, 16) + parseInt(hex6[3]!, 16);
  }
  const hex3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(trimmed);
  if (hex3) {
    return (
      parseInt(hex3[1]! + hex3[1]!, 16) +
      parseInt(hex3[2]! + hex3[2]!, 16) +
      parseInt(hex3[3]! + hex3[3]!, 16)
    );
  }
  const rgb = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(trimmed);
  if (rgb) {
    return Number(rgb[1]) + Number(rgb[2]) + Number(rgb[3]);
  }
  return null;
}

function detectDarkTheme(doc: WebDocument): boolean {
  try {
    const surface0 = getComputedStyle(doc.documentElement).getPropertyValue("--colors-surface0");
    const sum = parseRgbSum(surface0);
    if (sum !== null) return sum < 384;
  } catch {
    // Fall back to media query below.
  }
  try {
    return matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

function createController(doc: WebDocument): Controller {
  let settings: LoaderSettings = latestSettings;
  const mounted = new Map<DomElement, MountedIndicator>();
  let scheduledFrame: number | null = null;
  let scheduledTimeout: number | null = null;

  const styleEl = doc.getElementById(STYLE_ID) ?? doc.createElement("style");
  styleEl.id = STYLE_ID;
  styleEl.textContent = LOADER_CSS;
  if (!styleEl.parentElement && doc.head) {
    doc.head.appendChild(styleEl);
  }

  const syncDarkAttribute = () => {
    if (detectDarkTheme(doc)) {
      doc.documentElement.setAttribute("data-pl-dark", "1");
    } else {
      doc.documentElement.removeAttribute("data-pl-dark");
    }
  };

  const syncRootAttributes = () => {
    const html = doc.documentElement;
    if (settings.enabled) {
      html.setAttribute("data-pl-enabled", "1");
    } else {
      html.removeAttribute("data-pl-enabled");
    }
    html.setAttribute("data-pl-color", settings.colorMode);
    if (settings.showTimer) {
      html.removeAttribute("data-pl-hide-timer");
    } else {
      html.setAttribute("data-pl-hide-timer", "1");
    }
    if (settings.showFork) {
      html.removeAttribute("data-pl-hide-fork");
    } else {
      html.setAttribute("data-pl-hide-fork", "1");
    }
    if (settings.wordMode === "symbol-only") {
      html.setAttribute("data-pl-word-mode", "symbol-only");
    } else {
      html.removeAttribute("data-pl-word-mode");
    }
    syncDarkAttribute();
  };

  const renderInstance = (instance: MountedIndicator) => {
    instance.root.setAttribute("data-pl-tone", String(instance.variant));
    instance.symbolEl.textContent = `${RUNNING_SYMBOLS[instance.variant]}︎`;
    instance.wordEl.textContent = instance.previous;
    if (settings.wordMode === "builtin") {
      instance.wordEl.setAttribute("lang", "en");
    } else {
      instance.wordEl.removeAttribute("lang");
    }
  };

  const stopTimer = (instance: MountedIndicator) => {
    if (instance.timerId !== null) {
      clearInterval(instance.timerId);
      instance.timerId = null;
    }
  };

  const startTimer = (instance: MountedIndicator) => {
    stopTimer(instance);
    const intervalMs = Math.max(1, settings.intervalSeconds) * 1000;
    instance.timerId = setInterval(() => {
      if (!instance.root.isConnected) {
        stopTimer(instance);
        mounted.delete(instance.slot);
        return;
      }
      const { pool, showWord } = resolveWordPool(settings);
      if (showWord && pool.length > 0) {
        if (pool.length === 1) {
          instance.previous = pool[0]!;
        } else {
          if (instance.deck.length === 0) {
            instance.deck = shuffleWords(pool, instance.previous);
          }
          instance.previous = instance.deck.shift()!;
        }
      } else {
        instance.previous = "";
      }
      instance.variant = (instance.variant + 1) % RUNNING_SYMBOLS.length;
      renderInstance(instance);
    }, intervalMs);
  };

  const resetInstanceWords = (instance: MountedIndicator) => {
    const { initialWord, pool, showWord } = resolveWordPool(settings);
    instance.previous = showWord ? initialWord : "";
    instance.deck = showWord && pool.length > 1 ? shuffleWords(pool, initialWord) : [];
    renderInstance(instance);
    startTimer(instance);
  };

  const unmountInstance = (slot: DomElement, instance: MountedIndicator) => {
    stopTimer(instance);
    if (instance.root.isConnected) {
      instance.root.remove();
    }
    slot.removeAttribute("data-pl-slot");
    mounted.delete(slot);
  };

  const unmountAll = () => {
    for (const [slot, instance] of Array.from(mounted.entries())) {
      unmountInstance(slot, instance);
    }
    for (const forkSlot of Array.from(doc.querySelectorAll('[data-pl-fork-slot="1"]'))) {
      forkSlot.removeAttribute("data-pl-fork-slot");
    }
  };

  const mountSlot = (slot: DomElement) => {
    const existing = mounted.get(slot);
    if (existing) {
      if (existing.root.isConnected) return;
      stopTimer(existing);
      mounted.delete(slot);
    }

    for (const stray of Array.from(slot.querySelectorAll('[data-pl-root="1"]'))) {
      stray.remove();
    }

    slot.setAttribute("data-pl-slot", "1");

    const root = doc.createElement("span");
    root.setAttribute("data-pl-root", "1");
    root.setAttribute("role", "status");

    const visual = doc.createElement("span");
    visual.setAttribute("data-pl-visual", "1");
    visual.setAttribute("aria-hidden", "true");

    const symbolEl = doc.createElement("span");
    symbolEl.setAttribute("data-pl-symbol", "1");

    const wordEl = doc.createElement("span");
    wordEl.setAttribute("data-pl-word", "1");
    wordEl.setAttribute("translate", "no");

    const dotsEl = doc.createElement("span");
    dotsEl.setAttribute("data-pl-dots", "1");
    dotsEl.appendChild(doc.createElement("i"));
    dotsEl.appendChild(doc.createElement("i"));
    dotsEl.appendChild(doc.createElement("i"));

    visual.appendChild(symbolEl);
    visual.appendChild(wordEl);
    visual.appendChild(dotsEl);
    root.appendChild(visual);
    slot.appendChild(root);

    const { initialWord, pool, showWord } = resolveWordPool(settings);
    const instance: MountedIndicator = {
      slot,
      root,
      symbolEl,
      wordEl,
      variant: 0,
      previous: showWord ? initialWord : "",
      deck: showWord && pool.length > 1 ? shuffleWords(pool, initialWord) : [],
      timerId: null,
    };
    renderInstance(instance);
    startTimer(instance);
    mounted.set(slot, instance);
  };

  const scan = () => {
    for (const [slot, instance] of Array.from(mounted.entries())) {
      if (!slot.isConnected || !instance.root.isConnected) {
        stopTimer(instance);
        mounted.delete(slot);
      }
    }

    if (!settings.enabled) {
      unmountAll();
      return;
    }

    const indicators = Array.from(doc.querySelectorAll(INDICATOR_SELECTOR));
    for (const indicator of indicators) {
      const content = indicator.firstElementChild;
      if (!content) continue;
      const loaderSlot = content.firstElementChild;
      if (loaderSlot) {
        mountSlot(loaderSlot);
      }
      for (const child of Array.from(content.children)) {
        if (child === loaderSlot) continue;
        if (
          child.getAttribute("data-testid") === "assistant-fork-menu-trigger" ||
          child.querySelector(FORK_TRIGGER_SELECTOR)
        ) {
          if (!child.hasAttribute("data-pl-fork-slot")) {
            child.setAttribute("data-pl-fork-slot", "1");
          }
        }
      }
    }
  };

  const scheduleScan = () => {
    if (scheduledFrame !== null || scheduledTimeout !== null) return;
    if (typeof requestAnimationFrame === "function") {
      scheduledFrame = requestAnimationFrame(() => {
        scheduledFrame = null;
        scan();
      });
    } else {
      scheduledTimeout = setTimeout(() => {
        scheduledTimeout = null;
        scan();
      }, 16);
    }
  };

  let domObserver: MutationObserverLike | null = null;
  let themeObserver: MutationObserverLike | null = null;
  if (typeof MutationObserver === "function") {
    domObserver = new MutationObserver((records) => {
      for (const record of records) {
        const target = record.target as DomElement | null;
        if (target && typeof target.closest === "function" && target.closest('[data-pl-root="1"]')) {
          continue;
        }
        scheduleScan();
        return;
      }
    });
    const observeRoot = doc.body ?? doc.documentElement;
    domObserver.observe(observeRoot, { childList: true, subtree: true });

    themeObserver = new MutationObserver(syncDarkAttribute);
    themeObserver.observe(doc.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });
    if (doc.head) {
      themeObserver.observe(doc.head, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }
  }

  let colorSchemeQuery: MediaQueryListLike | null = null;
  try {
    colorSchemeQuery = matchMedia("(prefers-color-scheme: dark)");
    colorSchemeQuery.addEventListener?.("change", syncDarkAttribute);
  } catch {
    colorSchemeQuery = null;
  }

  syncRootAttributes();
  scan();

  return {
    apply(next: LoaderSettings) {
      const prev = settings;
      settings = next;
      syncRootAttributes();

      if (!next.enabled) {
        unmountAll();
        return;
      }

      const poolChanged =
        prev.wordMode !== next.wordMode || prev.customWords !== next.customWords;
      const intervalChanged = prev.intervalSeconds !== next.intervalSeconds;

      if (!prev.enabled) {
        scan();
        return;
      }

      if (poolChanged) {
        for (const instance of mounted.values()) {
          resetInstanceWords(instance);
        }
      } else if (intervalChanged) {
        for (const instance of mounted.values()) {
          startTimer(instance);
        }
      }
      scan();
    },
    dispose() {
      if (scheduledFrame !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(scheduledFrame);
        scheduledFrame = null;
      }
      if (scheduledTimeout !== null) {
        clearTimeout(scheduledTimeout);
        scheduledTimeout = null;
      }
      domObserver?.disconnect();
      themeObserver?.disconnect();
      colorSchemeQuery?.removeEventListener?.("change", syncDarkAttribute);
      unmountAll();
      styleEl.remove();
      const html = doc.documentElement;
      html.removeAttribute("data-pl-enabled");
      html.removeAttribute("data-pl-color");
      html.removeAttribute("data-pl-dark");
      html.removeAttribute("data-pl-hide-timer");
      html.removeAttribute("data-pl-hide-fork");
      html.removeAttribute("data-pl-word-mode");
    },
  };
}

export function startPaseoLoader(initial: LoaderSettings = DEFAULT_LOADER_SETTINGS): () => void {
  latestSettings = initial;
  if (Platform.OS !== "web" || typeof document === "undefined") {
    return () => {};
  }
  activeController?.dispose();
  activeController = createController(document);
  return () => {
    activeController?.dispose();
    activeController = null;
  };
}

export function applyPaseoLoaderSettings(settings: LoaderSettings): void {
  latestSettings = settings;
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  activeController?.apply(settings);
}
