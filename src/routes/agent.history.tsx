import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { TopBar } from "../components/TopBar";
import { StatusPill, Mono } from "../components/ui";
import { useAppState } from "../lib/appState";
import type { Task, TaskType } from "../lib/mockData";

export const Route = createFileRoute("/agent/history")({
  component: AgentHistory,
});

function AgentHistory() {
  const { role, tasks } = useAppState();
  const [filter, setFilter] = useState<"all" | TaskType>("all");
  const [openTask, setOpenTask] = useState<Task | null>(null);
  if (role !== "agent") return <Navigate to="/" />;

  const done = tasks
    .filter((t) => t.status === "completed" && (filter === "all" || t.type === filter))
    .sort((a, b) => (b.completedAt || "").localeCompare(a.completedAt || ""));

  return (
    <>
      <TopBar title="History" />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="px-4 py-3 flex gap-2">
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
              className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                filter === c.k
                  ? "bg-ink text-paper"
                  : "bg-white border border-black/10 text-zinc-600"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {done.length === 0 && (
          <div className="text-center py-16 text-zinc-400">
            <p className="text-sm">No completed tasks yet.</p>
            <p className="text-xs mt-1">Finish a pickup or delivery to see it here.</p>
          </div>
        )}

        <div className="px-4">
          {done.length > 0 && (
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400 mb-2">
              Today
            </p>
          )}
          <div className="space-y-2">
            {done.map((t) => (
              <button
                key={t.id}
                onClick={() => setOpenTask(t)}
                className="w-full text-left relative bg-white ring-1 ring-black/5 rounded-lg p-3 pl-4"
              >
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1 rounded-l ${
                    t.type === "pickup" ? "bg-seal-red" : "bg-seal-green"
                  }`}
                />
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{t.product}</span>
                  <StatusPill variant="green">Done</StatusPill>
                </div>
                <div className="flex items-center justify-between">
                  <Mono className="text-[10px] text-zinc-400 uppercase">{t.orderId}</Mono>
                  <Mono className="text-[10px] text-zinc-400">{t.completedAt}</Mono>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {openTask && (
        <div
          className="absolute inset-0 bg-black/40 z-50 flex items-end"
          onClick={() => setOpenTask(null)}
        >
          <div
            className="w-full bg-paper rounded-t-2xl p-5 max-h-[70%] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-zinc-300 rounded-full mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-1">{openTask.product}</h2>
            <Mono className="text-xs text-zinc-500">{openTask.orderId}</Mono>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between border-b border-black/5 py-2">
                <span className="text-zinc-500">Type</span>
                <span className="capitalize">{openTask.type}</span>
              </div>
              <div className="flex justify-between border-b border-black/5 py-2">
                <span className="text-zinc-500">Buyer</span>
                <span>{openTask.buyer}</span>
              </div>
              <div className="flex justify-between border-b border-black/5 py-2">
                <span className="text-zinc-500">Completed</span>
                <Mono>{openTask.completedAt}</Mono>
              </div>
              {openTask.conditionGrade && (
                <div className="flex justify-between border-b border-black/5 py-2">
                  <span className="text-zinc-500">Condition</span>
                  <span>{openTask.conditionGrade}</span>
                </div>
              )}
              <p className="text-xs text-zinc-400 pt-2">Read-only summary of the submitted task.</p>
            </div>
            <button
              onClick={() => setOpenTask(null)}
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
