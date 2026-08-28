import { createFileRoute, Navigate } from "@tanstack/react-router";
import { TopBar } from "../components/TopBar";
import { Mono } from "../components/ui";
import { useAppState } from "../lib/appState";
import { Truck, DollarSign, Flag, CheckCircle2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "../components/ui/drawer";
import { Bar, BarChart, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "../components/ui/chart";

const chartConfig = {
  tasks: {
    label: "Tasks",
    color: "#27272a", // ink
  },
};

const chartData = [
  { day: "Mon", tasks: 42 },
  { day: "Tue", tasks: 38 },
  { day: "Wed", tasks: 45 },
  { day: "Thu", tasks: 35 },
  { day: "Fri", tasks: 52 },
  { day: "Sat", tasks: 18 },
  { day: "Sun", tasks: 22 },
];

export const Route = createFileRoute("/admin/overview")({
  component: AdminOverview,
});

function AdminOverview() {
  const { role, tasks, hubItems } = useAppState();
  const [open, setOpen] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  if (role !== "admin") return <Navigate to="/" />;

  const inTransit = tasks.filter((t) => t.status !== "completed").length;
  const awaitingPricing = hubItems.filter((h) => h.status === "sealed").length;
  const openFlags = hubItems.filter((h) => h.status === "flagged").length;
  const deliveredToday = tasks.filter(
    (t) => t.status === "completed" && t.type === "delivery",
  ).length;

  const stats = [
    {
      key: "transit",
      icon: Truck,
      label: "In transit today",
      value: inTransit,
      color: "text-seal-amber",
    },
    {
      key: "pricing",
      icon: DollarSign,
      label: "Awaiting pricing",
      value: awaitingPricing,
      color: "text-ink",
    },
    { key: "flags", icon: Flag, label: "Open flags", value: openFlags, color: "text-seal-red" },
    {
      key: "delivered",
      icon: CheckCircle2,
      label: "Delivered today",
      value: deliveredToday,
      color: "text-seal-green",
    },
  ];

  const listFor = (k: string) => {
    if (k === "transit")
      return tasks
        .filter((t) => t.status !== "completed")
        .map((t) => ({ id: t.id, title: t.product, sub: t.orderId }));
    if (k === "pricing")
      return hubItems
        .filter((h) => h.status === "sealed")
        .map((h) => ({ id: h.id, title: h.product, sub: `#${h.sealCode ?? ""}` }));
    if (k === "flags")
      return hubItems
        .filter((h) => h.status === "flagged")
        .map((h) => ({ id: h.id, title: h.product, sub: h.flagReason ?? "" }));
    return tasks
      .filter((t) => t.status === "completed" && t.type === "delivery")
      .map((t) => ({ id: t.id, title: t.product, sub: t.orderId }));
  };

  return (
    <>
      <TopBar title="Overview" />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400 mb-3">
            Today · All hubs
          </p>
          {initialLoading ? (
            <div className="space-y-4">
              <div className="h-[180px] w-full rounded-xl bg-black/5 animate-pulse" />
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-28 rounded-xl bg-black/5 animate-pulse" />
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="bg-white border border-black/5 shadow-sm rounded-xl p-4 mb-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-semibold">Weekly Volume</h3>
                  <Mono className="text-[10px] text-zinc-400">7 DAYS</Mono>
                </div>
                <ChartContainer config={chartConfig} className="h-[140px] w-full">
                  <BarChart data={chartData}>
                    <XAxis
                      dataKey="day"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      fontSize={10}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="tasks" fill="var(--color-tasks)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {stats.map(({ key, icon: Icon, label, value, color }) => (
                  <button
                    key={key}
                    onClick={() => {
                      navigator.vibrate?.(50);
                      setOpen(key);
                    }}
                    className="bg-white border border-black/5 shadow-sm rounded-xl p-4 text-left active:scale-[0.98] transition-transform"
                  >
                    <Icon className={`size-5 mb-3 ${color}`} strokeWidth={1.6} />
                    <Mono className="text-3xl font-semibold text-ink block">{value}</Mono>
                    <p className="text-xs text-zinc-500 mt-1 leading-tight">{label}</p>
                  </button>
                ))}
              </div>

              <div className="mt-6">
                <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-semibold mb-3">
                  Quick Actions
                </p>
                <div className="flex gap-2">
                  <button className="flex-1 bg-ink text-paper py-3 rounded-lg text-sm font-medium opacity-50 cursor-not-allowed">
                    Dispatch
                  </button>
                  <button className="flex-1 bg-white border border-black/10 text-ink py-3 rounded-lg text-sm font-medium opacity-50 cursor-not-allowed">
                    Flags
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="mt-6 p-4 bg-ink text-paper rounded-xl">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-semibold mb-2">
              Reminder
            </p>
            <p className="text-sm">
              Mobile Overview is a quick check-in. Use the web dashboard for full reporting and
              management tools.
            </p>
          </div>
        </div>
      </div>

      <Drawer open={!!open} onOpenChange={(val) => !val && setOpen(null)}>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader className="text-left px-5 pt-4 pb-2">
            <DrawerTitle className="text-lg font-semibold">
              {stats.find((s) => s.key === open)?.label}
            </DrawerTitle>
          </DrawerHeader>
          <div className="px-5 pb-8 overflow-y-auto">
            <div className="space-y-2">
              {open && listFor(open).length === 0 && (
                <p className="text-sm text-zinc-400 text-center py-6">Nothing here.</p>
              )}
              {open &&
                listFor(open).map((row) => (
                  <div
                    key={row.id}
                    className="bg-white border border-black/5 shadow-sm rounded-lg p-3"
                  >
                    <p className="text-sm font-medium">{row.title}</p>
                    <Mono className="text-[11px] text-zinc-500">{row.sub}</Mono>
                  </div>
                ))}
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
