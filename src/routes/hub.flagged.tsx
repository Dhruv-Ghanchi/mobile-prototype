import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { TopBar } from "../components/TopBar";
import { StatusPill } from "../components/ui";
import { useAppState } from "../lib/appState";
import type { HubItem } from "../lib/mockData";

export const Route = createFileRoute("/hub/flagged")({
  component: HubFlagged,
});

function HubFlagged() {
  const { role, hubItems } = useAppState();
  const [openItem, setOpenItem] = useState<HubItem | null>(null);
  if (role !== "hub") return <Navigate to="/" />;
  const flagged = hubItems.filter((h) => h.status === "flagged");

  return (
    <>
      <TopBar title="Flagged" />
      <div className="flex-1 overflow-y-auto pb-6">
        {flagged.length === 0 && (
          <div className="text-center py-20 text-zinc-400">
            <p className="text-sm">No flagged items.</p>
          </div>
        )}
        <div className="p-4 space-y-3">
          {flagged.map((h) => (
            <button
              key={h.id}
              onClick={() => setOpenItem(h)}
              className="w-full text-left bg-white ring-1 ring-black/5 rounded-xl p-4 border-l-4 border-l-seal-red"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-sm font-semibold">{h.product}</h3>
                <StatusPill variant="amber">Under review</StatusPill>
              </div>
              <p className="text-xs text-zinc-500 line-clamp-2">{h.flagReason}</p>
              <p className="text-[10px] text-zinc-400 mt-2 font-mono">Flagged {h.arrivedAt}</p>
            </button>
          ))}
        </div>
      </div>

      {openItem && (
        <div
          className="absolute inset-0 bg-black/40 z-50 flex items-end"
          onClick={() => setOpenItem(null)}
        >
          <div
            className="w-full bg-paper rounded-t-2xl p-5 max-h-[70%] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-zinc-300 rounded-full mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-1">{openItem.product}</h2>
            <p className="text-xs text-zinc-500 mb-4">Reported by {openItem.agent}</p>

            <div className="p-3 bg-red-50 border border-red-200 rounded-lg mb-4">
              <p className="text-[10px] uppercase tracking-widest text-seal-red font-semibold mb-1">
                Flag reason
              </p>
              <p className="text-sm text-ink">{openItem.flagReason}</p>
            </div>

            <div className="p-3 bg-white border border-black/5 rounded-lg">
              <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-semibold mb-1">
                Supervisor note
              </p>
              <p className="text-sm text-zinc-500 italic">
                No response yet — supervisor will reply within 24h.
              </p>
            </div>

            <button
              onClick={() => setOpenItem(null)}
              className="w-full mt-5 py-3 rounded-lg bg-ink text-paper text-sm font-medium"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
