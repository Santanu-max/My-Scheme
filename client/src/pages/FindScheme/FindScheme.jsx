import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useFormContext } from "../../context/FormContext.jsx";
import "./find-scheme.css";

const STEPS = [
  { path: "/find-scheme", label: "About you" },
  { path: "/find-scheme/screen-2", label: "Location" },
  { path: "/find-scheme/screen-3", label: "Your need" },
  { path: "/find-scheme/screen-4", label: "Eligibility" },
  { path: "/find-scheme/screen-background", label: "Background" },
  { path: "/find-scheme/screen-work", label: "Work & study" },
  { path: "/find-scheme/screen-income", label: "Income" },
];

const normalizePath = (pathname) =>
  pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

function getStepIndex(pathname) {
  const path = normalizePath(pathname);
  return STEPS.findIndex((step) => step.path === path);
}

function FindScheme() {
  const navigate = useNavigate();
  const location = useLocation();
  const { resetForm } = useFormContext();
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const stepIndex = getStepIndex(location.pathname);

  // Any route that isn't one of the wizard steps is the results page.
  const isResults = stepIndex === -1;
  const currentStep = isResults ? 0 : stepIndex;
  const progress = Math.round(((currentStep + 1) / STEPS.length) * 100);

  const confirmReset = () => {
    resetForm();
    setShowResetConfirm(false);
    navigate("/find-scheme");
  };

  const outlet = (
    <Outlet context={{ onResetClick: () => setShowResetConfirm(true) }} />
  );

  return (
    <main className="find-scheme-page pt-[76px]">
      <div className="find-scheme-glow find-scheme-glow-one" />
      <div className="find-scheme-glow find-scheme-glow-two" />

      <div
        className={`mx-auto py-10 sm:py-14 ${
          isResults
            ? "max-w-none px-4 sm:px-6"
            : "max-w-3xl px-4 sm:px-6 lg:px-8"
        }`}
      >
        {isResults ? (
          /* Results: no hero, no progress, no wizard card */
          outlet
        ) : (
          <>
            <div className="mb-7 text-center">
              <span className="inline-flex rounded-full border border-green-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-700 shadow-sm">
                Personalised Scheme Finder
              </span>
              <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                Find schemes that fit your situation
              </h1>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Answer only what you know. We use your answers as relevance
                signals against the uploaded 4,819-scheme dataset.
              </p>
            </div>

            <div className="scheme-wizard-card">
              <div className="mb-8">
                <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>
                    Step {currentStep + 1} of {STEPS.length}
                  </span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-green-600 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="mb-8 hidden grid-cols-7 gap-2 sm:grid">
                {STEPS.map((step, index) => (
                  <div key={step.path} className="text-center">
                    <div
                      className={`mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                        index <= currentStep
                          ? "bg-green-700 text-white"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {index < currentStep ? "✓" : index + 1}
                    </div>
                    <span
                      className={`text-[10px] font-semibold ${
                        index <= currentStep ? "text-green-700" : "text-slate-400"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>

              {outlet}
            </div>
          </>
        )}

        <p className="mt-5 text-center text-xs leading-5 text-slate-500">
          Your answers stay in this browser until you reset them. Final
          eligibility is always decided by the scheme authority.
        </p>
      </div>

      {showResetConfirm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-2xl">
            <h2 className="text-center text-xl font-black text-slate-900">
              Start over?
            </h2>
            <p className="mt-2 text-center text-sm leading-6 text-slate-600">
              This clears the answers saved for the scheme finder.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Keep answers
              </button>
              <button
                type="button"
                onClick={confirmReset}
                className="flex-1 rounded-full bg-green-700 px-5 py-3 text-sm font-bold text-white hover:bg-green-800"
              >
                Start over
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default FindScheme;