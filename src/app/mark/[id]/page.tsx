"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { store } from "@/lib/store";
import { hapticLight } from "@/lib/haptics";
import { Assessment, StudentResult, SchoolClass } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { QuestionFeedback } from "@/lib/types";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Users,
  Eye,
  ChevronDown,
  ChevronUp,
  Trophy,
  Medal,
  Printer,
  FileSpreadsheet,
  Share2,
  Check,
  Zap,
  Target,
  Sparkles,
  Pencil,
} from "lucide-react";
import { exportAssessmentCSV, buildClassroomSummary } from "@/lib/export";

export default function AssessmentResultsPage() {
  const params = useParams();
  const id = params.id as string;
  const [assessment, setAssessment] = useState<Assessment | undefined>();
  const [results, setResults] = useState<StudentResult[]>([]);
  const [cls, setCls] = useState<SchoolClass | undefined>();
  const [expandedMistake, setExpandedMistake] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleResultUpdate = useCallback(
    (updated: StudentResult) => {
      setResults((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r))
      );
    },
    []
  );

  useEffect(() => {
    (async () => {
      const [a, r] = await Promise.all([
        store.assessments.get(id),
        store.results.list(id),
      ]);
      setAssessment(a);
      setResults(r);
      if (a) {
        const c = await store.classes.get(a.classId);
        setCls(c);
      }
    })();
  }, [id]);

  if (!assessment) {
    return (
      <div className="px-4 py-6 max-w-lg mx-auto">
        <p className="text-gray-500">Assessment not found</p>
      </div>
    );
  }

  const summary = assessment.classSummary;

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">
            {assessment.title}
          </h1>
          <p className="text-sm text-gray-500">
            {cls?.name} · Year {assessment.yearGroup} ·{" "}
            {new Date(assessment.date).toLocaleDateString("en-GB")}
          </p>
        </div>
      </div>

      {results.length > 0 && (
        <div className="space-y-2 mb-4">
          <Link href={`/report/${id}`}>
            <Card className="p-3 hover:shadow-md transition-shadow cursor-pointer rounded-xl border-indigo-100 bg-indigo-50/50">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-indigo-100 p-2">
                  <Printer className="h-4 w-4 text-indigo-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    Print Reports
                  </p>
                  <p className="text-[10px] text-gray-500">
                    Class summary + individual student reports
                  </p>
                </div>
              </div>
            </Card>
          </Link>

          <Card
            className="p-3 hover:shadow-md transition-shadow cursor-pointer rounded-xl border-emerald-100 bg-emerald-50/50"
            onClick={() => {
              hapticLight();
              exportAssessmentCSV(assessment, results, cls?.name || "Class");
            }}
          >
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-100 p-2">
                <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Export to Google Sheets
                </p>
                <p className="text-[10px] text-gray-500">
                  Download CSV with all marks and feedback
                </p>
              </div>
            </div>
          </Card>

          <Card
            className="p-3 hover:shadow-md transition-shadow cursor-pointer rounded-xl border-blue-100 bg-blue-50/50"
            onClick={async () => {
              hapticLight();
              const text = buildClassroomSummary(
                assessment,
                results,
                cls?.name || "Class"
              );
              await navigator.clipboard.writeText(text);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-2">
                {copied ? (
                  <Check className="h-4 w-4 text-blue-600" />
                ) : (
                  <Share2 className="h-4 w-4 text-blue-600" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {copied ? "Copied!" : "Share via Google Classroom"}
                </p>
                <p className="text-[10px] text-gray-500">
                  {copied
                    ? "Paste into a Classroom announcement"
                    : "Copy summary to clipboard for Classroom"}
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {summary && (
        <>
          <Card className="p-4 mb-4 bg-gradient-to-r from-emerald-50 to-blue-50 border-0">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Users className="h-4 w-4 text-emerald-600" />
              Class Summary
            </h3>
            <div className="grid grid-cols-3 gap-3 text-center mb-3">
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
            </div>
            <p className="text-sm text-gray-700">
              {summary.overallAssessment}
            </p>
          </Card>

          {summary.topicsToReteach.length > 0 && (
            <Card className="p-4 mb-4 border-amber-200 bg-amber-50">
              <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-amber-600" />
                Topics to Reteach
              </h3>
              <p className="text-xs text-amber-700 mb-2">
                These topics tripped up 30%+ of the class
              </p>
              <div className="flex flex-wrap gap-1.5">
                {summary.topicsToReteach.map((t) => (
                  <Badge
                    key={t}
                    variant="outline"
                    className="text-amber-700 border-amber-300 bg-amber-100"
                  >
                    {t}
                  </Badge>
                ))}
              </div>
            </Card>
          )}

          {summary.commonMistakes.length > 0 && (
            <Card className="p-4 mb-4">
              <h3 className="font-semibold text-sm mb-3">Common Mistakes</h3>
              <div className="space-y-3">
                {summary.commonMistakes.slice(0, 5).map((m, i) => {
                  const isExpanded = expandedMistake === m.topic;
                  const affectedResults = results.flatMap((r) =>
                    r.feedback
                      .filter(
                        (f) => !f.isCorrect && f.misconception === m.topic
                      )
                      .map((f) => ({
                        studentName: r.studentNameDetected,
                        questionNumber: f.questionNumber,
                        questionText: f.questionText || "",
                        studentAnswer: f.studentAnswer,
                        correctAnswer: f.correctAnswer,
                        whatWentWrong: f.whatWentWrong || "",
                      }))
                  );

                  return (
                    <div key={i}>
                      <div
                        className="flex items-center justify-between mb-1 cursor-pointer"
                        onClick={() =>
                          setExpandedMistake(isExpanded ? null : m.topic)
                        }
                      >
                        <span className="text-sm font-medium flex-1">
                          {m.topic}
                        </span>
                        <Badge
                          variant="secondary"
                          className="text-xs cursor-pointer hover:bg-gray-200 flex items-center gap-1"
                        >
                          {m.affectedStudents} student
                          {m.affectedStudents !== 1 ? "s" : ""}
                          {isExpanded ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          )}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600">{m.description}</p>
                      <p className="text-xs text-emerald-600 mt-0.5">
                        → {m.suggestion}
                      </p>

                      {isExpanded && (
                        <div className="mt-3 space-y-2">
                          {affectedResults.map((ex, j) => (
                            <div
                              key={j}
                              className="rounded-lg bg-gray-50 p-3 text-xs space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-gray-900">
                                  {ex.studentName} — Q{ex.questionNumber}
                                </span>
                              </div>
                              {ex.questionText && (
                                <p className="text-gray-500 italic">
                                  {ex.questionText}
                                </p>
                              )}
                              <div className="flex gap-3">
                                <div className="flex-1 rounded bg-red-50 p-2">
                                  <p className="text-[10px] font-semibold text-red-500 mb-0.5">
                                    STUDENT WROTE
                                  </p>
                                  <p className="text-sm font-bold text-red-700">
                                    {ex.studentAnswer}
                                  </p>
                                </div>
                                <div className="flex-1 rounded bg-emerald-50 p-2">
                                  <p className="text-[10px] font-semibold text-emerald-500 mb-0.5">
                                    CORRECT ANSWER
                                  </p>
                                  <p className="text-sm font-bold text-emerald-700">
                                    {ex.correctAnswer}
                                  </p>
                                </div>
                              </div>
                              {ex.whatWentWrong && (
                                <div className="rounded bg-amber-50 p-2">
                                  <p className="text-[10px] font-semibold text-amber-600 mb-0.5">
                                    WHAT HAPPENED
                                  </p>
                                  <p className="text-gray-700">
                                    {ex.whatWentWrong}
                                  </p>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {i < summary.commonMistakes.length - 1 && (
                        <Separator className="mt-3" />
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </>
      )}

      {results.length > 0 && (
        <Card className="p-4 mb-4">
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            Class Results
          </h3>
          <div className="space-y-1.5">
            {results
              .sort((a, b) => b.percentage - a.percentage)
              .map((r, i) => (
                <div
                  key={r.id}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${
                    i === 0
                      ? "bg-amber-50"
                      : i === 1
                        ? "bg-gray-50"
                        : i === 2
                          ? "bg-orange-50/50"
                          : ""
                  }`}
                >
                  <span className="w-5 text-center font-bold text-gray-400 text-xs">
                    {i === 0 ? (
                      <Medal className="h-4 w-4 text-amber-500 mx-auto" />
                    ) : i === 1 ? (
                      <Medal className="h-4 w-4 text-gray-400 mx-auto" />
                    ) : i === 2 ? (
                      <Medal className="h-4 w-4 text-orange-400 mx-auto" />
                    ) : (
                      <span>{i + 1}</span>
                    )}
                  </span>
                  <span className="flex-1 font-medium truncate">
                    {r.studentNameDetected}
                  </span>
                  <span
                    className={`font-bold ${
                      r.percentage >= 70
                        ? "text-emerald-600"
                        : r.percentage >= 40
                          ? "text-amber-600"
                          : "text-red-600"
                    }`}
                  >
                    {r.percentage}%
                  </span>
                  <span className="text-xs text-gray-400 w-10 text-right">
                    {r.score}/{r.totalMarks}
                  </span>
                </div>
              ))}
          </div>
        </Card>
      )}

      <h3 className="font-semibold text-sm mb-3 mt-6 flex items-center gap-2">
        <TrendingUp className="h-4 w-4" />
        Individual Results ({results.length})
      </h3>

      <div className="space-y-2">
        {results
          .sort((a, b) => b.percentage - a.percentage)
          .map((r) => (
            <Dialog key={r.id}>
              <DialogTrigger
                nativeButton={false}
                render={
                  <Card className="p-3 cursor-pointer hover:shadow-md transition-shadow" />
                }
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    {r.illegible ? (
                      <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                    ) : r.percentage >= 70 ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-medium truncate">
                          {r.studentNameDetected}
                        </p>
                        {r.challengeLevel === "too_easy" && (
                          <Zap className="h-3 w-3 text-blue-500 shrink-0" />
                        )}
                      </div>
                      {r.areasToImprove.length > 0 && (
                        <p className="text-xs text-gray-500 truncate">
                          Work on: {r.areasToImprove[0]}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-bold ${
                        r.percentage >= 70
                          ? "text-emerald-600"
                          : r.percentage >= 40
                            ? "text-amber-600"
                            : "text-red-600"
                      }`}
                    >
                      {r.score}/{r.totalMarks}
                    </p>
                    <p className="text-xs text-gray-500">{r.percentage}%</p>
                  </div>
                  <Eye className="h-4 w-4 text-gray-400 shrink-0" />
                </div>
              </DialogTrigger>
              <DialogContent className="max-w-sm max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-left">
                    {r.studentNameDetected} — {r.score}/{r.totalMarks} (
                    {r.percentage}%)
                  </DialogTitle>
                </DialogHeader>
                <StudentDetail
                  result={r}
                  onUpdate={handleResultUpdate}
                />
              </DialogContent>
            </Dialog>
          ))}
      </div>
    </div>
  );
}

function StudentDetail({
  result,
  onUpdate,
}: {
  result: StudentResult;
  onUpdate: (updated: StudentResult) => void;
}) {
  const [saving, setSaving] = useState(false);

  const toggleMark = async (questionNumber: number) => {
    hapticLight();
    setSaving(true);
    const newFeedback = result.feedback.map((f) => {
      if (f.questionNumber !== questionNumber) return f;
      const wasCorrect = f.isCorrect;
      return {
        ...f,
        isCorrect: !wasCorrect,
        marksAwarded: wasCorrect ? 0 : f.marksAvailable,
      };
    });
    const newScore = newFeedback.reduce((s, f) => s + f.marksAwarded, 0);
    const newPct =
      result.totalMarks > 0
        ? Math.round((newScore / result.totalMarks) * 100)
        : 0;

    await store.results.update(result.id, {
      score: newScore,
      percentage: newPct,
      feedback: newFeedback,
    });

    const updated = {
      ...result,
      score: newScore,
      percentage: newPct,
      feedback: newFeedback,
    };
    onUpdate(updated);
    setSaving(false);
  };

  return (
    <div className="space-y-4 pt-2">
      {result.illegible &&
        result.illegibleAreas &&
        result.illegibleAreas.length > 0 && (
          <div className="rounded-lg bg-amber-50 p-3">
            <p className="text-xs font-medium text-amber-700 mb-1">
              Handwriting Issues
            </p>
            <ul className="text-xs text-amber-600 list-disc list-inside">
              {result.illegibleAreas.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        )}

      {result.challengeLevel && result.challengeLevel !== "appropriate" && (
        <div
          className={`rounded-lg p-3 ${
            result.challengeLevel === "too_easy"
              ? "bg-blue-50 border border-blue-200"
              : "bg-red-50 border border-red-200"
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            {result.challengeLevel === "too_easy" ? (
              <Zap className="h-4 w-4 text-blue-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-red-500" />
            )}
            <p
              className={`text-xs font-semibold ${
                result.challengeLevel === "too_easy"
                  ? "text-blue-700"
                  : "text-red-700"
              }`}
            >
              {result.challengeLevel === "too_easy"
                ? "Work may be too easy"
                : "Work may be too challenging"}
            </p>
          </div>
          {result.challengeComment && (
            <p
              className={`text-xs ${
                result.challengeLevel === "too_easy"
                  ? "text-blue-600"
                  : "text-red-600"
              }`}
            >
              {result.challengeComment}
            </p>
          )}
        </div>
      )}

      {result.effortIndicators && (
        <div className="rounded-lg bg-gray-50 p-3">
          <div className="flex items-center gap-2 mb-1">
            <Pencil className="h-3.5 w-3.5 text-gray-600" />
            <p className="text-xs font-semibold text-gray-700">Effort & Presentation</p>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <Badge
              variant="secondary"
              className={`text-[10px] ${
                result.effortIndicators.presentationQuality === "neat"
                  ? "bg-emerald-50 text-emerald-700"
                  : result.effortIndicators.presentationQuality === "messy"
                    ? "bg-red-50 text-red-700"
                    : "bg-gray-100 text-gray-700"
              }`}
            >
              {result.effortIndicators.presentationQuality}
            </Badge>
            <Badge
              variant="secondary"
              className={`text-[10px] ${
                result.effortIndicators.workingOutShown
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {result.effortIndicators.workingOutShown
                ? "Working shown"
                : "No working shown"}
            </Badge>
          </div>
          <p className="text-xs text-gray-600">
            {result.effortIndicators.effortComment}
          </p>
        </div>
      )}

      <div>
        <p className="text-sm text-gray-700 italic">
          &ldquo;{result.overallComment}&rdquo;
        </p>
      </div>

      {result.strengths.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-emerald-600 mb-1">
            Strengths
          </p>
          <ul className="text-xs text-gray-700 space-y-0.5">
            {result.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-emerald-500 mt-0.5 shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.areasToImprove.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-amber-600 mb-1">
            Areas to Improve
          </p>
          <ul className="text-xs text-gray-700 space-y-0.5">
            {result.areasToImprove.map((a, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <TrendingUp className="h-3 w-3 text-amber-500 mt-0.5 shrink-0" />
                {a}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.nextSteps && result.nextSteps.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-indigo-600 mb-1 flex items-center gap-1">
            <Target className="h-3 w-3" />
            Next Steps
          </p>
          <ul className="text-xs text-gray-700 space-y-0.5">
            {result.nextSteps.map((step, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <Sparkles className="h-3 w-3 text-indigo-400 mt-0.5 shrink-0" />
                {step}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Separator />

      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-gray-900">
            Question-by-Question
          </p>
          <span className="text-[10px] text-gray-400">
            Tap mark to override
          </span>
        </div>
        <div className="space-y-2">
          {result.feedback.map((f) => (
            <div
              key={f.questionNumber}
              className={`rounded-lg p-2.5 text-xs ${
                f.isCorrect ? "bg-emerald-50" : "bg-red-50"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-medium">Q{f.questionNumber}</span>
                  {f.topic && (
                    <Badge
                      variant="secondary"
                      className="text-[9px] bg-blue-50 text-blue-600 py-0"
                    >
                      {f.topic}
                    </Badge>
                  )}
                </div>
                <button
                  onClick={() => toggleMark(f.questionNumber)}
                  disabled={saving}
                  className={`font-semibold px-2 py-0.5 rounded-md transition-colors ${
                    f.isCorrect
                      ? "text-emerald-600 hover:bg-emerald-100 active:bg-emerald-200"
                      : "text-red-600 hover:bg-red-100 active:bg-red-200"
                  }`}
                >
                  {f.marksAwarded}/{f.marksAvailable}
                </button>
              </div>
              {f.questionText && (
                <p className="text-gray-500 italic mb-1">{f.questionText}</p>
              )}
              <p className="text-gray-600">
                Answer: <strong>{f.studentAnswer}</strong>
                {!f.isCorrect && (
                  <>
                    {" "}
                    · Correct: <strong>{f.correctAnswer}</strong>
                  </>
                )}
              </p>
              {f.whatWentWrong && (
                <p className="text-red-700 mt-1">{f.whatWentWrong}</p>
              )}
              {f.misconception && (
                <Badge
                  variant="outline"
                  className="mt-1 text-[10px] border-red-300 text-red-700"
                >
                  {f.misconception}
                </Badge>
              )}
              {f.confidence !== undefined && f.confidence < 0.7 && (
                <Badge
                  variant="outline"
                  className="mt-1 ml-1 text-[10px] border-amber-300 text-amber-700"
                >
                  Low confidence — check this one
                </Badge>
              )}
            </div>
          ))}
        </div>
      </div>

      {result.photoData && result.photoData.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-900 mb-2">
            Original Photo
          </p>
          <img
            src={result.photoData}
            alt="Student work"
            className="rounded-lg w-full border"
          />
        </div>
      )}
    </div>
  );
}
