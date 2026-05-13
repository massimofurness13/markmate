"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { store } from "@/lib/store";
import { Student, StudentResult, Assessment } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

export default function StudentProgressPage() {
  const params = useParams();
  const studentId = params.id as string;
  const [student, setStudent] = useState<Student | undefined>();
  const [results, setResults] = useState<
    (StudentResult & { assessmentTitle: string; assessmentDate: string })[]
  >([]);

  useEffect(() => {
    (async () => {
      const s = await store.students.get(studentId);
      setStudent(s);
      if (!s) return;

      const allResults = await store.results.forStudent(studentId);
      const assessmentIds = [
        ...new Set(allResults.map((r) => r.assessmentId)),
      ];

      const assessmentMap = new Map<string, Assessment>();
      await Promise.all(
        assessmentIds.map(async (aid) => {
          const a = await store.assessments.get(aid);
          if (a) assessmentMap.set(aid, a);
        })
      );

      const enriched = allResults
        .map((r) => {
          const assessment = assessmentMap.get(r.assessmentId);
          return {
            ...r,
            assessmentTitle: assessment?.title || "Unknown",
            assessmentDate: assessment?.date || r.createdAt,
          };
        })
        .sort(
          (a, b) =>
            new Date(b.assessmentDate).getTime() -
            new Date(a.assessmentDate).getTime()
        );
      setResults(enriched);
    })();
  }, [studentId]);

  if (!student) {
    return (
      <div className="px-4 py-6 max-w-lg mx-auto">
        <p className="text-gray-500">Student not found</p>
      </div>
    );
  }

  const avgPct =
    results.length > 0
      ? Math.round(
          results.reduce((sum, r) => sum + r.percentage, 0) / results.length
        )
      : null;

  const allStrengths = results.flatMap((r) => r.strengths);
  const allWeaknesses = results.flatMap((r) => r.areasToImprove);

  const strengthCounts = countOccurrences(allStrengths);
  const weaknessCounts = countOccurrences(allWeaknesses);

  const trend =
    results.length >= 2
      ? results[0].percentage - results[1].percentage
      : null;

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/students">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">{student.name}</h1>
          <p className="text-sm text-gray-500">
            {results.length} assessment{results.length !== 1 ? "s" : ""} tracked
          </p>
        </div>
        {avgPct !== null && (
          <div className="text-right">
            <p
              className={`text-2xl font-bold ${
                avgPct >= 70
                  ? "text-emerald-600"
                  : avgPct >= 40
                    ? "text-amber-600"
                    : "text-red-600"
              }`}
            >
              {avgPct}%
            </p>
            <p className="text-xs text-gray-500">average</p>
          </div>
        )}
      </div>

      {results.length === 0 ? (
        <Card className="p-8 text-center border-dashed border-2">
          <p className="text-sm text-gray-500">
            No assessments yet for this student
          </p>
        </Card>
      ) : (
        <>
          {trend !== null && (
            <Card className="p-4 mb-4">
              <div className="flex items-center gap-2">
                {trend > 0 ? (
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                ) : trend < 0 ? (
                  <TrendingDown className="h-5 w-5 text-red-500" />
                ) : (
                  <Minus className="h-5 w-5 text-gray-400" />
                )}
                <span className="text-sm">
                  {trend > 0
                    ? `Up ${trend}% from last assessment`
                    : trend < 0
                      ? `Down ${Math.abs(trend)}% from last assessment`
                      : "Same as last assessment"}
                </span>
              </div>
            </Card>
          )}

          {(strengthCounts.length > 0 || weaknessCounts.length > 0) && (
            <div className="grid grid-cols-2 gap-3 mb-4">
              {strengthCounts.length > 0 && (
                <Card className="p-3">
                  <p className="text-xs font-semibold text-emerald-600 mb-2">
                    Consistent Strengths
                  </p>
                  <div className="space-y-1">
                    {strengthCounts.slice(0, 3).map(([s]) => (
                      <div key={s} className="flex items-start gap-1">
                        <CheckCircle2 className="h-3 w-3 text-emerald-500 mt-0.5 shrink-0" />
                        <span className="text-xs text-gray-700">{s}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
              {weaknessCounts.length > 0 && (
                <Card className="p-3">
                  <p className="text-xs font-semibold text-amber-600 mb-2">
                    Recurring Gaps
                  </p>
                  <div className="space-y-1">
                    {weaknessCounts.slice(0, 3).map(([w]) => (
                      <div key={w} className="flex items-start gap-1">
                        <AlertTriangle className="h-3 w-3 text-amber-500 mt-0.5 shrink-0" />
                        <span className="text-xs text-gray-700">{w}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}

          <h3 className="font-semibold text-sm mb-3">Assessment History</h3>
          <div className="space-y-2">
            {results.map((r) => (
              <Link key={r.id} href={`/mark/${r.assessmentId}`}>
                <Card className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium">{r.assessmentTitle}</p>
                    <p
                      className={`text-sm font-bold ${
                        r.percentage >= 70
                          ? "text-emerald-600"
                          : r.percentage >= 40
                            ? "text-amber-600"
                            : "text-red-600"
                      }`}
                    >
                      {r.score}/{r.totalMarks} ({r.percentage}%)
                    </p>
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(r.assessmentDate).toLocaleDateString("en-GB")}
                  </p>
                  {r.areasToImprove.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {r.areasToImprove.slice(0, 2).map((a) => (
                        <Badge
                          key={a}
                          variant="outline"
                          className="text-[10px] text-amber-600 border-amber-200"
                        >
                          {a}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function countOccurrences(arr: string[]): [string, number][] {
  const map = new Map<string, number>();
  for (const item of arr) {
    map.set(item, (map.get(item) || 0) + 1);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .filter(([, count]) => count >= 1);
}
