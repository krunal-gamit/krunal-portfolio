import { useEffect, useRef, useState } from "react";
import { Check, Lock, Wifi, WifiOff } from "lucide-react";

const NETWORKS = [
  { name: "Jesus", tagline: "Connected · Always with you", secured: false },
  { name: "Grace_5G", tagline: "Tap to connect", secured: true },
  { name: "Faith_Hope_Love", tagline: "Tap to connect", secured: true },
  { name: "Psalm_23", tagline: "Tap to connect", secured: true },
  { name: "Peace_Be_Still", tagline: "Tap to connect", secured: true }
] as const;

export function WifiMenu() {
  const [open, setOpen] = useState(false);
  const [wifiOn, setWifiOn] = useState(true);
  const [activeNetwork, setActiveNetwork] = useState<string>("Jesus");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const current = NETWORKS.find((n) => n.name === activeNetwork) ?? NETWORKS[0];
  const others = NETWORKS.filter((n) => n.name !== current.name);

  return (
    <div ref={containerRef} className="flex items-center sm:relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={wifiOn ? `Wi-Fi connected to ${activeNetwork}` : "Wi-Fi is off"}
        title={wifiOn ? `Wi-Fi: ${activeNetwork}` : "Wi-Fi Off"}
        className={`inline-flex h-6 cursor-pointer items-center justify-center rounded px-1 transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright sm:px-1.5 ${
          open ? "bg-white/[0.14]" : ""
        }`}
      >
        {wifiOn ? (
          <Wifi className="size-3.5 text-ink/90" strokeWidth={2} aria-hidden="true" />
        ) : (
          <WifiOff className="size-3.5 text-ink-dim" strokeWidth={2} aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Wi-Fi networks"
          className="animate-mac-open absolute top-8 right-2 z-50 w-[min(268px,calc(100vw-16px))] origin-top-right rounded-[18px] border border-white/[0.18] bg-[#0b120e]/90 p-3 font-sans text-ink shadow-[0_24px_60px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 motion-reduce:animate-none sm:right-0 sm:w-[268px]"
        >
          {/* Header + macOS toggle switch */}
          <div className="flex items-center justify-between px-1">
            <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
              Wi-Fi
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={wifiOn}
              aria-label="Toggle Wi-Fi"
              onClick={() => setWifiOn((prev) => !prev)}
              className={`relative h-[22px] w-[38px] cursor-pointer rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright ${
                wifiOn ? "bg-green" : "bg-white/20"
              }`}
            >
              <span
                className={`absolute top-0.5 size-[18px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.4)] transition-transform duration-200 ${
                  wifiOn ? "left-0.5 translate-x-4" : "left-0.5 translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="my-2.5 h-px bg-white/[0.1]" />

          {wifiOn ? (
            <>
              <div className="mb-1 px-1.5 text-[11px] font-medium text-ink-dim">
                Known Network
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.06] px-2 py-2">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-green text-bg shadow-[0_0_12px_rgba(139,255,0,0.35)]">
                  <Wifi className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium text-ink">
                    {current.name}
                  </div>
                  <div className="truncate text-[11px] text-green-bright/85">
                    {current.name === "Jesus" ? current.tagline : "Connected"}
                  </div>
                </div>
                <Check className="size-3.5 shrink-0 text-green" strokeWidth={2.5} aria-hidden="true" />
              </div>

              <div className="my-2.5 h-px bg-white/[0.1]" />

              <div className="mb-1 px-1.5 text-[11px] font-medium text-ink-dim">
                Other Networks
              </div>
              <div className="space-y-0.5">
                {others.map((network) => (
                  <button
                    key={network.name}
                    type="button"
                    role="menuitem"
                    onClick={() => setActiveNetwork(network.name)}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors duration-150 hover:bg-white/[0.08]"
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/[0.1] text-ink/85">
                      <Wifi className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[12.5px] font-normal text-ink/90">
                      {network.name}
                    </span>
                    {network.secured && (
                      <Lock className="size-3 shrink-0 text-ink-dim" strokeWidth={2} aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 border-t border-white/[0.08] px-1.5 pt-2 text-[10.5px] leading-snug italic text-ink-dim">
                “I am the way and the truth and the life.” — John 14:6
              </div>
            </>
          ) : (
            <div className="py-4 text-center text-[12px] text-ink-dim">
              Wi-Fi is turned off.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
