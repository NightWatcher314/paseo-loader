import { defineTranslations } from "@getpaseo/plugin/client";

export const messages = defineTranslations({
  resources: {
    en: {
      settings: {
        title: "Paseo Loader",
        loading: "Loading settings...",
      },
      command: {
        openSettings: "Paseo Loader Settings",
      },
      preview: {
        enabled: "Live preview (active)",
        disabled: "Live preview (disabled, showing Paseo's default dots)",
        nativePlaceholder: "••• Paseo default dot loader",
      },
      section: {
        animation: "Loading animation",
        customWords: "Custom words",
        nativeControls: "Paseo native elements",
      },
      field: {
        enabledLabel: "Enable Paseo Loader",
        enabledHint:
          "Replaces Paseo's 2x3 working dot grid on desktop and web, and hides third-party loader overlays in the same slot.",
        wordModeLabel: "Word mode",
        wordModeHint:
          "Choose between the 156 built-in English verbs, your custom word list, or a compact symbol-and-dots indicator.",
        wordModeEmptyFallback:
          "Custom word list is empty. Falling back to the 156 built-in English verbs until you add words below.",
        colorModeLabel: "Color scheme",
        colorModeHint:
          "Follow the active Paseo theme accent color by default, or cycle through six tones (automatically brightened on dark themes).",
        intervalLabel: "Rotation interval",
        intervalHint: "How often the symbol, status word, and color cycle advance.",
        customWordsLabel: "Custom word list",
        customWordsHint:
          "Separate words with commas or line breaks ({{count}} parsed). Takes effect when Word mode is set to Custom words.",
        customWordsPlaceholder: "e.g. Brewing, Crafting, Thinking",
        saveWordsLabel: "Save custom words",
        saveWordsDirty: "Unsaved changes.",
        saveWordsSaved: "{{count}} custom words saved.",
        saveWordsEmpty: "Leave empty to fall back to the 156 built-in verbs.",
        saveButton: "Save",
        savingButton: "Saving...",
        showTimerLabel: "Keep elapsed timer",
        showTimerHint: "Show Paseo's live elapsed duration next to the loader.",
        showForkLabel: "Keep fork button",
        showForkHint: "Show Paseo's in-flight fork menu button next to the loader.",
        resetLabel: "Reset to defaults",
        resetHint:
          "Restore built-in 156 verbs, theme accent color, 5-second interval, and visible timer and fork controls.",
        resetButton: "Reset",
      },
      option: {
        wordBuiltin: "Built-in verbs (156)",
        wordCustom: "Custom words",
        wordSymbolOnly: "Symbol and dots only",
        colorTheme: "Follow Paseo theme",
        colorColorful: "6-color cycle",
        seconds: "{{seconds}}s",
        secondsDefault: "{{seconds}}s (default)",
      },
    },
    "zh-CN": {
      settings: {
        title: "Paseo Loader",
        loading: "正在读取设置…",
      },
      command: {
        openSettings: "Paseo Loader 设置",
      },
      preview: {
        enabled: "实时预览（已启用）",
        disabled: "实时预览（已停用，当前回退 Paseo 默认点阵）",
        nativePlaceholder: "••• Paseo 原生加载点阵",
      },
      section: {
        animation: "加载动画",
        customWords: "自定义词库",
        nativeControls: "Paseo 原生元素",
      },
      field: {
        enabledLabel: "启用 Paseo Loader",
        enabledHint:
          "在 Paseo 桌面端与 Web 端替换回复生成时的 2×3 点阵，并自动屏蔽同槽位的第三方加载覆盖层。",
        wordModeLabel: "动词模式",
        wordModeHint:
          "选择内置 156 个英文趣味动词、自定义词库，或仅保留旋转符号与三点脉冲。",
        wordModeEmptyFallback:
          "当前自定义词库为空，将自动回退至内置 156 个英文动词，直到下方添加自定义词。",
        colorModeLabel: "配色方案",
        colorModeHint:
          "默认跟随 Paseo 当前主题强调色；切换为 6 色轮换时，深色主题会自动提亮 35%。",
        intervalLabel: "切换间隔",
        intervalHint: "旋转符号、状态词与配色每次轮换的时间间隔。",
        customWordsLabel: "自定义动词列表",
        customWordsHint:
          "支持逗号、中文逗号、顿号或换行分隔（当前解析 {{count}} 个词）。上方「动词模式」选为「自定义词库」后生效。",
        customWordsPlaceholder: "例如：琢磨中, 推演中, 构思中, Cogitating",
        saveWordsLabel: "保存自定义词库",
        saveWordsDirty: "有未保存的词库修改。",
        saveWordsSaved: "已保存 {{count}} 个自定义词。",
        saveWordsEmpty: "留空时自动回退内置 156 个英文动词。",
        saveButton: "保存",
        savingButton: "保存中…",
        showTimerLabel: "保留原计时器",
        showTimerHint: "显示当前回复已运行时间（turn-working-elapsed）。",
        showForkLabel: "保留原 Fork 按钮",
        showForkHint: "显示回复生成期间的 Fork 菜单按钮（assistant-fork-menu-trigger）。",
        resetLabel: "恢复默认设置",
        resetHint:
          "重置为：内置 156 英文动词、跟随 Paseo 主题色、5 秒间隔、保留计时器与 Fork 按钮。",
        resetButton: "重置",
      },
      option: {
        wordBuiltin: "内置 156 英文动词",
        wordCustom: "自定义词库",
        wordSymbolOnly: "仅符号与三点",
        colorTheme: "跟随 Paseo 主题色",
        colorColorful: "6 色轮换",
        seconds: "{{seconds}} 秒",
        secondsDefault: "{{seconds}} 秒（默认）",
      },
    },
  },
});
