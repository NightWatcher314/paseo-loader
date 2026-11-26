import type { PluginClientContext } from "@getpaseo/plugin/client";
import { DEFAULT_LOADER_SETTINGS, loaderSettingsStream } from "./shared/settings";
import { messages } from "./client/i18n";
import { PaseoLoaderSettingsScreen } from "./client/settings";
import { applyPaseoLoaderSettings, startPaseoLoader } from "./client/web";

export default function contribute(client: PluginClientContext) {
  const stopLoader = startPaseoLoader(DEFAULT_LOADER_SETTINGS);

  const subscription = client.subscribe(loaderSettingsStream, {}, (values) => {
    applyPaseoLoaderSettings(values);
  });

  const removeSettingsScreen = client.addSettingsScreen({
    id: "preferences",
    title: messages.message("settings.title"),
    icon: "Sparkles",
    Component: PaseoLoaderSettingsScreen,
  });

  const removeCommand = client.addCommandCenterItem({
    id: "open-settings",
    title: messages.message("command.openSettings"),
    icon: "Sparkles",
    context: "global",
    keywords: ["loader", "spinner", "animation", "working", "加载动画"],
    onSelect({ openSettings }) {
      openSettings("preferences");
    },
  });

  return () => {
    removeCommand();
    removeSettingsScreen();
    subscription();
    stopLoader();
  };
}
