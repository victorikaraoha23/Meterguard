"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STEPS = [
  { id: 1, title: "Create Account", description: "Set up your MeterGuard account" },
  { id: 2, title: "Create Organization", description: "Set up your billing workspace" },
  { id: 3, title: "Connect Stripe", description: "Connect your Stripe restricted API key" },
  { id: 4, title: "Verify Connection", description: "Verify Stripe credentials work" },
  { id: 5, title: "Discover Meters", description: "Find your Stripe Billing Meters" },
  { id: 6, title: "Review Meters", description: "Check meter configurations" },
  { id: 7, title: "Configure Ingestion", description: "Set up usage data ingestion" },
  { id: 8, title: "Submit Test Snapshot", description: "Send a test usage reading" },
  { id: 9, title: "Run Reconciliation", description: "Compare internal vs Stripe usage" },
  { id: 10, title: "View Results", description: "Review your first reconciliation report" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [, setStepData] = useState<any>({});

  const currentStepConfig = STEPS.find((s) => s.id === currentStep);

  const nextStep = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepComplete = (data: any) => {
    setStepData((prev) => ({ ...prev, ...data }));
    nextStep();
  };

  const progress = (currentStep / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-[#F7F6F2]">
      <nav className="border-b border-[#DCD9D0] bg-[#ECEAE4]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[#DF1377] font-semibold">MG</span>
            <span className="font-bold text-xl">MeterGuard</span>
          </div>
          <div className="text-sm text-[#5A5854]">
            Onboarding Step {currentStep} of {STEPS.length}
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-[#5A5854] mb-2">
            <span>Step {currentStep}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <div className="h-2 bg-[#DCD9D0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#DF1377] transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Step content */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold text-[#161614] mb-2">
              Step {currentStep}: {currentStepConfig?.title}
            </h2>
            <p className="text-[#5A5854]">{currentStepConfig?.description}</p>
          </div>

          {/* Step 1: Create Account */}
          {currentStep === 1 && (
            <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-8">
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                handleStepComplete({
                  email: formData.get("email"),
                  password: formData.get("password"),
                  name: formData.get("name"),
                });
              }} className="space-y-4">
                <div>
                  <label className="block text-sm text-[#5A5854] mb-1">Email address</label>
                  <input type="email" name="email" required className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm text-[#5A5854] mb-1">Password</label>
                  <input type="password" name="password" required minLength={8} className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm text-[#5A5854] mb-1">Full name</label>
                  <input type="text" name="name" required className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2" />
                </div>
                <button type="submit" className="w-full py-3 bg-[#DF1377] text-white rounded-lg font-semibold hover:bg-[#C20E66]">
                  Continue
                </button>
              </form>
            </div>
          )}

          {/* Step 2: Create Organization */}
          {currentStep === 2 && (
            <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-8">
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                handleStepComplete({
                  organizationName: formData.get("organizationName"),
                });
              }} className="space-y-4">
                <div>
                  <label className="block text-sm text-[#5A5854] mb-1">Organization name</label>
                  <input type="text" name="organizationName" required className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2" />
                </div>
                <p className="text-sm text-[#5A5854]">Your organization is your billing workspace. All reconciliation data is isolated by organization.</p>
                <button type="submit" className="w-full py-3 bg-[#DF1377] text-white rounded-lg font-semibold hover:bg-[#C20E66]">
                  Continue
                </button>
              </form>
            </div>
          )}

          {/* Step 3: Connect Stripe */}
          {currentStep === 3 && (
            <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-8">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[#161614]">Connect Stripe Restricted API Key</h3>
                <p className="text-sm text-[#5A5854] mb-4">Enter your Stripe restricted API key with read-only access to Billing Meters. Test and live modes are kept separate.</p>
                <div className="space-y-3">
                  <label className="block text-sm text-[#5A5854] mb-1">Environment</label>
                  <select className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2">
                    <option value="test">Test Mode</option>
                    <option value="live">Live Mode</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm text-[#5A5854] mb-1">Restricted API Key</label>
                  <input type="text" placeholder="sk_test_..." className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2 font-mono text-sm" />
                  <p className="text-xs text-[#5A5854]">Create a restricted key in Stripe Dashboard → Developers → API Keys → Create restricted key</p>
                </div>
                <button onClick={nextStep} className="w-full py-3 bg-[#DF1377] text-white rounded-lg font-semibold hover:bg-[#C20E66]">
                  Connect & Verify
                </button>
              </div>
            </div>
          )}

          {/* Steps 4-10 would follow similar pattern */}
          {currentStep >= 4 && currentStep <= 10 && (
            <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-[#DF1377]/10 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">⚙️</span>
              </div>
              <h3 className="text-lg font-semibold text-[#161614] mb-3">{currentStepConfig?.title}</h3>
              <p className="text-sm text-[#5A5854] mb-6">{currentStepConfig?.description}</p>
              <div className="space-y-3">
                <button onClick={nextStep} className="w-full py-3 bg-[#DF1377] text-white rounded-lg font-semibold hover:bg-[#C20E66]">
                  Continue
                </button>
                <button onClick={prevStep} className="w-full py-3 border border-[#DCD9D0] text-[#161614] rounded-lg font-semibold hover:bg-[#F7F6F2]">
                  Back
                </button>
              </div>
              <p className="text-xs text-[#5A5854] mt-6">
                {currentStep === 10 ? "View your first reconciliation report" : "Complete setup steps"}
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center pt-8">
          {currentStep > 1 && (
            <button onClick={prevStep} className="text-[#5A5854] hover:text-[#DF1377]">
              ← Back
            </button>
          )}
          {currentStep < STEPS.length && (
            <button
              onClick={() => {
                if (currentStep < 3) {
                  // For steps 1-2, handled by form submission
                } else {
                  nextStep();
                }
              }}
              className="px-6 py-3 bg-[#DF1377] text-white rounded-lg font-semibold hover:bg-[#C20E66]">
              Next →
            </button>
          )}
          {currentStep === STEPS.length && (
            <button onClick={() => router.push("/dashboard")} className="px-6 py-3 bg-[#DF1377] text-white rounded-lg font-semibold hover:bg-[#C20E66]">
              Go to Dashboard
            </button>
          )}
        </div>
      </div>
    </div>
  );
}