import type { PluginServerContext } from "@getpaseo/plugin/server";
import {
  DEFAULT_LOADER_SETTINGS,
  loaderSettings,
  loaderSettingsStream,
  type LoaderSettings,
} from "./shared/settings";

export default function contribute(server: PluginServerContext) {
  const settings = server.registerSettings(loaderSettings);

  server.handle(loaderSettingsStream, async (_input, { push, signal }) => {
    let lastJson = "";
    const emit = async (values: LoaderSettings) => {
      if (signal.aborted) return;
      const json = JSON.stringify(values);
      if (json === lastJson) return;
      lastJson = json;
      await push(values);
    };

    const unsubscribe = settings.subscribe((state) => {
      if (state.status !== "ready") return;
      void emit(state.values);
    });

    try {
      const initial = await settings.read();
      if (lastJson === "") {
        await emit(initial.status === "ready" ? initial.values : DEFAULT_LOADER_SETTINGS);
      }
      if (!signal.aborted) {
        await new Promise<void>((resolve) => {
          signal.addEventListener("abort", () => resolve(), { once: true });
        });
      }
    } finally {
      await unsubscribe();
    }
  });

  return () => {};
}
