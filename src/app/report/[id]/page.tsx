"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { store } from "@/lib/store";
import { Assessment, StudentResult, SchoolClass } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Printer } from "lucide-react";

export default function ReportPage() {
  const params = useParams();
  const id = params.id as string;
  const [assessment, setAssessment] = useState<Assessment>();
  const [results, setResults] = useState<StudentResult[]>([]);
  const [cls, setCls] = useState<SchoolClass>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [a, r] = await Promise.all([
        store.assessments.get(id),
        store.results.list(id),
      ]);
      setAssessment(a);
      setResults(r.sort((x, y) => x.studentNameDetected.localeCompare(y.studentNameDetected)));
      if (a) {
        const c = await store.classes.get(a.classId);
        setCls(c);
      }
      setLoading(false);
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500">Loading report...</div>
    );
  }

  if (!assessment) {
    return (
      <div className="p-8 text-center text-gray-500">
        Assessment not found
      </div>
    );
  }

  const summary = assessment.classSummary;
  const dateStr = new Date(assessment.date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          .print-page-break {
            page-break-before: always;
          }
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>

      <div className="no-print sticky top-0 z-50 bg-white border-b px-4 py-3 flex items-center gap-3">
        <Link href={`/mark/${id}`}>
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <div className="flex-1">
          <p className="text-sm font-semibold text-gray-900">
            {assessment.title}
          </p>
          <p className="text-xs text-gray-500">Print Preview</p>
        </div>
        <Button
          size="sm"
          className="rounded-lg bg-emerald-600 hover:bg-emerald-700"
          onClick={() => window.print()}
        >
          <Printer className="h-4 w-4 mr-1" />
          Print / Save PDF
        </Button>
      </div>

      <div className="max-w-[210mm] mx-auto p-8 print:p-6">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            {assessment.title}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {cls?.name} · Year {assessment.yearGroup} · {assessment.subject}
          </p>
          <p className="text-sm text-gray-500">{dateStr}</p>
        </div>

        {summary && (
          <div className="mb-8 border rounded-lg p-5">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Class Overview
            </h2>
            <div className="grid grid-cols-4 gap-4 text-center mb-4">
              <div>
                <p className="text-2xl font-bold text-emerald-600">
                  {summary.averagePercentage}%
                </p>
                <p className="text-xs text-gray-500">Average</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">
                  {summary.highestScore}%
                </p>
                <p className="text-xs text-gray-500">Highest</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-600">
                  {summary.lowestScore}%
                </p>
                <p className="text-xs text-gray-500">Lowest</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-700">
                  {results.length}
                </p>
                <p className="text-xs text-gray-500">Students</p>
              </div>
            </div>

            {summary.scoreDistribution && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-700 mb-2">
                  Score Distribution
                </p>
                <div className="flex items-end gap-1 h-16">
                  {summary.scoreDistribution.map((d) => {
                    const maxCount = Math.max(
                      ...summary.scoreDistribution.map((s) => s.count),
                      1
                    );
                    return (
                      <div key={d.range} className="flex-1 flex flex-col items-center">
                        <span className="text-[9px] text-gray-500 mb-0.5">
                          {d.count}
                        </span>
                        <div
                          className="w-full bg-emerald-200 rounded-t"
                          style={{
                            height: `${(d.count / maxCount) * 48}px`,
                            minHeight: d.count > 0 ? "4px" : "0px",
                          }}
                        />
                        <span className="text-[8px] text-gray-400 mt-0.5">
                          {d.range}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="text-sm text-gray-700">{summary.overallAssessment}</p>

            {summary.topicsToReteach.length > 0 && (
              <div className="mt-3 pt-3 border-t">
                <p className="text-xs font-semibold text-amber-700 mb-1">
                  Topics to Revisit
                </p>
                <p className="text-xs text-gray-600">
                  {summary.topicsToReteach.join(", ")}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-3">
            Results Summary
          </h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-2 font-semibold text-gray-700">
                  Student
                </th>
                <th className="text-center py-2 font-semibold text-gray-700 w-20">
                  Score
                </th>
                <th className="text-center py-2 font-semibold text-gray-700 w-16">
                  %
                </th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr
                  key={r.id}
                  className={i % 2 === 0 ? "bg-gray-50" : ""}
                >
                  <td className="py-1.5 px-1">{r.studentNameDetected}</td>
                  <td className="text-center py-1.5">
                    {r.score}/{r.totalMarks}
                  </td>
                  <td
                    className={`text-center py-1.5 font-semibold ${
                      r.percentage >= 70
                        ? "text-emerald-600"
                        : r.percentage >= 50
                          ? "text-amber-600"
                          : "text-red-600"
                    }`}
                  >
                    {r.percentage}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {results.map((r, idx) => (
          <div
            key={r.id}
            className={`border rounded-lg p-5 mb-6 ${idx > 0 ? "print-page-break" : ""}`}
          >
            <div className="flex items-center justify-between mb-3 pb-3 border-b">
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {r.studentNameDetected}
                </h3>
                <p className="text-xs text-gray-500">
                  {assessment.title} · {dateStr}
                </p>
              </div>
              <div className="text-right">
                <p
                  className={`text-xl font-bold ${
                    r.percentage >= 70
                      ? "text-emerald-600"
                      : r.percentage >= 50
                        ? "text-amber-600"
                        : "text-red-600"
                  }`}
                >
                  {r.score}/{r.totalMarks}
                </p>
                <p className="text-xs text-gray-500">{r.percentage}%</p>
              </div>
            </div>

            {r.overallComment && (
              <p className="text-sm text-gray-700 italic mb-3">
                &ldquo;{r.overallComment}&rdquo;
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 mb-3">
              {r.strengths.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-emerald-700 mb-1">
                    Strengths
                  </p>
                  <ul className="text-xs text-gray-700 space-y-0.5 list-disc list-inside">
                    {r.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
              {r.areasToImprove.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-amber-700 mb-1">
                    Areas to Improve
                  </p>
                  <ul className="text-xs text-gray-700 space-y-0.5 list-disc list-inside">
                    {r.areasToImprove.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-700 mb-2">
                Question Breakdown
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {r.feedback.map((f) => (
                  <div
                    key={f.questionNumber}
                    className={`rounded px-2 py-1.5 ${
                      f.isCorrect ? "bg-emerald-50" : "bg-red-50"
                    }`}
                  >
                    <div className="flex justify-between">
                      <span className="font-medium">Q{f.questionNumber}</span>
                      <span
                        className={
                          f.isCorrect
                            ? "text-emerald-600 font-semibold"
                            : "text-red-600 font-semibold"
                        }
                      >
                        {f.marksAwarded}/{f.marksAvailable}
                      </span>
                    </div>
                    {!f.isCorrect && (
                      <p className="text-[10px] text-gray-600 mt-0.5">
                        Wrote: {f.studentAnswer} · Correct: {f.correctAnswer}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t text-center">
              <p className="text-[10px] text-gray-400">
                Generated by MarkMate · {new Date().toLocaleDateString("en-GB")}
              </p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
