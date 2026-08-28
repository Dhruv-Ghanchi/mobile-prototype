import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { TopBar } from "../components/TopBar";
import { StatusPill } from "../components/ui";
import { useAppState } from "../lib/appState";

export const Route = createFileRoute("/hub/incoming")({
  component: HubIncoming,
});

function HubIncoming() {
  const { role, hubItems } = useAppState();
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  if (role !== "hub") return <Navigate to="/" />;
  const incoming = hubItems.filter((i) => i.status === "incoming");

  return (
    <>
      <TopBar title="Incoming" />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="px-4 py-3 border-b border-black/5 flex items-center justify-between">
          <p className="text-sm text-zinc-500">
            <span className="font-semibold text-ink">{incoming.length}</span> waiting to verify
          </p>
          <StatusPill variant="amber">Pending</StatusPill>
        </div>

        {!initialLoading && incoming.length === 0 && (
          <div className="text-center py-20 text-zinc-400">
            <p className="text-sm">Nothing waiting right now.</p>
          </div>
        )}

        <div className="p-4 space-y-3">
          {initialLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[104px] w-full rounded-xl bg-black/5 animate-pulse" />
            ))
          ) : (
            <>
              {incoming.map((item) => (
                <Link
                  key={item.id}
                  to="/hub/verify/$itemId"
                  params={{ itemId: item.id }}
                  className="block bg-white ring-1 ring-black/5 rounded-xl p-4"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold truncate">{item.product}</h3>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        From {item.agent} · <span className="font-mono">{item.arrivedAt}</span>
                      </p>
                    </div>
                    <StatusPill variant="amber">Not sealed</StatusPill>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-black/5">
                    <span className="text-[11px] text-zinc-500">
                      Suggested: <span className="text-ink font-medium">{item.suggestedGrade}</span>
                    </span>
                    <span className="text-xs font-semibold text-ink flex items-center gap-1">
                      Verify <ChevronRight className="size-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </>
          )}
        </div>
      </div>
    </>
  );
}
