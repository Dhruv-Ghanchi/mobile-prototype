import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Package } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { Mono } from "../components/ui";
import { useAppState } from "../lib/appState";

export const Route = createFileRoute("/hub/storage")({
  component: HubStorage,
});

function HubStorage() {
  const { role, bins, hubItems } = useAppState();
  const [query, setQuery] = useState("");
  const [openBin, setOpenBin] = useState<string | null>(null);
  if (role !== "hub") return <Navigate to="/" />;

  const q = query.trim().toLowerCase();
  const searchResults =
    q.length > 0
      ? hubItems.filter(
          (h) =>
            h.status === "sealed" &&
            (h.product.toLowerCase().includes(q) ||
              (h.sealCode?.toLowerCase().includes(q) ?? false)),
        )
      : [];

  const binItems = (code: string) =>
    hubItems.filter((h) => h.status === "sealed" && h.bin === code);

  return (
    <>
      <TopBar title="Storage" />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="p-4">
          <div className="flex items-center gap-2 bg-white border border-black/10 rounded-lg px-3 py-2">
            <Search className="size-4 text-zinc-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search seal code or product…"
              className="flex-1 text-sm bg-transparent focus:outline-none font-mono"
            />
          </div>

          {q.length > 0 ? (
            <div className="mt-4 space-y-2">
              {searchResults.length === 0 && (
                <p className="text-sm text-zinc-400 text-center py-8">No matches.</p>
              )}
              {searchResults.map((h) => (
                <div key={h.id} className="bg-white border border-black/5 rounded-lg p-3">
                  <p className="text-sm font-medium">{h.product}</p>
                  <div className="flex justify-between mt-1 text-xs text-zinc-500">
                    <Mono>#{h.sealCode}</Mono>
                    <span>Bin {h.bin}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {bins.map((b) => {
                const pct = Math.round((b.used / b.capacity) * 100);
                return (
                  <button
                    key={b.code}
                    onClick={() => setOpenBin(b.code)}
                    className="bg-white border border-black/5 rounded-xl p-4 text-left"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Mono className="text-lg font-semibold">{b.code}</Mono>
                      <span className="text-[10px] font-mono text-zinc-500">
                        {b.used}/{b.capacity}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 mb-2">{b.category}</p>
                    <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          pct > 90 ? "bg-seal-red" : pct > 70 ? "bg-seal-amber" : "bg-seal-green"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {openBin && (
        <div
          className="absolute inset-0 bg-black/40 z-50 flex items-end"
          onClick={() => setOpenBin(null)}
        >
          <div
            className="w-full bg-paper rounded-t-2xl p-5 max-h-[70%] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-zinc-300 rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">
                Bin <Mono>{openBin}</Mono>
              </h2>
              <button onClick={() => setOpenBin(null)} className="text-sm text-zinc-500">
                Close
              </button>
            </div>
            {binItems(openBin).length === 0 ? (
              <p className="text-sm text-zinc-400 text-center py-6">
                No sealed items in this bin yet.
              </p>
            ) : (
              <div className="space-y-2">
                {binItems(openBin).map((h) => (
                  <div key={h.id} className="bg-white border border-black/5 rounded-lg p-3">
                    <div className="flex items-center gap-3">
                      <div className="size-10 bg-zinc-100 rounded flex items-center justify-center">
                        <Package className="size-4 text-zinc-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{h.product}</p>
                        <Mono className="text-[10px] text-zinc-500">#{h.sealCode}</Mono>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
