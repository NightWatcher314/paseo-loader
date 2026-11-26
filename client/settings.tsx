import { useSettings, useTranslation, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import {
  SettingsAction,
  SettingsCard,
  SettingsInput,
  SettingsSection,
  SettingsSelect,
  SettingsSwitch,
  type SettingsInputHandle,
} from "@getpaseo/plugin/client/ui";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Text, View } from "react-native";
import {
  DEFAULT_LOADER_SETTINGS,
  loaderSettings,
  parseCustomWords,
  resolveWordPool,
  type ColorMode,
  type LoaderSettings,
  type WordMode,
} from "../shared/settings";
import { COLOR_PALETTE, RUNNING_SYMBOLS, shuffleWords } from "../shared/words";
import { messages } from "./i18n";
import { applyPaseoLoaderSettings } from "./web";

const INTERVAL_VALUES = [2, 3, 5, 6, 8, 10, 15] as const;

function isDarkHex(hex: string): boolean {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return false;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return r + g + b < 384;
}

function mixWithWhite(hex: string, ratio: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const parts = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16);
    const mixed = Math.round(channel * (1 - ratio) + 255 * ratio);
    return mixed.toString(16).padStart(2, "0");
  });
  return `#${parts.join("")}`;
}

function LoaderPreview({
  values,
  theme,
}: {
  values: LoaderSettings;
  theme: PluginSurfaceProps["theme"];
}) {
  const { t } = useTranslation(messages);
  const { initialWord, pool, showWord } = useMemo(
    () => resolveWordPool(values),
    [values.wordMode, values.customWords],
  );
  const [frame, setFrame] = useState(() => ({ word: initialWord, variant: 0 }));
  const spin = useRef(new Animated.Value(0)).current;
  const dot0 = useRef(new Animated.Value(0.3)).current;
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    setFrame((current) => ({ word: initialWord, variant: current.variant }));
  }, [initialWord]);

  useEffect(() => {
    if (!values.enabled) return;
    let previous = initialWord;
    let deck = showWord && pool.length > 1 ? shuffleWords(pool, previous) : [];
    const timer = setInterval(() => {
      let nextWord = "";
      if (showWord && pool.length > 0) {
        if (pool.length === 1) {
          nextWord = pool[0]!;
        } else {
          if (deck.length === 0) deck = shuffleWords(pool, previous);
          nextWord = deck.shift()!;
        }
      }
      previous = nextWord;
      setFrame((current) => ({
        word: nextWord,
        variant: (current.variant + 1) % RUNNING_SYMBOLS.length,
      }));
    }, Math.max(1, values.intervalSeconds) * 1000);
    return () => clearInterval(timer);
  }, [values.enabled, values.intervalSeconds, initialWord, pool, showWord]);

  useEffect(() => {
    if (!values.enabled) return;
    spin.setValue(0);
    const spinLoop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 5000,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );
    const pulseDot = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, {
            toValue: 1,
            duration: 525,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(dot, {
            toValue: 0.3,
            duration: 525,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.delay(Math.max(0, 450 - delay)),
        ]),
      );
    const loops = [
      spinLoop,
      pulseDot(dot0, 0),
      pulseDot(dot1, 200),
      pulseDot(dot2, 400),
    ];
    for (const loop of loops) loop.start();
    return () => {
      for (const loop of loops) loop.stop();
    };
  }, [values.enabled, spin, dot0, dot1, dot2]);

  const rotation = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const dark = isDarkHex(theme.colors.surface0);
  const activeColor =
    values.colorMode === "colorful"
      ? dark
        ? mixWithWhite(COLOR_PALETTE[frame.variant]!, 0.35)
        : COLOR_PALETTE[frame.variant]!
      : theme.colors.accent;

  return (
    <View
      style={{
        padding: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surface1,
        gap: 8,
      }}
    >
      <Text style={{ color: theme.colors.foregroundMuted, fontSize: 12 }}>
        {values.enabled ? t("preview.enabled") : t("preview.disabled")}
      </Text>
      <View
        style={{
          minHeight: 28,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
        }}
      >
        {values.enabled ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Animated.Text
              style={{
                width: 22,
                textAlign: "center",
                fontSize: 21,
                lineHeight: 24,
                color: activeColor,
                transform: [{ rotate: rotation }],
              }}
            >
              {`${RUNNING_SYMBOLS[frame.variant]}︎`}
            </Animated.Text>
            {showWord ? (
              <Text
                style={{
                  color: activeColor,
                  fontSize: 14,
                  fontWeight: "500",
                  lineHeight: 24,
                }}
              >
                {frame.word}
              </Text>
            ) : null}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
              {[dot0, dot1, dot2].map((opacity, index) => (
                <Animated.View
                  key={index}
                  style={{
                    width: 3,
                    height: 3,
                    borderRadius: 1.5,
                    backgroundColor: activeColor,
                    opacity,
                  }}
                />
              ))}
            </View>
          </View>
        ) : (
          <Text style={{ color: theme.colors.foregroundMuted, fontSize: 13 }}>
            {t("preview.nativePlaceholder")}
          </Text>
        )}
        {values.showFork ? (
          <Text style={{ color: theme.colors.foregroundMuted, fontSize: 12 }}>[Fork]</Text>
        ) : null}
        {values.showTimer ? (
          <Text style={{ color: theme.colors.foregroundMuted, fontSize: 12 }}>12s</Text>
        ) : null}
      </View>
    </View>
  );
}

export function PaseoLoaderSettingsScreen({ theme }: PluginSurfaceProps) {
  const { t } = useTranslation(messages);
  const settings = useSettings(loaderSettings);
  const [draftWords, setDraftWords] = useState<string | null>(null);
  const inputRef = useRef<SettingsInputHandle | null>(null);

  const wordModeOptions = useMemo<readonly { label: string; value: WordMode }[]>(
    () => [
      { value: "builtin", label: t("option.wordBuiltin") },
      { value: "custom", label: t("option.wordCustom") },
      { value: "symbol-only", label: t("option.wordSymbolOnly") },
    ],
    [t],
  );

  const colorModeOptions = useMemo<readonly { label: string; value: ColorMode }[]>(
    () => [
      { value: "theme", label: t("option.colorTheme") },
      { value: "colorful", label: t("option.colorColorful") },
    ],
    [t],
  );

  const intervalOptions = useMemo<readonly { label: string; value: string }[]>(
    () =>
      INTERVAL_VALUES.map((seconds) => ({
        value: String(seconds),
        label:
          seconds === DEFAULT_LOADER_SETTINGS.intervalSeconds
            ? t("option.secondsDefault", { seconds })
            : t("option.seconds", { seconds }),
      })),
    [t],
  );

  if (settings.status === "loading") {
    return (
      <View style={{ padding: 16 }}>
        <Text style={{ color: theme.colors.foregroundMuted, fontSize: 13 }}>
          {t("settings.loading")}
        </Text>
      </View>
    );
  }

  if (settings.status !== "ready") {
    return (
      <View style={{ padding: 16, gap: 12 }}>
        <Text style={{ color: theme.colors.statusDanger, fontSize: 13 }}>
          {settings.error}
        </Text>
      </View>
    );
  }

  const { values, revision, save, reset, saving } = settings;
  const effectiveDraft = draftWords ?? values.customWords;
  const parsedCustom = parseCustomWords(effectiveDraft);
  const wordsDirty = draftWords !== null && draftWords !== values.customWords;

  const commit = (patch: Partial<LoaderSettings>) => {
    const next: LoaderSettings = { ...values, ...patch };
    applyPaseoLoaderSettings(next);
    void save(next, revision);
  };

  return (
    <View style={{ gap: 16 }}>
      <LoaderPreview values={values} theme={theme} />

      <SettingsSection title={t("section.animation")}>
        <SettingsCard>
          <SettingsSwitch
            label={t("field.enabledLabel")}
            hint={t("field.enabledHint")}
            value={values.enabled}
            onValueChange={(enabled) => commit({ enabled })}
          />
          <SettingsSelect
            label={t("field.wordModeLabel")}
            hint={
              values.wordMode === "custom" && parsedCustom.length === 0
                ? t("field.wordModeEmptyFallback")
                : t("field.wordModeHint")
            }
            value={values.wordMode}
            options={wordModeOptions}
            onValueChange={(wordMode) => commit({ wordMode })}
          />
          <SettingsSelect
            label={t("field.colorModeLabel")}
            hint={t("field.colorModeHint")}
            value={values.colorMode}
            options={colorModeOptions}
            onValueChange={(colorMode) => commit({ colorMode })}
          />
          <SettingsSelect
            label={t("field.intervalLabel")}
            hint={t("field.intervalHint")}
            value={String(values.intervalSeconds)}
            options={intervalOptions}
            onValueChange={(raw) => {
              const parsed = Number(raw);
              if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 60) {
                commit({ intervalSeconds: parsed });
              }
            }}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title={t("section.customWords")}>
        <SettingsCard>
          <SettingsInput
            ref={inputRef}
            label={t("field.customWordsLabel")}
            hint={t("field.customWordsHint", { count: parsedCustom.length })}
            initialValue={values.customWords}
            placeholder={t("field.customWordsPlaceholder")}
            onChangeText={setDraftWords}
          />
          <SettingsAction
            label={t("field.saveWordsLabel")}
            hint={
              wordsDirty
                ? t("field.saveWordsDirty")
                : parsedCustom.length > 0
                  ? t("field.saveWordsSaved", { count: parsedCustom.length })
                  : t("field.saveWordsEmpty")
            }
            actionLabel={saving ? t("field.savingButton") : t("field.saveButton")}
            disabled={!wordsDirty || saving}
            onPress={() => {
              if (draftWords === null) return;
              commit({ customWords: draftWords });
              setDraftWords(null);
            }}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title={t("section.nativeControls")}>
        <SettingsCard>
          <SettingsSwitch
            label={t("field.showTimerLabel")}
            hint={t("field.showTimerHint")}
            value={values.showTimer}
            onValueChange={(showTimer) => commit({ showTimer })}
          />
          <SettingsSwitch
            label={t("field.showForkLabel")}
            hint={t("field.showForkHint")}
            value={values.showFork}
            onValueChange={(showFork) => commit({ showFork })}
          />
          <SettingsAction
            label={t("field.resetLabel")}
            hint={t("field.resetHint")}
            actionLabel={t("field.resetButton")}
            disabled={saving}
            onPress={() => {
              setDraftWords(null);
              inputRef.current?.replaceText("");
              applyPaseoLoaderSettings(DEFAULT_LOADER_SETTINGS);
              void reset();
            }}
          />
        </SettingsCard>
      </SettingsSection>
    </View>
  );
}
