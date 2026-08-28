import { Bell, Globe, ArrowLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAppState } from "../lib/appState";
import { useRouter } from "@tanstack/react-router";
import { Drawer, DrawerContent } from "./ui/drawer";

export function TopBar({ title, showBack = false }: { title: string; showBack?: boolean }) {
  const { isOnline, toggleOnline, alerts, markAllRead, language, setLanguage } = useAppState();
  const router = useRouter();
  const [openPanel, setOpenPanel] = useState<null | "notif" | "sync" | "lang">(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const unread = alerts.filter((a) => !a.read).length;

  return (
    <>
      <header className="px-4 py-3 border-b border-black/5 flex items-center justify-between bg-paper/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          {showBack && (
            <button
              onClick={() => router.history.back()}
              aria-label="Back"
              className="-ml-1 p-1 text-ink"
            >
              <ArrowLeft className="size-5" />
            </button>
          )}
          <h1 className="text-base font-semibold tracking-tight truncate">{title}</h1>
        </div>
        <div className="flex items-center gap-3 text-zinc-500">
          <button
            onClick={() => setOpenPanel(openPanel === "sync" ? null : "sync")}
            className="flex items-center gap-1.5 text-[11px] font-mono uppercase"
            aria-label={isOnline ? "Online" : "Offline"}
          >
            <span
              className={`size-2 rounded-full ${
                isOnline ? "bg-seal-green" : "bg-seal-amber animate-pulse"
              }`}
            />
            <span className="hidden xs:inline">{isOnline ? "On" : "Off"}</span>
          </button>
          <button
            onClick={() => {
              setOpenPanel(openPanel === "notif" ? null : "notif");
            }}
            className="relative p-1"
            aria-label="Notifications"
          >
            <Bell className="size-5" />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 size-4 rounded-full bg-seal-red text-white text-[9px] font-bold flex items-center justify-center font-mono">
                {unread}
              </span>
            )}
          </button>
          <button
            onClick={() => setOpenPanel(openPanel === "lang" ? null : "lang")}
            className="flex items-center gap-1 text-[11px] font-mono uppercase"
          >
            <Globe className="size-4" />
            {language}
          </button>
        </div>
      </header>

      <Drawer open={openPanel !== null} onOpenChange={(open) => !open && setOpenPanel(null)}>
        <DrawerContent className="bg-paper border-black/10 outline-none">
          {openPanel === "notif" && (
            <div className="max-h-[60vh] overflow-y-auto">
              <div className="px-4 py-3 flex items-center justify-between border-b border-black/5">
                <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                  Notifications
                </span>
                <button
                  onClick={() => {
                    navigator.vibrate?.(50);
                    markAllRead();
                  }}
                  className="text-xs font-medium text-seal-amber"
                >
                  Mark all read
                </button>
              </div>
              {alerts.map((a) => (
                <div
                  key={a.id}
                  className={`px-4 py-4 flex items-start gap-4 border-b border-black/5 ${
                    a.read ? "opacity-60" : ""
                  }`}
                >
                  <span className="text-2xl leading-none">
                    {a.icon === "task"
                      ? "📦"
                      : a.icon === "flag"
                        ? "⚠️"
                        : a.icon === "payout"
                          ? "💰"
                          : "✅"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink leading-snug">{a.message}</p>
                    <p className="text-[11px] font-mono text-zinc-400 mt-1">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {openPanel === "sync" && (
            <div className="p-5 pb-8">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                  Sync status
                </span>
                <button
                  onClick={() => {
                    navigator.vibrate?.(50);
                    toggleOnline();
                  }}
                  className="text-[11px] font-mono uppercase px-3 py-1.5 rounded-md bg-ink text-paper"
                >
                  Toggle {isOnline ? "offline" : "online"}
                </button>
              </div>
              <p className="text-sm text-ink mb-6">
                {isOnline
                  ? "All actions synced. No items in queue."
                  : "Working offline. Actions will sync when back online."}
              </p>
              <button
                disabled={!isOnline || isSyncing}
                onClick={() => {
                  navigator.vibrate?.(50);
                  setIsSyncing(true);
                  setTimeout(() => {
                    setIsSyncing(false);
                    setOpenPanel(null);
                    navigator.vibrate?.([50, 50]);
                    toast.success("Sync complete! 0 items queued.");
                  }, 1500);
                }}
                className="w-full py-3.5 rounded-xl bg-ink text-paper text-sm font-medium disabled:opacity-40 flex items-center justify-center gap-2"
              >
                {isSyncing && <Loader2 className="size-4 animate-spin" />}
                {isSyncing ? "Syncing..." : "Sync Now"}
              </button>
            </div>
          )}

          {openPanel === "lang" && (
            <div className="p-4 pb-8">
              <span className="block text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-3 px-2">
                Language
              </span>
              <div className="space-y-1">
                {(["EN", "HI", "MR"] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => {
                      navigator.vibrate?.(50);
                      setLanguage(l);
                      setOpenPanel(null);
                      toast.success("Language updated");
                    }}
                    className={`w-full text-left px-4 py-3.5 rounded-lg text-sm font-medium ${
                      language === l ? "bg-ink text-paper" : "text-ink hover:bg-black/5"
                    }`}
                  >
                    {l === "EN" ? "English" : l === "HI" ? "हिन्दी (Hindi)" : "मराठी (Marathi)"}
                  </button>
                ))}
              </div>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
