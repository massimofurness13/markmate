"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { store } from "@/lib/store";
import { seedDemoData } from "@/lib/demo-data";
import { SchoolClass, Assessment } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Camera,
  Users,
  TrendingUp,
  ChevronRight,
  Plus,
  AlertTriangle,
  BarChart3,
} from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined" && !localStorage.getItem("markmate_onboarded")) {
      router.replace("/onboarding");
      return;
    }
    (async () => {
      if (user) await seedDemoData(user.id);
      const [cls, asmt] = await Promise.all([
        store.classes.list(),
        store.assessments.list(),
      ]);
      setClasses(cls);
      setAssessments(asmt);
    })();
  }, [user, router]);

  const classMap = new Map(classes.map((c) => [c.id, c]));

  const recentAssessments = [...assessments]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const displayName =
    user?.user_metadata?.name || user?.email?.split("@")[0] || "Teacher";

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-heading text-gray-900">
            Hi, {displayName}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {classes.length === 0
              ? "Get started by creating a class"
              : `${classes.length} class${classes.length !== 1 ? "es" : ""} · ${assessments.length} assessment${assessments.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white text-sm font-bold">
          {displayName[0].toUpperCase()}
        </div>
      </div>

      <Link href="/mark">
        <Card className="mb-6 p-5 bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-600 text-white border-0 shadow-xl shadow-emerald-600/20 hover:shadow-emerald-600/30 hover:scale-[1.01] transition-all duration-200 cursor-pointer rounded-2xl">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/15 p-3.5 backdrop-blur-sm ring-1 ring-white/10">
              <Camera className="h-7 w-7" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold">Mark Student Work</h2>
              <p className="text-sm text-emerald-100/80 mt-0.5">
                Upload photos & get AI-powered marks
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-emerald-200" />
          </div>
        </Card>
      </Link>

      <Link href="/analytics">
        <Card className="mb-4 p-4 hover:shadow-lg transition-all duration-200 cursor-pointer rounded-xl border-gray-100 hover:border-indigo-100 group">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-2.5 group-hover:bg-indigo-100 transition-colors">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm text-gray-900">
                Comparative Analytics
              </p>
              <p className="text-xs text-gray-500">
                Compare classes, terms &amp; assessments
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-indigo-400 transition-colors" />
          </div>
        </Card>
      </Link>

      <div className="grid grid-cols-3 gap-3 mb-8">
        <Link href="/classes">
          <Card className="p-4 hover:shadow-lg transition-all duration-200 cursor-pointer h-full rounded-xl border-gray-100 hover:border-blue-100 group">
            <div className="rounded-xl bg-blue-50 p-2 w-fit mb-3 group-hover:bg-blue-100 transition-colors">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <p className="font-semibold text-sm text-gray-900">Classes</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {classes.length}
            </p>
          </Card>
        </Link>
        <Link href="/students">
          <Card className="p-4 hover:shadow-lg transition-all duration-200 cursor-pointer h-full rounded-xl border-gray-100 hover:border-violet-100 group">
            <div className="rounded-xl bg-violet-50 p-2 w-fit mb-3 group-hover:bg-violet-100 transition-colors">
              <TrendingUp className="h-5 w-5 text-violet-600" />
            </div>
            <p className="font-semibold text-sm text-gray-900">Progress</p>
            <p className="text-xs text-gray-500 mt-0.5">Tracking</p>
          </Card>
        </Link>
        <Link href="/interventions">
          <Card className="p-4 hover:shadow-lg transition-all duration-200 cursor-pointer h-full rounded-xl border-gray-100 hover:border-amber-100 group">
            <div className="rounded-xl bg-amber-50 p-2 w-fit mb-3 group-hover:bg-amber-100 transition-colors">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            </div>
            <p className="font-semibold text-sm text-gray-900">Groups</p>
            <p className="text-xs text-gray-500 mt-0.5">Interventions</p>
          </Card>
        </Link>
      </div>

      {classes.length === 0 ? (
        <Card className="p-8 text-center border-dashed border-2 rounded-2xl border-gray-200">
          <div className="rounded-2xl bg-gray-100 p-4 w-fit mx-auto mb-4">
            <Users className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-700 mb-1">No classes yet</h3>
          <p className="text-sm text-gray-500 mb-5">
            Create your first class with a student roster to get started
          </p>
          <Link href="/classes">
            <Button variant="outline" size="sm" className="rounded-lg">
              <Plus className="h-4 w-4 mr-1" />
              Create Class
            </Button>
          </Link>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">
              Recent Assessments
            </h3>
            <Link
              href="/assessments"
              className="text-xs text-emerald-600 font-medium hover:text-emerald-700"
            >
              View all ({assessments.length})
            </Link>
          </div>
          {recentAssessments.length === 0 ? (
            <Card className="p-5 text-center rounded-xl">
              <p className="text-sm text-gray-500">
                No assessments yet. Start by marking some work!
              </p>
            </Card>
          ) : (
            <div className="space-y-2">
              {recentAssessments.map((a) => {
                const cls = classMap.get(a.classId);
                const pct = a.classSummary?.averagePercentage;
                return (
                  <Link key={a.id} href={`/mark/${a.id}`}>
                    <Card className="p-4 hover:shadow-lg transition-all duration-200 cursor-pointer rounded-xl border-gray-100 hover:border-emerald-100 group">
                      <div className="flex items-center justify-between">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm text-gray-900 truncate">
                            {a.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {cls?.name} · Year {a.yearGroup} ·{" "}
                            {new Date(a.date).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                            })}
                          </p>
                        </div>
                        {pct !== undefined && (
                          <div className="flex items-center gap-2">
                            <div className="text-right">
                              <span
                                className={`text-lg font-bold ${
                                  pct >= 70
                                    ? "text-emerald-600"
                                    : pct >= 50
                                      ? "text-amber-600"
                                      : "text-red-500"
                                }`}
                              >
                                {pct}%
                              </span>
                            </div>
                            <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-emerald-400 transition-colors" />
                          </div>
                        )}
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
