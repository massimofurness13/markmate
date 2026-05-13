"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { store } from "@/lib/store";
import { SchoolClass, Assessment, StudentResult } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Minus,
  Users,
  FileText,
  Target,
} from "lucide-react";

type ViewMode = "timeline" | "classes" | "terms";

interface AssessmentWithResults {
  assessment: Assessment;
  results: StudentResult[];
  avgPct: number;
}

function getUKTerm(dateStr: string): string {
  const d = new Date(dateStr);
  const m = d.getMonth();
  if (m >= 8 && m <= 11) return "Autumn";
  if (m >= 0 && m <= 3) return "Spring";
  return "Summer";
}

function getAcademicYear(dateStr: string): string {
  const d = new Date(dateStr);
  const m = d.getMonth();
  const y = d.getFullYear();
  const startYear = m >= 8 ? y : y - 1;
  return `${startYear}/${(startYear + 1).toString().slice(2)}`;
}

export default function AnalyticsPage() {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [selectedClassId, setSelectedClassId] = useState("all");
  const [view, setView] = useState<ViewMode>("timeline");
  const [assessmentData, setAssessmentData] = useState<
    AssessmentWithResults[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    store.classes.list().then(setClasses);
  }, []);

  useEffect(() => {
    setLoading(true);
    (async () => {
      const assessments =
        selectedClassId === "all"
          ? await store.assessments.list()
          : await store.assessments.list(selectedClassId);

      const withResults: AssessmentWithResults[] = [];
      for (const a of assessments) {
        const results = await store.results.list(a.id);
        if (results.length > 0) {
          const avgPct = Math.round(
            results.reduce((sum, r) => sum + r.percentage, 0) / results.length
          );
          withResults.push({ assessment: a, results, avgPct });
        }
      }

      withResults.sort(
        (a, b) =>
          new Date(a.assessment.date).getTime() -
          new Date(b.assessment.date).getTime()
      );

      setAssessmentData(withResults);
      setLoading(false);
    })();
  }, [selectedClassId]);

  const classMap = useMemo(
    () => new Map(classes.map((c) => [c.id, c])),
    [classes]
  );

  const overallAvg =
    assessmentData.length > 0
      ? Math.round(
          assessmentData.reduce((s, d) => s + d.avgPct, 0) /
            assessmentData.length
        )
      : 0;

  const totalStudents = useMemo(() => {
    const ids = new Set<string>();
    for (const d of assessmentData) {
      for (const r of d.results) {
        if (r.studentId) ids.add(r.studentId);
      }
    }
    return ids.size;
  }, [assessmentData]);

  const trend = useMemo(() => {
    if (assessmentData.length < 2) return 0;
    const half = Math.floor(assessmentData.length / 2);
    const firstHalf = assessmentData.slice(0, half);
    const secondHalf = assessmentData.slice(half);
    const avgFirst =
      firstHalf.reduce((s, d) => s + d.avgPct, 0) / firstHalf.length;
    const avgSecond =
      secondHalf.reduce((s, d) => s + d.avgPct, 0) / secondHalf.length;
    return Math.round(avgSecond - avgFirst);
  }, [assessmentData]);

  const termData = useMemo(() => {
    const terms = new Map<
      string,
      { assessments: AssessmentWithResults[]; avgPct: number }
    >();
    for (const d of assessmentData) {
      const term = getUKTerm(d.assessment.date);
      const year = getAcademicYear(d.assessment.date);
      const key = `${term} ${year}`;
      const existing = terms.get(key);
      if (existing) {
        existing.assessments.push(d);
        existing.avgPct = Math.round(
          existing.assessments.reduce((s, a) => s + a.avgPct, 0) /
            existing.assessments.length
        );
      } else {
        terms.set(key, { assessments: [d], avgPct: d.avgPct });
      }
    }
    return terms;
  }, [assessmentData]);

  const classComparison = useMemo(() => {
    if (selectedClassId !== "all") return [];
    const byClass = new Map<
      string,
      { cls: SchoolClass; assessments: AssessmentWithResults[]; avgPct: number }
    >();
    for (const d of assessmentData) {
      const cls = classMap.get(d.assessment.classId);
      if (!cls) continue;
      const existing = byClass.get(cls.id);
      if (existing) {
        existing.assessments.push(d);
        existing.avgPct = Math.round(
          existing.assessments.reduce((s, a) => s + a.avgPct, 0) /
            existing.assessments.length
        );
      } else {
        byClass.set(cls.id, { cls, assessments: [d], avgPct: d.avgPct });
      }
    }
    return Array.from(byClass.values()).sort((a, b) => b.avgPct - a.avgPct);
  }, [assessmentData, selectedClassId, classMap]);

  const maxPct = Math.max(100, ...assessmentData.map((d) => d.avgPct));

  function pctTextColor(pct: number) {
    if (pct >= 70) return "text-emerald-600";
    if (pct >= 50) return "text-amber-600";
    return "text-red-600";
  }

  function barBg(pct: number) {
    if (pct >= 70) return "bg-emerald-500";
    if (pct >= 50) return "bg-amber-500";
    return "bg-red-500";
  }

  function barBgLight(pct: number) {
    if (pct >= 70) return "bg-emerald-100";
    if (pct >= 50) return "bg-amber-100";
    return "bg-red-100";
  }

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-500">
            Compare performance across assessments
          </p>
        </div>
      </div>

      <div className="mb-4">
        <Select
          key={selectedClassId}
          defaultValue={selectedClassId}
          onValueChange={(v) => v && setSelectedClassId(v)}
        >
          <SelectTrigger>
            <span className="flex flex-1 text-left">
              {selectedClassId === "all"
                ? "All Classes"
                : (() => {
                    const c = classes.find((c) => c.id === selectedClassId);
                    return c ? `${c.name} — Year ${c.yearGroup}` : "Select a class";
                  })()}
            </span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name} — Year {c.yearGroup}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <Card className="p-8 text-center rounded-xl">
          <p className="text-sm text-gray-500">Loading analytics...</p>
        </Card>
      ) : assessmentData.length === 0 ? (
        <Card className="p-8 text-center border-dashed border-2 rounded-xl">
          <BarChart3 className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <h3 className="font-medium text-gray-700 mb-1">No data yet</h3>
          <p className="text-sm text-gray-500">
            Mark some assessments to see analytics here.
          </p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 mb-5">
            <Card className="p-3 rounded-xl text-center">
              <FileText className="h-4 w-4 text-blue-500 mx-auto mb-1" />
              <p className="text-lg font-bold text-gray-900">
                {assessmentData.length}
              </p>
              <p className="text-[10px] text-gray-500">Assessments</p>
            </Card>
            <Card className="p-3 rounded-xl text-center">
              <Target className="h-4 w-4 text-emerald-500 mx-auto mb-1" />
              <p
                className={`text-lg font-bold ${pctTextColor(overallAvg)}`}
              >
                {overallAvg}%
              </p>
              <p className="text-[10px] text-gray-500">Average</p>
            </Card>
            <Card className="p-3 rounded-xl text-center">
              {trend > 0 ? (
                <TrendingUp className="h-4 w-4 text-emerald-500 mx-auto mb-1" />
              ) : trend < 0 ? (
                <TrendingDown className="h-4 w-4 text-red-500 mx-auto mb-1" />
              ) : (
                <Minus className="h-4 w-4 text-gray-400 mx-auto mb-1" />
              )}
              <p
                className={`text-lg font-bold ${trend > 0 ? "text-emerald-600" : trend < 0 ? "text-red-600" : "text-gray-500"}`}
              >
                {trend > 0 ? "+" : ""}
                {trend}%
              </p>
              <p className="text-[10px] text-gray-500">Trend</p>
            </Card>
          </div>

          <div className="flex gap-1 mb-5 bg-gray-100 p-1 rounded-lg">
            {(
              [
                { key: "timeline", label: "Timeline" },
                { key: "classes", label: "Classes" },
                { key: "terms", label: "Terms" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setView(tab.key)}
                className={`flex-1 text-xs font-medium py-2 rounded-md transition-all ${
                  view === tab.key
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {view === "timeline" && (
            <div className="space-y-2">
              {assessmentData.map((d) => {
                const cls = classMap.get(d.assessment.classId);
                return (
                  <Link key={d.assessment.id} href={`/mark/${d.assessment.id}`}>
                    <Card className="p-3 rounded-xl hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-gray-900 truncate">
                            {d.assessment.title}
                          </p>
                          <p className="text-[10px] text-gray-500">
                            {cls?.name} ·{" "}
                            {new Date(d.assessment.date).toLocaleDateString(
                              "en-GB",
                              { day: "numeric", month: "short" }
                            )}
                          </p>
                        </div>
                        <span
                          className={`text-sm font-bold ${pctTextColor(d.avgPct)}`}
                        >
                          {d.avgPct}%
                        </span>
                      </div>
                      <div className={`h-2 rounded-full ${barBgLight(d.avgPct)}`}>
                        <div
                          className={`h-2 rounded-full ${barBg(d.avgPct)} transition-all duration-500`}
                          style={{ width: `${(d.avgPct / maxPct) * 100}%` }}
                        />
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-[10px] text-gray-400">
                          {d.results.length} students
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {d.assessment.subject}
                        </span>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}

          {view === "classes" && (
            <>
              {selectedClassId !== "all" ? (
                <Card className="p-4 rounded-xl text-center">
                  <p className="text-sm text-gray-500">
                    Select &ldquo;All Classes&rdquo; to compare across classes.
                  </p>
                </Card>
              ) : classComparison.length === 0 ? (
                <Card className="p-4 rounded-xl text-center">
                  <p className="text-sm text-gray-500">
                    No class data available.
                  </p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {classComparison.map((cc, i) => (
                    <Card key={cc.cls.id} className="p-4 rounded-xl">
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                            i === 0
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {i + 1}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-gray-900">
                            {cc.cls.name}
                          </p>
                          <p className="text-[10px] text-gray-500">
                            Year {cc.cls.yearGroup} ·{" "}
                            {cc.assessments.length} assessment
                            {cc.assessments.length !== 1 ? "s" : ""}
                          </p>
                        </div>
                        <span
                          className={`text-lg font-bold ${pctTextColor(cc.avgPct)}`}
                        >
                          {cc.avgPct}%
                        </span>
                      </div>
                      <div
                        className={`h-3 rounded-full ${barBgLight(cc.avgPct)}`}
                      >
                        <div
                          className={`h-3 rounded-full ${barBg(cc.avgPct)} transition-all duration-500`}
                          style={{ width: `${cc.avgPct}%` }}
                        />
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {cc.assessments.map((a) => (
                          <Badge
                            key={a.assessment.id}
                            variant="secondary"
                            className="text-[10px] bg-gray-50"
                          >
                            {a.assessment.title}: {a.avgPct}%
                          </Badge>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}

          {view === "terms" && (
            <div className="space-y-3">
              {Array.from(termData.entries()).map(([term, data]) => (
                <Card key={term} className="p-4 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        {term}
                      </p>
                      <p className="text-[10px] text-gray-500">
                        {data.assessments.length} assessment
                        {data.assessments.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                    <span
                      className={`text-lg font-bold ${pctTextColor(data.avgPct)}`}
                    >
                      {data.avgPct}%
                    </span>
                  </div>
                  <div
                    className={`h-3 rounded-full ${barBgLight(data.avgPct)}`}
                  >
                    <div
                      className={`h-3 rounded-full ${barBg(data.avgPct)} transition-all duration-500`}
                      style={{ width: `${data.avgPct}%` }}
                    />
                  </div>
                  <div className="mt-3 space-y-1">
                    {data.assessments.map((a) => {
                      const cls = classMap.get(a.assessment.classId);
                      return (
                        <div
                          key={a.assessment.id}
                          className="flex items-center justify-between text-[10px]"
                        >
                          <span className="text-gray-600 truncate flex-1">
                            {a.assessment.title}
                            {cls ? ` · ${cls.name}` : ""}
                          </span>
                          <span
                            className={`font-semibold ${pctTextColor(a.avgPct)} ml-2`}
                          >
                            {a.avgPct}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
