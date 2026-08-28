import type { ReactNode } from "react";

export function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex justify-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1 w-8 rounded-full transition-colors ${
            i <= current ? "bg-ink" : "bg-ink/10"
          }`}
        />
      ))}
    </div>
  );
}

type PillVariant = "amber" | "green" | "red" | "muted";
export function StatusPill({
  children,
  variant = "muted",
  mono = false,
}: {
  children: ReactNode;
  variant?: PillVariant;
  mono?: boolean;
}) {
  const styles: Record<PillVariant, string> = {
    amber: "bg-amber-100 text-seal-amber",
    green: "bg-green-100 text-seal-green",
    red: "bg-red-100 text-seal-red",
    muted: "bg-zinc-100 text-zinc-500",
  };
  return (
    <span
      className={`text-[10px] px-2 py-0.5 rounded uppercase font-medium tracking-wider ${
        mono ? "font-mono" : ""
      } ${styles[variant]}`}
    >
      {children}
    </span>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled = false,
  type = "button",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`w-full py-3.5 rounded-lg bg-ink text-paper text-sm font-semibold disabled:bg-zinc-300 disabled:text-zinc-500 transition-colors ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full py-3 rounded-lg border border-ink/20 text-ink text-sm font-medium bg-transparent ${className}`}
    >
      {children}
    </button>
  );
}

export function Mono({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`font-mono ${className}`}>{children}</span>;
}
