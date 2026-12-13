"use client";

import { useState, useEffect } from "react";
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
  const [stepData, setStepData] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const currentStepConfig = STEPS.find((s) => s.id === currentStep);

  const goToStep = (step: number) => {
    setCurrentStep(step);
  };

  const nextStep = () => {
    if (currentStep < STEPS.length) {
      setCompletedSteps((prev) => new Set([...prev, currentStep]));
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
    <div className="min-h-screen bg-[#F7F8FA]">
      <nav className="border-b border-[#E5E8EC] bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[#3157D5] font-semibold">MG</span>
            <span className="font-bold text-xl">MeterGuard</span>
          </div>
          <div className="text-sm text-[#69717D]">
            Onboarding Step {currentStep} of {STEPS.length}
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-[#69717D] mb-2">
            <span>Step {currentStep}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <div className="h-2 bg-[#E5E8EC] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#3157D5] transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Step content */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold text-[#17191D] mb-2">
              Step {currentStep}: {currentStepConfig?.title}
            </h2>
            <p className="text-[#69717D]">{currentStepConfig?.description}</p>
          </div>

          {/* Step 1: Create Account */}
          {currentStep === 1 && (
            <div className="bg-white rounded-xl border border-[#E5E8EC] p-8">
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
                  <label className="block text-sm text-[#69717D] mb-1">Email address</label>
                  <input type="email" name="email" required className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm text-[#69717D] mb-1">Password</label>
                  <input type="password" name="password" required minLength={8} className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm text-[#69717D] mb-1">Full name</label>
                  <input type="text" name="name" required className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2" />
                </div>
                <button type="submit" className="w-full py-3 bg-[#3157D5] text-white rounded-lg font-semibold hover:bg-[#2848a8]">
                  Continue
                </button>
              </form>
            </div>
          )}

          {/* Step 2: Create Organization */}
          {currentStep === 2 && (
            <div className="bg-white rounded-xl border border-[#E5E8EC] p-8">
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                handleStepComplete({
                  organizationName: formData.get("organizationName"),
                });
              }} className="space-y-4">
                <div>
                  <label className="block text-sm text-[#69717D] mb-1">Organization name</label>
                  <input type="text" name="organizationName" required className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2" />
                </div>
                <p className="text-sm text-[#69717D]">Your organization is your billing workspace. All reconciliation data is isolated by organization.</p>
                <button type="submit" className="w-full py-3 bg-[#3157D5] text-white rounded-lg font-semibold hover:bg-[#2848a8]">
                  Continue
                </button>
              </form>
            </div>
          )}

          {/* Step 3: Connect Stripe */}
          {currentStep === 3 && (
            <div className="bg-white rounded-xl border border-[#E5E8EC] p-8">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[#17191D]">Connect Stripe Restricted API Key</h3>
                <p className="text-sm text-[#69717D] mb-4">Enter your Stripe restricted API key with read-only access to Billing Meters. Test and live modes are kept separate.</p>
                <div className="space-y-3">
                  <label className="block text-sm text-[#69717D] mb-1">Environment</label>
                  <select className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2">
                    <option value="test">Test Mode</option>
                    <option value="live">Live Mode</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm text-[#69717D] mb-1">Restricted API Key</label>
                  <input type="text" placeholder="sk_test_..." className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2 font-mono text-sm" />
                  <p className="text-xs text-[#69717D]">Create a restricted key in Stripe Dashboard → Developers → API Keys → Create restricted key</p>
                </div>
                <button onClick={nextStep} className="w-full py-3 bg-[#3157D5] text-white rounded-lg font-semibold hover:bg-[#2848a8]">
                  Connect & Verify
                </button>
              </div>
            </div>
          )}

          {/* Steps 4-10 would follow similar pattern */}
          {currentStep >= 4 && currentStep <= 10 && (
            <div className="bg-white rounded-xl border border-[#E5E8EC] p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-[#3157D5]/10 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">⚙️</span>
              </div>
              <h3 className="text-lg font-semibold text-[#17191D] mb-3">{currentStepConfig?.title}</h3>
              <p className="text-sm text-[#69717D] mb-6">{currentStepConfig?.description}</p>
              <div className="space-y-3">
                <button onClick={nextStep} className="w-full py-3 bg-[#3157D5] text-white rounded-lg font-semibold hover:bg-[#2848a8]">
                  Continue
                </button>
                <button onClick={prevStep} className="w-full py-3 border border-[#E5E8EC] text-[#17191D] rounded-lg font-semibold hover:bg-[#F1F3F5]">
                  Back
                </button>
              </div>
              <p className="text-xs text-[#69717D] mt-6">
                {currentStep === 10 ? "View your first reconciliation report" : "Complete setup steps"}
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center pt-8">
          {currentStep > 1 && (
            <button onClick={prevStep} className="text-[#69717D] hover:text-[#3157D5]">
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
              className="px-6 py-3 bg-[#3157D5] text-white rounded-lg font-semibold hover:bg-[#2848a8]"
            >
              Next →
            </button>
          )}
          {currentStep === STEPS.length && (
            <button onClick={() => router.push("/dashboard")} className="px-6 py-3 bg-[#3157D5] text-white rounded-lg font-semibold hover:bg-[#2848a8]">
              Go to Dashboard
            </button>
          )}
        </div>
      </div>
    </div>
  );
}