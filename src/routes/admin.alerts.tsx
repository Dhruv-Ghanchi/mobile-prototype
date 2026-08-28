import { createFileRoute, Navigate } from "@tanstack/react-router";
import { TopBar } from "../components/TopBar";
import { useAppState } from "../lib/appState";

export const Route = createFileRoute("/admin/alerts")({
  component: AdminAlerts,
});

function AdminAlerts() {
  const { role, alerts, markAllRead } = useAppState();
  if (role !== "admin") return <Navigate to="/" />;

  return (
    <>
      <TopBar title="Alerts" />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="px-4 py-2 flex justify-between items-center border-b border-black/5">
          <p className="text-xs text-zinc-500">All flags, disputes, system alerts</p>
          <button onClick={markAllRead} className="text-xs font-medium text-seal-amber">
            Mark all read
          </button>
        </div>
        <div>
          {alerts.map((a) => (
            <div
              key={a.id}
              className={`px-4 py-3 flex items-start gap-3 border-b border-black/5 ${
                a.read ? "opacity-60" : "bg-white"
              }`}
            >
              <span className="text-lg">
                {a.icon === "task"
                  ? "📦"
                  : a.icon === "flag"
                    ? "⚠️"
                    : a.icon === "payout"
                      ? "💰"
                      : "✅"}
              </span>
              <div className="flex-1">
                <p className="text-sm text-ink leading-snug">{a.message}</p>
                <p className="text-[10px] font-mono text-zinc-400 mt-0.5">{a.time}</p>
              </div>
              {!a.read && <span className="size-2 rounded-full bg-seal-red mt-1.5" />}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
