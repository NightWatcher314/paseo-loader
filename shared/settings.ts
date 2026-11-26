import { defineSettings, defineSubscription } from "@getpaseo/plugin";
import { z } from "zod";
import { INITIAL_BUILTIN_WORD, RUNNING_WORDS } from "./words";

export const WordModeSchema = z.enum(["builtin", "custom", "symbol-only"]);
export type WordMode = z.infer<typeof WordModeSchema>;

export const ColorModeSchema = z.enum(["theme", "colorful"]);
export type ColorMode = z.infer<typeof ColorModeSchema>;

export const loaderSettingsSchema = z.object({
  enabled: z.boolean().default(true),
  wordMode: WordModeSchema.default("builtin"),
  customWords: z.string().default(""),
  colorMode: ColorModeSchema.default("theme"),
  intervalSeconds: z.number().int().min(1).max(60).default(5),
  showTimer: z.boolean().default(true),
  showFork: z.boolean().default(true),
});

export type LoaderSettings = z.infer<typeof loaderSettingsSchema>;

export const DEFAULT_LOADER_SETTINGS: LoaderSettings = loaderSettingsSchema.parse({});

export const loaderSettings = defineSettings({
  id: "preferences",
  scope: "host",
  version: 1,
  schema: loaderSettingsSchema,
});

export const loaderSettingsStream = defineSubscription({
  name: "loader.settings.watch",
  input: z.object({}),
  event: loaderSettingsSchema,
});

/** Split comma-, Chinese-comma-, or newline-separated custom words into a clean unique list. */
export function parseCustomWords(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(/[\r\n,，、]+/)) {
    const word = part.trim();
    if (!word || seen.has(word)) continue;
    seen.add(word);
    result.push(word);
  }
  return result;
}

export function resolveWordPool(settings: Pick<LoaderSettings, "wordMode" | "customWords">): {
  initialWord: string;
  pool: readonly string[];
  showWord: boolean;
} {
  if (settings.wordMode === "symbol-only") {
    return { initialWord: "", pool: [], showWord: false };
  }
  if (settings.wordMode === "custom") {
    const custom = parseCustomWords(settings.customWords);
    if (custom.length > 0) {
      return { initialWord: custom[0]!, pool: custom, showWord: true };
    }
  }
  return {
    initialWord: INITIAL_BUILTIN_WORD,
    pool: RUNNING_WORDS,
    showWord: true,
  };
}
