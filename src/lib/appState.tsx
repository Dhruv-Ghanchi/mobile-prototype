import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  initialAlerts,
  initialBins,
  initialHubItems,
  initialTasks,
  type Alert,
  type Bin,
  type HubItem,
  type Task,
} from "./mockData";

export type Role = "agent" | "hub" | "admin" | null;
export type Language = "EN" | "HI" | "MR";

interface AppState {
  role: Role;
  setRole: (r: Role) => void;
  userName: string;
  logout: () => void;

  isOnline: boolean;
  toggleOnline: () => void;

  language: Language;
  setLanguage: (l: Language) => void;

  tasks: Task[];
  updateTask: (id: string, patch: Partial<Task>) => void;

  hubItems: HubItem[];
  updateHubItem: (id: string, patch: Partial<HubItem>) => void;
  addHubItem: (item: HubItem) => void;

  bins: Bin[];
  incrementBin: (code: string) => void;

  alerts: Alert[];
  markAllRead: () => void;
}

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [language, setLanguage] = useState<Language>("EN");
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [hubItems, setHubItems] = useState<HubItem[]>(initialHubItems);
  const [bins, setBins] = useState<Bin[]>(initialBins);
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);

  const value = useMemo<AppState>(
    () => ({
      role,
      setRole,
      userName:
        role === "agent"
          ? "Ravi Kumar"
          : role === "hub"
            ? "Anita Desai"
            : role === "admin"
              ? "S. Menon"
              : "",
      logout: () => setRole(null),
      isOnline,
      toggleOnline: () => setIsOnline((v) => !v),
      language,
      setLanguage,
      tasks,
      updateTask: (id, patch) =>
        setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t))),
      hubItems,
      updateHubItem: (id, patch) =>
        setHubItems((prev) => prev.map((h) => (h.id === id ? { ...h, ...patch } : h))),
      addHubItem: (item) => setHubItems((prev) => [item, ...prev]),
      bins,
      incrementBin: (code) =>
        setBins((prev) =>
          prev.map((b) => (b.code === code ? { ...b, used: Math.min(b.capacity, b.used + 1) } : b)),
        ),
      alerts,
      markAllRead: () => setAlerts((prev) => prev.map((a) => ({ ...a, read: true }))),
    }),
    [role, isOnline, language, tasks, hubItems, bins, alerts],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
