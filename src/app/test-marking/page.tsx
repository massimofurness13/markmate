"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AIMarkingResponse } from "@/lib/types";
import {
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FlaskConical,
} from "lucide-react";

interface TestStudent {
  id: string;
  name: string;
  expectedScore: string;
  description: string;
}

const TEST_STUDENTS: TestStudent[] = [
  {
    id: "1",
    name: "Olivia Parker",
    expectedScore: "8/10",
    description: "Good student - carrying & subtraction errors",
  },
  {
    id: "2",
    name: "Jack Smith",
    expectedScore: "6/10",
    description: "Average student - more frequent mistakes",
  },
  {
    id: "3",
    name: "Amara Johnson",
    expectedScore: "10/10",
    description: 'Perfect score, no working - should trigger "too easy"',
  },
];

type MarkingState = "idle" | "marking" | "done";

interface StudentMarkResult {
  studentId: string;
  result?: AIMarkingResponse;
  error?: string;
  status: "pending" | "marking" | "done" | "error";
}

export default function TestMarkingPage() {
  const [state, setState] = useState<MarkingState>("idle");
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<StudentMarkResult[]>([]);

  const markAllPapers = async () => {
    setState("marking");
    setProgress(0);

    const newResults: StudentMarkResult[] = TEST_STUDENTS.map((s) => ({
      studentId: s.id,
      status: "pending" as const,
    }));
    setResults([...newResults]);

    for (let i = 0; i < TEST_STUDENTS.length; i++) {
      const student = TEST_STUDENTS[i];
      newResults[i] = { ...newResults[i], status: "marking" };
      setResults([...newResults]);
      setProgress(Math.round((i / TEST_STUDENTS.length) * 100));

      try {
        // Fetch the test image
        const imgRes = await fetch(`/api/test-images?student=${student.id}`);
        if (!imgRes.ok) {
          throw new Error(`Failed to fetch test image: ${imgRes.status}`);
        }

        const blob = await imgRes.blob();
        const base64 = await blobToBase64(blob);

        // Send to the marking API
        const markRes = await fetch("/api/mark", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            photo: base64,
            subject: "Maths",
            yearGroup: 3,
            studentNames: [],
          }),
        });

        if (!markRes.ok) {
          const err = await markRes.json();
          throw new Error(err.error || `Marking API error: ${markRes.status}`);
        }

        const data: AIMarkingResponse = await markRes.json();
        newResults[i] = { ...newResults[i], result: data, status: "done" };
      } catch (err) {
        newResults[i] = {
          ...newResults[i],
          error: err instanceof Error ? err.message : "Unknown error",
          status: "error",
        };
      }

      setResults([...newResults]);
    }

    setProgress(100);
    setState("done");
  };

  const reset = () => {
    setState("idle");
    setProgress(0);
    setResults([]);
  };

  return (
    <div className="px-4 py-8 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <FlaskConical className="h-6 w-6 text-purple-600" />
        <h1 className="text-2xl font-bold text-gray-900">
          Test Marking Pipeline
        </h1>
      </div>
      <p className="text-sm text-gray-500 mb-8">
        End-to-end test: generates synthetic worksheet images, sends them to
        /api/mark, and displays results.
      </p>

      {/* Test worksheet previews */}
      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        {TEST_STUDENTS.map((s) => (
          <Card key={s.id} className="overflow-hidden">
            <div className="bg-gray-50 border-b p-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/test-images?student=${s.id}`}
                alt={`Test worksheet for ${s.name}`}
                className="w-full h-auto"
              />
            </div>
            <CardContent className="pt-3 pb-2">
              <p className="font-semibold text-sm text-gray-900">{s.name}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.description}</p>
              <Badge variant="outline" className="mt-2 text-[10px]">
                Expected: {s.expectedScore}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Action button */}
      {state === "idle" && (
        <Button
          className="w-full bg-purple-600 hover:bg-purple-700 text-white h-11 text-base"
          onClick={markAllPapers}
        >
          Mark All Test Papers
        </Button>
      )}

      {/* Progress */}
      {state === "marking" && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Loader2 className="h-4 w-4 text-purple-600 animate-spin" />
            <span className="text-sm font-medium text-gray-700">
              Marking in progress...
            </span>
          </div>
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-gray-400 mt-1">{progress}% complete</p>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-4 mt-6">
          <h2 className="text-lg font-semibold text-gray-900">Results</h2>

          {results.map((r, idx) => {
            const student = TEST_STUDENTS[idx];
            return (
              <Card key={r.studentId}>
                <CardHeader className="pb-0">
                  <CardTitle className="flex items-center gap-2">
                    {r.status === "marking" && (
                      <Loader2 className="h-4 w-4 text-purple-500 animate-spin" />
                    )}
                    {r.status === "done" && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    )}
                    {r.status === "error" && (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    {r.status === "pending" && (
                      <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                    )}
                    <span className="flex-1">{student.name}</span>
                    {r.result && (
                      <span className="text-sm font-semibold text-emerald-600">
                        {r.result.score}/{r.result.totalMarks}
                      </span>
                    )}
                  </CardTitle>
                </CardHeader>

                {r.error && (
                  <CardContent>
                    <p className="text-sm text-red-600">{r.error}</p>
                  </CardContent>
                )}

                {r.result && (
                  <CardContent className="space-y-4">
                    {/* Score comparison */}
                    <div className="flex items-center gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Expected:</span>{" "}
                        <span className="font-medium">
                          {student.expectedScore}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">AI marked:</span>{" "}
                        <span className="font-semibold">
                          {r.result.score}/{r.result.totalMarks}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Name detected:</span>{" "}
                        <span className="font-medium">
                          {r.result.studentNameDetected}
                        </span>
                      </div>
                    </div>

                    {/* Challenge level */}
                    {r.result.challengeLevel && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">
                          Challenge:
                        </span>
                        <Badge
                          variant={
                            r.result.challengeLevel === "too_easy"
                              ? "destructive"
                              : r.result.challengeLevel === "too_hard"
                                ? "destructive"
                                : "secondary"
                          }
                          className="text-[10px]"
                        >
                          {r.result.challengeLevel === "too_easy" && (
                            <AlertTriangle className="h-3 w-3 mr-1" />
                          )}
                          {r.result.challengeLevel}
                        </Badge>
                        {r.result.challengeComment && (
                          <span className="text-xs text-gray-500 ml-1">
                            {r.result.challengeComment}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Question-level feedback */}
                    <div className="border rounded-lg overflow-hidden">
                      <table className="w-full text-xs">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="text-left px-3 py-2 font-medium text-gray-600">
                              Q
                            </th>
                            <th className="text-left px-3 py-2 font-medium text-gray-600">
                              Student Answer
                            </th>
                            <th className="text-left px-3 py-2 font-medium text-gray-600">
                              Correct
                            </th>
                            <th className="text-center px-3 py-2 font-medium text-gray-600">
                              Result
                            </th>
                            <th className="text-left px-3 py-2 font-medium text-gray-600">
                              Misconception
                            </th>
                            <th className="text-center px-3 py-2 font-medium text-gray-600">
                              Conf.
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {r.result.feedback.map((f) => (
                            <tr
                              key={f.questionNumber}
                              className={
                                f.isCorrect ? "" : "bg-red-50/50"
                              }
                            >
                              <td className="px-3 py-1.5 font-medium">
                                {f.questionNumber}
                              </td>
                              <td className="px-3 py-1.5">
                                {f.studentAnswer}
                              </td>
                              <td className="px-3 py-1.5">
                                {f.correctAnswer}
                              </td>
                              <td className="px-3 py-1.5 text-center">
                                {f.isCorrect ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 inline" />
                                ) : (
                                  <XCircle className="h-3.5 w-3.5 text-red-500 inline" />
                                )}
                              </td>
                              <td className="px-3 py-1.5 text-gray-600">
                                {f.misconception || "-"}
                              </td>
                              <td className="px-3 py-1.5 text-center text-gray-400">
                                {f.confidence != null
                                  ? `${Math.round(f.confidence * 100)}%`
                                  : "-"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Overall comment */}
                    <div className="rounded-lg bg-emerald-50 p-3">
                      <p className="text-xs text-emerald-800">
                        {r.result.overallComment}
                      </p>
                    </div>

                    {/* Next steps */}
                    {r.result.nextSteps && r.result.nextSteps.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-gray-600 mb-1">
                          Next Steps:
                        </p>
                        <ul className="text-xs text-gray-600 space-y-0.5 list-disc list-inside">
                          {r.result.nextSteps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Done actions */}
      {state === "done" && (
        <div className="mt-6">
          <Button variant="outline" className="w-full" onClick={reset}>
            Reset &amp; Run Again
          </Button>
        </div>
      )}
    </div>
  );
}

// ---------- helpers ----------

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
