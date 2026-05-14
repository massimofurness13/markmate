"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { store } from "@/lib/store";
import {
  SchoolClass,
  Assessment,
  StudentResult,
  Student,
} from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Users,
  AlertTriangle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Printer,
  BookOpen,
} from "lucide-react";

interface InterventionGroup {
  misconception: string;
  description: string;
  students: {
    name: string;
    studentId?: string;
    assessmentTitle: string;
    questionNumber: number;
    studentAnswer: string;
    correctAnswer: string;
    whatWentWrong: string;
    photoData?: string;
  }[];
  frequency: number;
  assessments: string[];
}

export default function InterventionsPage() {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [groups, setGroups] = useState<InterventionGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const [copiedGroup, setCopiedGroup] = useState<string | null>(null);

  useEffect(() => {
    store.classes.list().then((cls) => {
      setClasses(cls);
      if (cls.length > 0) setSelectedClassId(cls[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selectedClassId) return;
    setLoading(true);

    (async () => {
      const assessments = await store.assessments.list(selectedClassId);
      const allResults: (StudentResult & { assessmentTitle: string })[] = [];

      for (const a of assessments) {
        const results = await store.results.list(a.id);
        for (const r of results) {
          allResults.push({ ...r, assessmentTitle: a.title });
        }
      }

      const misconceptionMap = new Map<string, InterventionGroup>();

      for (const r of allResults) {
        for (const f of r.feedback) {
          if (!f.isCorrect && f.misconception) {
            const key = f.misconception;
            const existing = misconceptionMap.get(key);
            if (existing) {
              const alreadyHasStudent = existing.students.some(
                (s) =>
                  s.name === r.studentNameDetected &&
                  s.assessmentTitle === r.assessmentTitle
              );
              if (!alreadyHasStudent) {
                existing.students.push({
                  name: r.studentNameDetected,
                  studentId: r.studentId,
                  assessmentTitle: r.assessmentTitle,
                  questionNumber: f.questionNumber,
                  studentAnswer: f.studentAnswer,
                  correctAnswer: f.correctAnswer,
                  whatWentWrong: f.whatWentWrong || "",
                  photoData: r.photoData || undefined,
                });
                existing.frequency++;
              }
              if (!existing.assessments.includes(r.assessmentTitle)) {
                existing.assessments.push(r.assessmentTitle);
              }
            } else {
              misconceptionMap.set(key, {
                misconception: key,
                description: f.whatWentWrong || key,
                students: [
                  {
                    name: r.studentNameDetected,
                    studentId: r.studentId,
                    assessmentTitle: r.assessmentTitle,
                    questionNumber: f.questionNumber,
                    studentAnswer: f.studentAnswer,
                    correctAnswer: f.correctAnswer,
                    whatWentWrong: f.whatWentWrong || "",
                    photoData: r.photoData || undefined,
                  },
                ],
                frequency: 1,
                assessments: [r.assessmentTitle],
              });
            }
          }
        }
      }

      const sorted = Array.from(misconceptionMap.values()).sort(
        (a, b) => b.frequency - a.frequency
      );

      setGroups(sorted);
      setLoading(false);
    })();
  }, [selectedClassId]);

  const selectedClass = classes.find((c) => c.id === selectedClassId);

  const copyGroupToClipboard = (group: InterventionGroup) => {
    const uniqueNames = [...new Set(group.students.map((s) => s.name))];
    const text = `Intervention Group: ${group.misconception}
Class: ${selectedClass?.name || ""}

Students (${uniqueNames.length}):
${uniqueNames.map((n, i) => `${i + 1}. ${n}`).join("\n")}

What to work on:
${group.description}

Suggested activity: Review ${group.misconception} using concrete materials and worked examples.`;

    navigator.clipboard.writeText(text);
    setCopiedGroup(group.misconception);
    setTimeout(() => setCopiedGroup(null), 2000);
  };

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">
            Intervention Groups
          </h1>
          <p className="text-sm text-gray-500">
            Students grouped by shared misconceptions
          </p>
        </div>
      </div>

      <Link href="/misconceptions">
        <Card className="p-3 mb-4 hover:shadow-md transition-shadow cursor-pointer rounded-xl border-violet-100 bg-violet-50/50">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-violet-100 p-2">
              <BookOpen className="h-4 w-4 text-violet-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">
                Misconception Library
              </p>
              <p className="text-[10px] text-gray-500">
                Browse all identified misconceptions across assessments
              </p>
            </div>
          </div>
        </Card>
      </Link>

      {classes.length > 0 && selectedClassId && (
        <div className="mb-4">
          <Select
            key={selectedClassId}
            defaultValue={selectedClassId}
            onValueChange={(v) => v && setSelectedClassId(v)}
          >
            <SelectTrigger>
              <span className="flex flex-1 text-left">
                {(() => {
                  const c = classes.find((c) => c.id === selectedClassId);
                  return c ? `${c.name} — Year ${c.yearGroup}` : "Select a class";
                })()}
              </span>
            </SelectTrigger>
            <SelectContent>
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name} — Year {c.yearGroup}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {loading ? (
        <Card className="p-8 text-center rounded-xl">
          <p className="text-sm text-gray-500">Analysing misconceptions...</p>
        </Card>
      ) : groups.length === 0 ? (
        <Card className="p-8 text-center border-dashed border-2 rounded-xl">
          <AlertTriangle className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <h3 className="font-medium text-gray-700 mb-1">
            No misconceptions found
          </h3>
          <p className="text-sm text-gray-500">
            Mark some assessments first — intervention groups are built from
            misconceptions identified during AI marking.
          </p>
        </Card>
      ) : (
        <>
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 mb-4">
            <p className="text-xs text-amber-800">
              <strong>{groups.length} misconception groups</strong> found across{" "}
              {selectedClass?.name}. Copy any group to share with your TA for
              targeted support.
            </p>
          </div>

          <div className="space-y-3">
            {groups.map((g) => {
              const isExpanded = expandedGroup === g.misconception;
              const uniqueNames = [...new Set(g.students.map((s) => s.name))];
              const isCopied = copiedGroup === g.misconception;

              return (
                <Card key={g.misconception} className="rounded-xl overflow-hidden">
                  <div
                    className="p-4 cursor-pointer"
                    onClick={() =>
                      setExpandedGroup(isExpanded ? null : g.misconception)
                    }
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                          <h3 className="text-sm font-semibold text-gray-900">
                            {g.misconception}
                          </h3>
                        </div>
                        <p className="text-xs text-gray-500 ml-6">
                          {g.assessments.length} assessment
                          {g.assessments.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="secondary"
                          className="text-xs bg-amber-100 text-amber-700"
                        >
                          <Users className="h-3 w-3 mr-1" />
                          {uniqueNames.length}
                        </Badge>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                    </div>

                    <div className="ml-6 flex flex-wrap gap-1">
                      {uniqueNames.slice(0, 4).map((name) => (
                        <span
                          key={name}
                          className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-700"
                        >
                          {name.split(" ")[0]}
                        </span>
                      ))}
                      {uniqueNames.length > 4 && (
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-500">
                          +{uniqueNames.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-gray-100 bg-gray-50/50 p-4 space-y-3">
                      <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                        <p className="text-xs text-amber-800 font-medium">
                          {uniqueNames.length === 1
                            ? `${uniqueNames[0]} needs help with ${g.misconception}.`
                            : `${uniqueNames.slice(0, -1).join(", ")} and ${uniqueNames[uniqueNames.length - 1]} all made the same mistake: ${g.misconception}.`}
                        </p>
                        <p className="text-[10px] text-amber-700 mt-1">
                          Pull this group together for targeted support.
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs rounded-lg"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyGroupToClipboard(g);
                          }}
                        >
                          {isCopied ? (
                            <Check className="h-3 w-3 mr-1 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3 mr-1" />
                          )}
                          {isCopied ? "Copied!" : "Copy for TA"}
                        </Button>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-gray-700 mb-2">
                          Evidence from their work:
                        </p>
                        <div className="space-y-2">
                          {g.students.map((s, i) => (
                            <div
                              key={`${s.name}-${s.assessmentTitle}-${i}`}
                              className="rounded-lg bg-white p-3 text-xs space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-gray-900">
                                  {s.name}
                                </span>
                                <span className="text-gray-400">
                                  Q{s.questionNumber} · {s.assessmentTitle}
                                </span>
                              </div>
                              <div className="flex gap-2">
                                <div className="flex-1 rounded bg-red-50 px-2 py-1">
                                  <span className="text-[10px] text-red-500 font-medium">
                                    Wrote:{" "}
                                  </span>
                                  <span className="text-red-700 font-semibold">
                                    {s.studentAnswer}
                                  </span>
                                </div>
                                <div className="flex-1 rounded bg-emerald-50 px-2 py-1">
                                  <span className="text-[10px] text-emerald-500 font-medium">
                                    Correct:{" "}
                                  </span>
                                  <span className="text-emerald-700 font-semibold">
                                    {s.correctAnswer}
                                  </span>
                                </div>
                              </div>
                              {s.whatWentWrong && (
                                <p className="text-gray-600">
                                  {s.whatWentWrong}
                                </p>
                              )}
                              {s.photoData && (
                                <details className="mt-1">
                                  <summary className="text-[10px] text-indigo-600 font-medium cursor-pointer hover:text-indigo-700">
                                    View their work
                                  </summary>
                                  <img
                                    src={s.photoData}
                                    alt={`${s.name}'s work`}
                                    className="mt-2 rounded-lg border border-gray-200 w-full"
                                  />
                                </details>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
