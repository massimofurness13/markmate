"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Camera,
  CheckCircle2,
  BarChart3,
  Users,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    icon: Camera,
    color: "from-emerald-400 to-teal-500",
    title: "Snap & Mark",
    subtitle: "Take a photo of student work",
    description:
      "Upload or photograph handwritten work. Our AI reads the answers, marks them against your answer key, and identifies misconceptions — in seconds.",
  },
  {
    icon: CheckCircle2,
    color: "from-blue-400 to-indigo-500",
    title: "Review & Override",
    subtitle: "You stay in control",
    description:
      "Every mark is reviewable. Tap any question to override the AI's decision. Scores update instantly. You always have the final say.",
  },
  {
    icon: BarChart3,
    color: "from-violet-400 to-purple-500",
    title: "Track Progress",
    subtitle: "See the bigger picture",
    description:
      "Compare performance across assessments, terms, and classes. Spot trends, identify struggling students, and celebrate progress — all in one view.",
  },
  {
    icon: Users,
    color: "from-amber-400 to-orange-500",
    title: "Intervention Groups",
    subtitle: "Target your support",
    description:
      "Students with shared misconceptions are automatically grouped. Copy a group list and hand it to your TA for focused small-group intervention.",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const current = steps[step];
  const Icon = current.icon;
  const isLast = step === steps.length - 1;

  const handleNext = () => {
    if (isLast) {
      localStorage.setItem("markmate_onboarded", "true");
      router.replace("/dashboard");
    } else {
      setStep(step + 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem("markmate_onboarded", "true");
    router.replace("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/20 via-transparent to-transparent" />

      <div className="relative flex-1 flex flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="flex justify-end mb-8">
            <button
              onClick={handleSkip}
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              Skip
            </button>
          </div>

          <div className="text-center space-y-6">
            <div
              className={`mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br ${current.color} flex items-center justify-center shadow-2xl`}
            >
              <Icon className="h-10 w-10 text-white" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-heading text-white">
                {current.title}
              </h1>
              <p className="text-sm font-medium text-emerald-300/70">
                {current.subtitle}
              </p>
            </div>

            <p className="text-sm text-gray-400 leading-relaxed max-w-xs mx-auto">
              {current.description}
            </p>
          </div>

          <div className="mt-12 space-y-4">
            <Button
              onClick={handleNext}
              className="w-full h-12 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-emerald-950 font-bold rounded-xl text-sm"
            >
              {isLast ? "Get Started" : "Next"}
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>

            <div className="flex justify-center gap-2">
              {steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setStep(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === step
                      ? "w-6 bg-emerald-400"
                      : "w-1.5 bg-gray-700 hover:bg-gray-600"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
