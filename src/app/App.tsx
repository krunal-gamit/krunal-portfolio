import { useEffect, useRef, useState } from "react";
import { AppProvider, useApp, ToastProvider, useToast } from "./AppProvider";
import { appConfig } from "./appConfig";
import { isSafeUrl } from "../utils/links";
import { ToastContainer } from "../utils/toast";
import { Terminal } from "../features/cli/Terminal";
import { GuiPortfolio } from "../features/gui/GuiPortfolio";
import { ModeTransitionLoader } from "./ModeTransitionLoader";

function AppInner() {
  const { mode, transitionTargetMode, transitionPhase } = useApp();
  const { toasts, removeToast } = useToast();
  const previousModeRef = useRef(mode);
  const [modeAnnouncement, setModeAnnouncement] = useState("");

  useEffect(() => {
    if (isSafeUrl(appConfig.canonicalUrl)) {
      let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "canonical";
        document.head.appendChild(link);
      }
      link.href = appConfig.canonicalUrl;
    }
    if (isSafeUrl(appConfig.socialPreviewImage)) {
      const setMeta = (attr: "property" | "name", key: string) => {
        let meta = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
        if (!meta) {
          meta = document.createElement("meta");
          meta.setAttribute(attr, key);
          document.head.appendChild(meta);
        }
        meta.content = appConfig.socialPreviewImage;
      };
      setMeta("property", "og:image");
      setMeta("name", "twitter:image");
    }
  }, []);

  useEffect(() => {
    if (previousModeRef.current === mode) {
      return;
    }
    previousModeRef.current = mode;
    setModeAnnouncement(
      mode === "cli" ? "Switched to iKG OS" : "Switched to graphical portfolio"
    );
  }, [mode]);

  return (
    <div className={mode === "cli" ? "h-dvh overflow-hidden" : "min-h-screen"}>
      <a
        className="absolute left-4 -top-12 z-[80] bg-green px-4 py-2.5 font-mono text-[13px] text-bg focus:top-4 focus:text-bg"
        href="#main-content"
      >
        Skip to content
      </a>
      <div className="sr-only" aria-live="polite">
        {modeAnnouncement}
      </div>
      {mode === "cli" ? <Terminal /> : <GuiPortfolio />}
      <ModeTransitionLoader targetMode={transitionTargetMode} phase={transitionPhase} />
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <AppInner />
      </ToastProvider>
    </AppProvider>
  );
}
