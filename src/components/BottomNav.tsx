import { Link, useLocation } from "@tanstack/react-router";
import {
  ListChecks,
  Clock,
  User,
  Inbox,
  Boxes,
  Flag,
  LayoutDashboard,
  Bell,
  type LucideIcon,
} from "lucide-react";
import { useAppState } from "../lib/appState";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

const AGENT: NavItem[] = [
  { to: "/agent/tasks", label: "Tasks", icon: ListChecks },
  { to: "/agent/history", label: "History", icon: Clock },
  { to: "/agent/profile", label: "Profile", icon: User },
];
const HUB: NavItem[] = [
  { to: "/hub/incoming", label: "Incoming", icon: Inbox },
  { to: "/hub/storage", label: "Storage", icon: Boxes },
  { to: "/hub/flagged", label: "Flagged", icon: Flag },
  { to: "/hub/profile", label: "Profile", icon: User },
];
const ADMIN: NavItem[] = [
  { to: "/admin/overview", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/alerts", label: "Alerts", icon: Bell },
  { to: "/admin/profile", label: "Profile", icon: User },
];

export function BottomNav() {
  const { role } = useAppState();
  const { pathname } = useLocation();
  if (!role) return null;
  const items = role === "agent" ? AGENT : role === "hub" ? HUB : ADMIN;

  return (
    <nav className="h-[72px] border-t border-black/5 bg-paper/95 backdrop-blur-md flex items-center justify-around px-4 relative z-10 shrink-0">
      {items.map(({ to, label, icon: Icon }) => {
        const active = pathname.startsWith(to);
        return (
          <Link
            key={to}
            to={to}
            className={`flex flex-col items-center gap-1 relative py-1 px-2 ${
              active ? "text-ink" : "text-zinc-400"
            }`}
          >
            <Icon className="size-5" strokeWidth={active ? 2.2 : 1.6} />
            <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
            {active && <span className="absolute -bottom-1 size-1 rounded-full bg-seal-amber" />}
          </Link>
        );
      })}
    </nav>
  );
}
