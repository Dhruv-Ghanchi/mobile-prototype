import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { RefreshCw, ChevronRight, MapPin } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { StatusPill, Mono } from "../components/ui";
import { useAppState } from "../lib/appState";
import type { TaskType } from "../lib/mockData";

export const Route = createFileRoute("/agent/tasks")({
  component: AgentTasks,
});

function AgentTasks() {
  const { role, tasks } = useAppState();
  const [filter, setFilter] = useState<"all" | TaskType>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  if (role !== "agent") return <Navigate to="/" />;

  const activeTasks = tasks.filter((t) => t.status !== "completed");
  const doneTasks = tasks.filter((t) => t.status === "completed");
  const filtered = activeTasks.filter((t) => filter === "all" || t.type === filter);

  return (
    <>
      <TopBar title="Tasks" />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="px-4 py-3 flex items-center justify-between border-b border-black/5">
          <p className="text-sm text-zinc-500">
            <Mono className="font-semibold text-ink">{activeTasks.length}</Mono> tasks today ·{" "}
            <Mono className="text-seal-green">{doneTasks.length}</Mono> completed
          </p>
          <button
            onClick={() => {
              setRefreshing(true);
              setTimeout(() => setRefreshing(false), 700);
            }}
            className="text-zinc-400"
            aria-label="Refresh"
          >
            <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="px-4 py-3 flex gap-2 overflow-x-auto">
          {(
            [
              { k: "all", label: "All" },
              { k: "pickup", label: "Pickups" },
              { k: "delivery", label: "Deliveries" },
            ] as const
          ).map((c) => (
            <button
              key={c.k}
              onClick={() => setFilter(c.k)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                filter === c.k
                  ? "bg-ink text-paper"
                  : "bg-white border border-black/10 text-zinc-600"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="px-4 space-y-3">
          {initialLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[104px] w-full rounded-xl bg-black/5 animate-pulse" />
            ))
          ) : (
            <>
              {filtered.length === 0 && (
                <div className="text-center py-16 text-zinc-400">
                  <p className="text-sm">No tasks in this view.</p>
                </div>
              )}
              {filtered.map((t) => {
                const isPickup = t.type === "pickup";
                const to = isPickup ? "/agent/pickup/$taskId" : "/agent/delivery/$taskId";
                return (
                  <Link
                    key={t.id}
                    to={to}
                    params={{ taskId: t.id }}
                    className="relative bg-white ring-1 ring-black/5 rounded-xl overflow-hidden block"
                  >
                    <div
                      className={`absolute left-0 top-0 bottom-0 w-1 ${
                        isPickup ? "bg-seal-red" : "bg-seal-green"
                      }`}
                    />
                    <div className="p-4 pl-5">
                      <div className="flex justify-between items-start mb-2">
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wider ${
                            isPickup ? "text-seal-red" : "text-seal-green"
                          }`}
                        >
                          {isPickup ? "Pickup" : "Delivery"}
                        </span>
                        <div className="flex gap-1.5">
                          {t.queued && <StatusPill variant="amber">Queued</StatusPill>}
                          {t.priority === "high" && <StatusPill variant="amber">High</StatusPill>}
                        </div>
                      </div>
                      <h3 className="text-sm font-semibold text-ink mb-1 leading-snug">
                        {t.product}
                      </h3>
                      <p className="text-xs text-zinc-500 flex items-center gap-1 mb-2">
                        <MapPin className="size-3 shrink-0" />
                        <span className="truncate">{t.address}</span>
                      </p>
                      <div className="flex items-center justify-between">
                        <Mono className="text-[10px] text-zinc-400 uppercase">{t.orderId}</Mono>
                        <ChevronRight className="size-4 text-zinc-400" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </>
          )}
        </div>
      </div>
    </>
  );
}
