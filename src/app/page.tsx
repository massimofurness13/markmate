"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Camera, BarChart3, Users, CheckCircle2, Zap, ArrowRight, LogIn } from "lucide-react";

export default function LandingPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 overflow-hidden relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-800/30 via-transparent to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-3xl" />

      <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm space-y-10">
          <div className="text-center space-y-4">
            <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-2xl shadow-emerald-500/30 ring-1 ring-white/10">
              <CheckCircle2 className="h-10 w-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-heading text-white tracking-tight">
                MarkMate
              </h1>
              <p className="text-emerald-200/80 text-base mt-2 leading-relaxed">
                AI-powered marking for primary school teachers.
                <br />
                <span className="text-emerald-300 font-semibold">Snap. Mark. Done.</span>
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {[
              {
                icon: Camera,
                title: "Photo marking",
                desc: "Snap student papers, get instant marks & feedback",
                color: "from-emerald-400 to-teal-400",
              },
              {
                icon: BarChart3,
                title: "Class insights",
                desc: "Spot misconceptions and topics to reteach",
                color: "from-blue-400 to-cyan-400",
              },
              {
                icon: Users,
                title: "Track progress",
                desc: "Monitor each student's journey over time",
                color: "from-violet-400 to-purple-400",
              },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div
                key={title}
                className="flex items-center gap-4 rounded-2xl bg-white/[0.07] backdrop-blur-sm p-4 ring-1 ring-white/10 hover:bg-white/[0.12] transition-all duration-200"
              >
                <div className={`rounded-xl bg-gradient-to-br ${color} p-2.5 shadow-lg`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{title}</p>
                  <p className="text-xs text-emerald-200/60">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-2">
            {user ? (
              <Button
                className="w-full h-13 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-emerald-950 text-base font-bold rounded-xl shadow-xl shadow-emerald-500/25 transition-all duration-200 hover:shadow-emerald-400/30 hover:scale-[1.02] active:scale-[0.98]"
                onClick={() => router.push("/dashboard")}
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <>
                <Button
                  className="w-full h-13 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-emerald-950 text-base font-bold rounded-xl shadow-xl shadow-emerald-500/25 transition-all duration-200 hover:shadow-emerald-400/30 hover:scale-[1.02] active:scale-[0.98]"
                  onClick={() => router.push("/auth/signup")}
                >
                  Get Started Free
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
                <Button
                  variant="outline"
                  className="w-full h-11 bg-white/5 border-white/10 text-white hover:bg-white/10 rounded-xl"
                  onClick={() => router.push("/auth/login")}
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  Sign In
                </Button>
              </>
            )}
            <p className="text-xs text-center text-emerald-400/50">
              Free to use &middot; No credit card required
            </p>
          </div>

          <div className="flex items-center justify-center gap-6 pt-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">10s</p>
              <p className="text-[10px] text-emerald-300/50 uppercase tracking-wider">per paper</p>
            </div>
            <div className="w-px h-8 bg-emerald-700/50" />
            <div className="text-center">
              <p className="text-2xl font-bold text-white">
                <Zap className="h-5 w-5 inline text-amber-400 -mt-1" /> AI
              </p>
              <p className="text-[10px] text-emerald-300/50 uppercase tracking-wider">powered</p>
            </div>
            <div className="w-px h-8 bg-emerald-700/50" />
            <div className="text-center">
              <p className="text-2xl font-bold text-white">KS1-2</p>
              <p className="text-[10px] text-emerald-300/50 uppercase tracking-wider">coverage</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
