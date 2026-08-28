import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, MapPin, CheckCircle2, Package } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { StepDots, PrimaryButton, Mono } from "../components/ui";
import { MapWidget } from "../components/MapWidget";
import { useAppState } from "../lib/appState";

export const Route = createFileRoute("/agent/delivery/$taskId")({
  component: DeliveryFlow,
});

function DeliveryFlow() {
  const { taskId } = Route.useParams();
  const { role, tasks, updateTask } = useAppState();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [confirmCode, setConfirmCode] = useState("");
  const [buyerOtp, setBuyerOtp] = useState("");

  if (role !== "agent") return <Navigate to="/" />;
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return <Navigate to="/agent/tasks" />;

  const finish = () => {
    updateTask(task.id, {
      status: "completed",
      completedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    });
  };

  return (
    <>
      <TopBar title="Delivery" showBack />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="pt-5 pb-4">
          <StepDots total={4} current={step} />
        </div>

        {step === 0 && (
          <div className="px-5">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-seal-green">
              Delivery
            </span>
            <h2 className="text-xl font-semibold mt-1 mb-1">{task.product}</h2>
            <Mono className="text-xs text-zinc-500">{task.orderId}</Mono>
            <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg text-xs text-seal-green">
              Paid via UPI — no payment collection needed.
            </div>
            <div className="mt-4 space-y-3">
              <Row label="Buyer" value={task.buyer} />
              <Row
                label="Phone"
                value={<Mono>{task.phone}</Mono>}
                action={
                  <a href={`tel:${task.phone}`} className="text-seal-amber">
                    <Phone className="size-4" />
                  </a>
                }
              />
              <Row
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
                Start Delivery
              </PrimaryButton>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="px-5">
            <h2 className="text-xl font-semibold mb-1">Confirm buyer</h2>
            <p className="text-sm text-zinc-500 mb-5">
              Enter the 4-digit code the buyer shows you.
            </p>
            <input
              inputMode="numeric"
              value={confirmCode}
              onChange={(e) => setConfirmCode(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="4-digit code"
              className="w-full px-4 py-3 border border-zinc-200 rounded-lg font-mono text-lg tracking-[0.4em] text-center focus:outline-none focus:border-ink"
            />
            <div className="mt-8">
              <PrimaryButton
                disabled={confirmCode.length !== 4}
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
          <div className="px-5 flex flex-col items-center text-center pt-4">
            <div className="size-24 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-4">
              <Package className="size-12 text-ink" strokeWidth={1.4} />
            </div>
            <h2 className="text-xl font-semibold mb-1">Hand it over</h2>
            <p className="text-sm text-zinc-500 mb-8 max-w-xs">
              Hand <strong>{task.product}</strong> to the buyer now.
            </p>
            <div className="w-full">
              <PrimaryButton
                onClick={() => {
                  navigator.vibrate?.(50);
                  setStep(3);
                }}
              >
                I've handed it over
              </PrimaryButton>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="px-5">
            <h2 className="text-xl font-semibold mb-1">Buyer confirms receipt</h2>
            <p className="text-sm text-zinc-500 mb-5">
              Ask the buyer for the OTP sent to their phone.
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
                  setStep(4);
                }}
              >
                Verify & Continue
              </PrimaryButton>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="px-5 flex flex-col items-center text-center pt-10">
            <div className="size-20 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <CheckCircle2 className="size-10 text-seal-green" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">Delivered</h2>
            <p className="text-sm text-zinc-500 max-w-xs">The buyer has confirmed receipt.</p>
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

function Row({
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
        <p className="text-sm">{value}</p>
      </div>
      {action}
    </div>
  );
}
