import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { LogOut, HardDrive, Wifi } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { useAppState } from "../lib/appState";

export const Route = createFileRoute("/agent/profile")({
  component: AgentProfile,
});

function AgentProfile() {
  const { role, userName, logout, language, setLanguage, tasks } = useAppState();
  const navigate = useNavigate();
  const [wifiOnly, setWifiOnly] = useState(true);
  const [confirming, setConfirming] = useState(false);
  if (role !== "agent") return <Navigate to="/" />;

  const queued = tasks.filter((t) => t.queued).length;

  return (
    <>
      <TopBar title="Profile" />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="p-5 flex items-center gap-4 border-b border-black/5">
          <div className="size-14 rounded-full bg-ink text-paper flex items-center justify-center text-lg font-semibold">
            {userName
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div>
            <p className="text-base font-semibold">{userName}</p>
            <p className="text-xs text-zinc-500">Agent · North-West Hub</p>
            <p className="text-xs font-mono text-zinc-400">+91 98765 43210</p>
          </div>
        </div>

        <Section title="Language">
          <div className="flex gap-2">
            {(["EN", "HI", "MR"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLanguage(l)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium border ${
                  language === l
                    ? "bg-ink text-paper border-ink"
                    : "bg-white text-ink border-black/10"
                }`}
              >
                {l === "EN" ? "English" : l === "HI" ? "हिन्दी" : "मराठी"}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Sync & Storage">
          <Row icon={<HardDrive className="size-4" />} label={`${queued} items queued offline`} />
          <Row icon={<HardDrive className="size-4" />} label="128 MB local cache" />
          <button className="w-full text-left px-4 py-3 text-sm text-seal-amber font-medium border-t border-black/5">
            Clear synced cache
          </button>
        </Section>

        <Section title="Data usage">
          <div className="px-4 py-3 flex items-center justify-between border-b border-black/5">
            <div className="flex items-center gap-3">
              <Wifi className="size-4 text-zinc-500" />
              <span className="text-sm">Upload on Wi-Fi only</span>
            </div>
            <button
              onClick={() => setWifiOnly((v) => !v)}
              className={`w-10 h-6 rounded-full relative transition-colors ${
                wifiOnly ? "bg-ink" : "bg-zinc-300"
              }`}
            >
              <span
                className={`absolute top-0.5 size-5 rounded-full bg-white transition-transform ${
                  wifiOnly ? "translate-x-4" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
          <p className="px-4 py-2 text-xs text-zinc-500 font-mono">Today: 24.3 MB used</p>
        </Section>

        <div className="p-4">
          <button
            onClick={() => setConfirming(true)}
            className="w-full py-3 rounded-lg bg-white border border-seal-red/30 text-seal-red text-sm font-semibold flex items-center justify-center gap-2"
          >
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      </div>

      {confirming && (
        <div className="absolute inset-0 bg-black/40 z-50 flex items-center justify-center p-6">
          <div className="bg-paper rounded-xl p-5 w-full max-w-sm">
            <h3 className="text-base font-semibold mb-2">Log out of ReturnFlow?</h3>
            <p className="text-sm text-zinc-500 mb-5">You'll return to the login screen.</p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirming(false)}
                className="flex-1 py-2.5 rounded-lg border border-black/10 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  logout();
                  navigate({ to: "/" });
                }}
                className="flex-1 py-2.5 rounded-lg bg-seal-red text-white text-sm font-semibold"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <p className="px-4 pb-2 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
        {title}
      </p>
      <div className="bg-white border-y border-black/5">{children}</div>
    </div>
  );
}

function Row({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="px-4 py-3 flex items-center gap-3 border-b border-black/5 last:border-0">
      <span className="text-zinc-500">{icon}</span>
      <span className="text-sm">{label}</span>
    </div>
  );
}
