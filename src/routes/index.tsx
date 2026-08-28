import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { Package, ArrowRight, Globe, Loader2 } from "lucide-react";
import { useAppState, type Role } from "../lib/appState";
import { PrimaryButton } from "../components/ui";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  component: LoginPage,
});

function LoginPage() {
  const { role, setRole, language, setLanguage } = useAppState();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (role === "agent") return <Navigate to="/agent/tasks" />;
  if (role === "hub") return <Navigate to="/hub/incoming" />;
  if (role === "admin") return <Navigate to="/admin/overview" />;

  const pickRole = (r: Exclude<Role, null>) => {
    setRole(r);
    const paths: Record<Exclude<Role, null>, string> = {
      agent: "/agent/tasks",
      hub: "/hub/incoming",
      admin: "/admin/overview",
    };
    navigate({ to: paths[r] });
  };

  return (
    <div className="flex-1 flex flex-col bg-paper overflow-y-auto">
      <div className="flex justify-end p-4">
        <div className="flex items-center gap-1 text-zinc-500">
          <Globe className="size-4" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as "EN" | "HI" | "MR")}
            className="text-xs font-mono uppercase bg-transparent focus:outline-none"
          >
            <option value="EN">EN</option>
            <option value="HI">HI</option>
            <option value="MR">MR</option>
          </select>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-8">
        <div className="size-16 rounded-2xl bg-ink text-paper flex items-center justify-center mb-4">
          <Package className="size-8" strokeWidth={1.6} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">ReturnFlow</h1>
        <p className="text-sm text-zinc-500 mt-1 mb-8">Returns logistics · Mobile</p>

        <div className="w-full max-w-sm bg-white border border-black/5 rounded-xl p-5 shadow-sm">
          <label className="text-[10px] uppercase tracking-widest font-semibold text-zinc-500">
            Phone number
          </label>
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
            placeholder="10-digit mobile"
            className="w-full mt-1 mb-4 px-3 py-2.5 border border-zinc-200 rounded-lg font-mono text-base focus:outline-none focus:border-ink"
          />

          {!otpSent ? (
            <PrimaryButton
              disabled={isLoading}
              onClick={() => {
                if (phone.length !== 10) {
                  setError("Enter a valid 10-digit number");
                  return;
                }
                setError("");
                setIsLoading(true);
                setTimeout(() => {
                  setIsLoading(false);
                  setOtpSent(true);
                  toast.success("OTP sent to " + phone);
                }, 800);
              }}
            >
              {isLoading ? <Loader2 className="size-4 animate-spin mx-auto" /> : "Send OTP"}
            </PrimaryButton>
          ) : (
            <>
              <label className="text-[10px] uppercase tracking-widest font-semibold text-zinc-500">
                4-digit OTP
              </label>
              <input
                autoFocus
                type="tel"
                inputMode="numeric"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="Enter code"
                className={`w-full mt-1 mb-2 px-3 py-2.5 border rounded-lg font-mono text-base tracking-[0.3em] focus:outline-none ${
                  error ? "border-seal-red" : "border-zinc-200 focus:border-ink"
                }`}
              />
              {error && <p className="text-xs text-seal-red mb-2">{error}</p>}
              <p className="text-[11px] text-zinc-400 mb-3">
                Any 4-digit code works in this prototype.
              </p>
            </>
          )}

          {error && !otpSent && <p className="text-xs text-seal-red mt-2">{error}</p>}
        </div>

        {otpSent && (
          <div className="w-full max-w-sm mt-6">
            <p className="text-[10px] uppercase tracking-widest font-semibold text-zinc-500 mb-3 text-center">
              Continue as
            </p>
            <div className="space-y-2">
              {[
                { r: "agent" as const, label: "Delivery Agent", sub: "Pickups & deliveries" },
                { r: "hub" as const, label: "Hub Person", sub: "Verify, seal, store" },
                { r: "admin" as const, label: "Admin", sub: "Oversight & alerts" },
              ].map((opt) => (
                <button
                  key={opt.r}
                  onClick={() => {
                    if (otp.length !== 4) {
                      setError("Enter a 4-digit OTP first");
                      return;
                    }
                    pickRole(opt.r);
                  }}
                  className="w-full flex items-center justify-between bg-white border border-black/5 rounded-lg p-4 hover:border-ink transition-colors text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">{opt.label}</p>
                    <p className="text-xs text-zinc-500">{opt.sub}</p>
                  </div>
                  <ArrowRight className="size-4 text-zinc-400" />
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="text-[10px] text-zinc-400 mt-8 text-center max-w-xs">
          Prototype demo — no real authentication, all data is mocked in-memory.
        </p>
      </div>
    </div>
  );
}
