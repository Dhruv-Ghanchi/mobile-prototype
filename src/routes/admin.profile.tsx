import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { LogOut, ExternalLink } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { useAppState } from "../lib/appState";

export const Route = createFileRoute("/admin/profile")({
  component: AdminProfile,
});

function AdminProfile() {
  const { role, userName, logout, language, setLanguage } = useAppState();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  if (role !== "admin") return <Navigate to="/" />;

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
            <p className="text-xs text-zinc-500">Admin · Regional Oversight</p>
          </div>
        </div>

        <div className="mt-5">
          <p className="px-4 pb-2 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
            Language
          </p>
          <div className="bg-white border-y border-black/5 p-4">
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
          </div>
        </div>

        <div className="p-4 mt-4 bg-white border-y border-black/5">
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex items-center justify-between text-sm text-ink"
          >
            <span>Open the ReturnFlow web dashboard</span>
            <ExternalLink className="size-4 text-zinc-400" />
          </a>
          <p className="text-xs text-zinc-500 mt-2">For full reports and management tools.</p>
        </div>

        <div className="p-4 mt-4">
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
            <div className="flex gap-2 mt-4">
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
