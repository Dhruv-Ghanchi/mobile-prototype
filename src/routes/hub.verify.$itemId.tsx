import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, X, ShieldCheck } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { StepDots, PrimaryButton, SecondaryButton, Mono } from "../components/ui";
import { useAppState } from "../lib/appState";
import { conditionGrades, generateSealCode } from "../lib/mockData";

export const Route = createFileRoute("/hub/verify/$itemId")({
  component: VerifyFlow,
});

function VerifyFlow() {
  const { itemId } = Route.useParams();
  const { role, hubItems, updateHubItem, bins, incrementBin } = useAppState();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [matches, setMatches] = useState<boolean | null>(null);
  const [flagReason, setFlagReason] = useState("");
  const [grade, setGrade] = useState<string | null>(null);
  const [seal, setSeal] = useState<string | null>(null);
  const [bin, setBin] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [photoOpen, setPhotoOpen] = useState<string | null>(null);

  if (role !== "hub") return <Navigate to="/" />;
  const item = hubItems.find((h) => h.id === itemId);
  if (!item) return <Navigate to="/hub/incoming" />;

  const doFlag = () => {
    updateHubItem(item.id, { status: "flagged", flagReason });
    setStep(5);
  };

  const doStore = () => {
    if (!seal || !bin || !grade) return;
    updateHubItem(item.id, {
      status: "sealed",
      sealCode: seal,
      bin,
      finalGrade: grade,
    });
    incrementBin(bin);
    setStep(5);
  };

  return (
    <>
      <TopBar title="Verify & Seal" showBack />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="pt-5 pb-4">
          <StepDots total={5} current={step} />
        </div>

        {step === 0 && (
          <div className="px-5">
            <h2 className="text-xl font-semibold mb-1">Review evidence</h2>
            <p className="text-sm text-zinc-500 mb-4">
              5 captures from {item.agent}. Tap to enlarge.
            </p>
            <div className="grid grid-cols-3 gap-2">
              {item.photos.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setPhotoOpen(p)}
                  className="aspect-square rounded-lg overflow-hidden bg-zinc-100 border border-black/5"
                >
                  <img src={p} alt={`Evidence ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <div className="mt-5 p-3 bg-white border border-black/5 rounded-lg">
              <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-1">
                Agent suggested grade
              </p>
              <p className="text-sm font-medium">{item.suggestedGrade}</p>
            </div>
            <div className="mt-8">
              <PrimaryButton onClick={() => setStep(1)}>Continue</PrimaryButton>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="px-5">
            <h2 className="text-xl font-semibold mb-1">Does it match?</h2>
            <p className="text-sm text-zinc-500 mb-6">
              Confirm the physical item matches what's expected.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  setMatches(true);
                  setGrade(item.suggestedGrade);
                  setStep(2);
                }}
                className="p-6 rounded-xl bg-white border-2 border-green-200 text-seal-green flex flex-col items-center gap-2"
              >
                <CheckCircle2 className="size-8" />
                <span className="text-sm font-semibold">Yes, matches</span>
              </button>
              <button
                onClick={() => {
                  setMatches(false);
                  setStep(4);
                }}
                className="p-6 rounded-xl bg-white border-2 border-red-200 text-seal-red flex flex-col items-center gap-2"
              >
                <X className="size-8" />
                <span className="text-sm font-semibold">No, flag it</span>
              </button>
            </div>
          </div>
        )}

        {step === 2 && matches && (
          <div className="px-5">
            <h2 className="text-xl font-semibold mb-1">Confirm condition</h2>
            <p className="text-sm text-zinc-500 mb-5">
              Pre-filled from agent. Adjust if needed — this is the final grade.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {conditionGrades.map((g) => (
                <button
                  key={g}
                  onClick={() => setGrade(g)}
                  className={`p-4 rounded-lg text-sm font-medium border ${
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
              <PrimaryButton disabled={!grade} onClick={() => setStep(3)}>
                Continue
              </PrimaryButton>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="px-5">
            <h2 className="text-xl font-semibold mb-1">Apply seal</h2>
            <p className="text-sm text-zinc-500 mb-5">
              Generate a tamper-evident seal and bind it to this item.
            </p>
            <div className="bg-ink text-paper rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                  Secure Closure
                </span>
                <ShieldCheck className="size-4 text-seal-amber" />
              </div>
              <div className="border-2 border-dashed border-zinc-700 rounded-lg p-4 text-center">
                {seal ? (
                  <Mono className="text-xl tracking-[0.15em] font-semibold text-paper">
                    #{seal}
                  </Mono>
                ) : (
                  <p className="text-xs text-zinc-500">No seal yet</p>
                )}
              </div>
              <button
                onClick={() => setSeal(generateSealCode())}
                className="w-full mt-4 py-2.5 rounded-lg bg-zinc-800 text-paper text-sm font-medium border border-white/10"
              >
                {seal ? "Regenerate" : "Generate Seal"}
              </button>
            </div>

            <div className="mt-4">
              <label className="text-[10px] uppercase tracking-widest text-zinc-400 font-semibold">
                Assign to bin
              </label>
              <div className="grid grid-cols-4 gap-2 mt-2">
                {bins.map((b) => {
                  const full = b.used >= b.capacity;
                  return (
                    <button
                      key={b.code}
                      disabled={full}
                      onClick={() => setBin(b.code)}
                      className={`py-3 rounded-lg font-mono text-xs font-semibold border ${
                        bin === b.code
                          ? "bg-ink text-paper border-ink"
                          : full
                            ? "bg-zinc-100 text-zinc-300 border-black/5"
                            : "bg-white text-ink border-black/10"
                      }`}
                    >
                      {b.code}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4">
              <label className="text-[10px] uppercase tracking-widest text-zinc-400 font-semibold">
                Note (optional)
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                className="w-full mt-1 px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:border-ink"
              />
            </div>

            <div className="mt-6">
              <PrimaryButton disabled={!seal || !bin} onClick={doStore}>
                Store Item — Done
              </PrimaryButton>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="px-5">
            <h2 className="text-xl font-semibold mb-1">What's wrong?</h2>
            <p className="text-sm text-zinc-500 mb-4">
              Describe the mismatch. The item will move to Flagged for supervisor review.
            </p>
            <textarea
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
              rows={5}
              placeholder="e.g. different color than photos, damaged beyond agent's report…"
              className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:border-seal-red"
            />
            <div className="mt-6 space-y-2">
              <PrimaryButton
                disabled={flagReason.trim().length < 5}
                onClick={doFlag}
                className="!bg-seal-red"
              >
                Flag this item
              </PrimaryButton>
              <SecondaryButton onClick={() => setStep(1)}>Back</SecondaryButton>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="px-5 flex flex-col items-center text-center pt-10">
            <div
              className={`size-20 rounded-full flex items-center justify-center mb-4 ${
                matches ? "bg-green-100" : "bg-red-100"
              }`}
            >
              {matches ? (
                <CheckCircle2 className="size-10 text-seal-green" />
              ) : (
                <X className="size-10 text-seal-red" />
              )}
            </div>
            <h2 className="text-2xl font-semibold mb-2">
              {matches ? "Sealed & stored" : "Flagged for review"}
            </h2>
            {matches && seal && bin && (
              <div className="mt-2 text-sm text-zinc-500">
                <Mono className="text-ink">#{seal}</Mono> → Bin{" "}
                <Mono className="text-ink">{bin}</Mono>
              </div>
            )}
            <div className="mt-8 w-full">
              <PrimaryButton
                onClick={() => navigate({ to: matches ? "/hub/incoming" : "/hub/flagged" })}
              >
                {matches ? "Back to Incoming" : "View Flagged"}
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>

      {photoOpen && (
        <div
          className="absolute inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setPhotoOpen(null)}
        >
          <img src={photoOpen} alt="" className="max-w-full max-h-full rounded-lg" />
          <button
            className="absolute top-4 right-4 text-white p-2"
            onClick={() => setPhotoOpen(null)}
          >
            <X className="size-6" />
          </button>
        </div>
      )}
    </>
  );
}
