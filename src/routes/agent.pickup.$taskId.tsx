import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, MapPin, Camera, CheckCircle2, QrCode, Video } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { StepDots, PrimaryButton, StatusPill, Mono } from "../components/ui";
import { MapWidget } from "../components/MapWidget";
import { useAppState } from "../lib/appState";
import { conditionGrades, evidenceSteps } from "../lib/mockData";

export const Route = createFileRoute("/agent/pickup/$taskId")({
  component: PickupFlow,
});

type EvidenceState = "empty" | "uploading" | "captured";

function PickupFlow() {
  const { taskId } = Route.useParams();
  const { role, tasks, updateTask } = useAppState();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [confirmCode, setConfirmCode] = useState("");
  const [confirmMode, setConfirmMode] = useState<"code" | "qr">("code");
  const [evidence, setEvidence] = useState<Record<string, EvidenceState>>(
    Object.fromEntries(evidenceSteps.map((s) => [s.key, "empty"])),
  );
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [grade, setGrade] = useState<string | null>(null);
  const [buyerOtp, setBuyerOtp] = useState("");

  if (role !== "agent") return <Navigate to="/" />;
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return <Navigate to="/agent/tasks" />;

  const totalSteps = 6;
  const allCaptured = evidenceSteps.every((s) => evidence[s.key] === "captured");

  const capture = (key: string) => {
    setEvidence((prev) => ({ ...prev, [key]: "uploading" }));
    setUploadProgress((prev) => ({ ...prev, [key]: 10 }));
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        const next = (prev[key] ?? 0) + 20;
        if (next >= 100) {
          clearInterval(interval);
          setEvidence((ev) => ({ ...ev, [key]: "captured" }));
          return { ...prev, [key]: 100 };
        }
        return { ...prev, [key]: next };
      });
    }, 220);
  };

  const finish = () => {
    updateTask(task.id, {
      status: "completed",
      conditionGrade: grade || undefined,
      completedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      queued: false,
    });
  };

  return (
    <>
      <TopBar title="Pickup" showBack />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="pt-5 pb-4">
          <StepDots total={totalSteps - 1} current={step} />
        </div>

        {step === 0 && (
          <div className="px-5">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-seal-red">
              Pickup
            </span>
            <h2 className="text-xl font-semibold mt-1 mb-1">{task.product}</h2>
            <Mono className="text-xs text-zinc-500">
              {task.orderId} · {task.sku}
            </Mono>
            {task.note && (
              <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-seal-amber">
                {task.note}
              </div>
            )}
            <div className="mt-4 space-y-3">
              <InfoRow label="Buyer" value={task.buyer} />
              <InfoRow
                label="Phone"
                value={<Mono className="text-sm">{task.phone}</Mono>}
                action={
                  <a href={`tel:${task.phone}`} className="text-seal-amber">
                    <Phone className="size-4" />
                  </a>
                }
              />
              <InfoRow
                label="Address"
                value={task.address}
                action={
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(task.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-seal-amber"
                  >
                    <MapPin className="size-4" />
                  </a>
                }
              />
              <InfoRow label="Scheduled" value={<Mono>{task.scheduled}</Mono>} />
            </div>
            <div className="mt-4">
              <MapWidget address={task.address} />
            </div>
            <div className="mt-8">
              <PrimaryButton
                onClick={() => {
                  navigator.vibrate?.(50);
                  setStep(1);
                }}
              >
                Start Pickup
              </PrimaryButton>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="px-5">
            <h2 className="text-xl font-semibold mb-1">Confirm buyer</h2>
            <p className="text-sm text-zinc-500 mb-5">
              Enter the 4-digit code shown to the buyer, or scan their return QR.
            </p>
            <div className="flex bg-zinc-100 rounded-lg p-1 mb-4">
              {(["code", "qr"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setConfirmMode(m)}
                  className={`flex-1 py-2 rounded-md text-sm font-medium ${
                    confirmMode === m ? "bg-white shadow-sm text-ink" : "text-zinc-500"
                  }`}
                >
                  {m === "code" ? "Enter code" : "Scan QR"}
                </button>
              ))}
            </div>
            {confirmMode === "code" ? (
              <input
                inputMode="numeric"
                value={confirmCode}
                onChange={(e) => setConfirmCode(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="4-digit code"
                className="w-full px-4 py-3 border border-zinc-200 rounded-lg font-mono text-lg tracking-[0.4em] text-center focus:outline-none focus:border-ink"
              />
            ) : (
              <div className="aspect-square bg-ink rounded-xl flex items-center justify-center relative">
                <QrCode className="size-24 text-paper" />
                <div className="absolute inset-8 border-2 border-seal-amber rounded-lg animate-pulse" />
                <p className="absolute bottom-4 text-paper text-xs">Scanning…</p>
              </div>
            )}
            <div className="mt-8">
              <PrimaryButton
                disabled={confirmMode === "code" && confirmCode.length !== 4}
                onClick={() => {
                  navigator.vibrate?.(50);
                  setStep(2);
                }}
              >
                Continue
              </PrimaryButton>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="px-5">
            <h2 className="text-xl font-semibold mb-1">Capture evidence</h2>
            <p className="text-sm text-zinc-500 mb-5">
              All 5 captures are required. Tap a row to record.
            </p>
            <div className="space-y-2">
              {evidenceSteps.map((s) => {
                const state = evidence[s.key];
                const progress = uploadProgress[s.key] ?? 0;
                return (
                  <button
                    key={s.key}
                    onClick={() => {
                      if (state === "empty") {
                        navigator.vibrate?.(50);
                        capture(s.key);
                      }
                    }}
                    disabled={state !== "empty"}
                    className={`w-full p-3 rounded-lg flex items-center gap-3 text-left ${
                      state === "captured"
                        ? "bg-green-50 border border-green-200"
                        : state === "uploading"
                          ? "bg-amber-50 border border-amber-200"
                          : "bg-white border-2 border-dashed border-zinc-200"
                    }`}
                  >
                    <div className="size-10 rounded flex items-center justify-center bg-zinc-100 shrink-0">
                      {s.key === "video" ? (
                        <Video className="size-4 text-zinc-500" />
                      ) : state === "captured" ? (
                        <CheckCircle2 className="size-5 text-seal-green" />
                      ) : (
                        <Camera className="size-4 text-zinc-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{s.label}</p>
                      {state === "uploading" && (
                        <div className="mt-1 h-1 w-full bg-amber-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-seal-amber transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      )}
                      {state === "empty" && (
                        <p className="text-[11px] text-zinc-400 mt-0.5">Tap to capture</p>
                      )}
                    </div>
                    {state === "captured" && (
                      <StatusPill variant="green" mono>
                        ✓ OK
                      </StatusPill>
                    )}
                    {state === "uploading" && (
                      <span className="text-[10px] font-mono text-seal-amber">{progress}%</span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-zinc-400 mt-3">
              Live capture only — gallery uploads not allowed.
            </p>
            <div className="mt-8">
              <PrimaryButton
                disabled={!allCaptured}
                onClick={() => {
                  navigator.vibrate?.(50);
                  setStep(3);
                }}
              >
                {allCaptured ? "Continue" : "Complete all 5 captures"}
              </PrimaryButton>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="px-5">
            <h2 className="text-xl font-semibold mb-1">Suggest condition</h2>
            <p className="text-sm text-zinc-500 mb-5">
              Your suggestion — the Hub Person will make the final call.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {conditionGrades.map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    navigator.vibrate?.(50);
                    setGrade(g);
                  }}
                  className={`p-4 rounded-lg text-sm font-medium border text-center ${
                    grade === g
                      ? "bg-ink text-paper border-ink"
                      : "bg-white text-ink border-black/10"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="mt-8">
              <PrimaryButton
                disabled={!grade}
                onClick={() => {
                  navigator.vibrate?.(50);
                  setStep(4);
                }}
              >
                Continue
              </PrimaryButton>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="px-5">
            <h2 className="text-xl font-semibold mb-1">Buyer confirms</h2>
            <p className="text-sm text-zinc-500 mb-5">
              Ask the buyer to enter the OTP sent to their phone.
            </p>
            <input
              inputMode="numeric"
              value={buyerOtp}
              onChange={(e) => setBuyerOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="4-digit OTP"
              className="w-full px-4 py-3 border border-zinc-200 rounded-lg font-mono text-lg tracking-[0.4em] text-center focus:outline-none focus:border-ink"
            />
            <p className="text-[11px] text-zinc-400 mt-2 text-center">
              Any 4-digit code works in this prototype.
            </p>
            <div className="mt-8">
              <PrimaryButton
                disabled={buyerOtp.length !== 4}
                onClick={() => {
                  navigator.vibrate?.([50, 50]);
                  finish();
                  setStep(5);
                }}
              >
                Verify & Continue
              </PrimaryButton>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="px-5 flex flex-col items-center text-center pt-10">
            <div className="size-20 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <CheckCircle2 className="size-10 text-seal-green" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">Pickup recorded</h2>
            <p className="text-sm text-zinc-500 max-w-xs">
              Deliver this to <strong>North-West Hub</strong> — it'll appear on your route.
            </p>
            <div className="mt-8 w-full">
              <PrimaryButton
                onClick={() => {
                  navigator.vibrate?.(50);
                  navigate({ to: "/agent/tasks" });
                }}
              >
                Back to Tasks
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function InfoRow({
  label,
  value,
  action,
}: {
  label: string;
  value: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-2 border-b border-black/5">
      <div className="min-w-0 flex-1">
        <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-0.5">{label}</p>
        <p className="text-sm text-ink">{value}</p>
      </div>
      {action}
    </div>
  );
}
