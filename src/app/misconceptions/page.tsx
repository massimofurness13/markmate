"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { store } from "@/lib/store";
import { SchoolClass, StudentResult } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Search,
  BookOpen,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Users,
  Hash,
} from "lucide-react";

interface MisconceptionEntry {
  name: string;
  topic?: string;
  count: number;
  uniqueStudents: Set<string>;
  assessments: Set<string>;
  examples: {
    studentName: string;
    questionNumber: number;
    studentAnswer: string;
    correctAnswer: string;
    whatWentWrong: string;
    assessmentTitle: string;
  }[];
}

export default function MisconceptionsPage() {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [filterSubject, setFilterSubject] = useState("all");
  const [search, setSearch] = useState("");
  const [misconceptions, setMisconceptions] = useState<MisconceptionEntry[]>(
    []
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [cls, assessments] = await Promise.all([
        store.classes.list(),
        store.assessments.list(),
      ]);
      setClasses(cls);

      const map = new Map<string, MisconceptionEntry>();

      for (const a of assessments) {
        const results = await store.results.list(a.id);
        for (const r of results) {
          for (const f of r.feedback) {
            if (!f.isCorrect && f.misconception) {
              const key = f.misconception;
              const existing = map.get(key);
              if (existing) {
                existing.count++;
                if (r.studentId) existing.uniqueStudents.add(r.studentId);
                existing.assessments.add(a.title);
                if (existing.examples.length < 5) {
                  existing.examples.push({
                    studentName: r.studentNameDetected,
                    questionNumber: f.questionNumber,
                    studentAnswer: f.studentAnswer,
                    correctAnswer: f.correctAnswer,
                    whatWentWrong: f.whatWentWrong || "",
                    assessmentTitle: a.title,
                  });
                }
                if (f.topic && !existing.topic) existing.topic = f.topic;
              } else {
                const students = new Set<string>();
                if (r.studentId) students.add(r.studentId);
                map.set(key, {
                  name: key,
                  topic: f.topic,
                  count: 1,
                  uniqueStudents: students,
                  assessments: new Set([a.title]),
                  examples: [
                    {
                      studentName: r.studentNameDetected,
                      questionNumber: f.questionNumber,
                      studentAnswer: f.studentAnswer,
                      correctAnswer: f.correctAnswer,
                      whatWentWrong: f.whatWentWrong || "",
                      assessmentTitle: a.title,
                    },
                  ],
                });
              }
            }
          }
        }
      }

      const sorted = Array.from(map.values()).sort(
        (a, b) => b.count - a.count
      );
      setMisconceptions(sorted);
      setLoading(false);
    })();
  }, []);

  const subjects = useMemo(() => {
    const s = new Set<string>();
    for (const m of misconceptions) {
      if (m.topic) s.add(m.topic);
    }
    return Array.from(s).sort();
  }, [misconceptions]);

  const filtered = useMemo(() => {
    let list = misconceptions;
    if (filterSubject !== "all") {
      list = list.filter((m) => m.topic === filterSubject);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.topic?.toLowerCase().includes(q) ||
          m.examples.some((e) => e.whatWentWrong.toLowerCase().includes(q))
      );
    }
    return list;
  }, [misconceptions, filterSubject, search]);

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">
            Misconception Library
          </h1>
          <p className="text-sm text-gray-500">
            {misconceptions.length} misconceptions identified
          </p>
        </div>
      </div>

      <div className="space-y-3 mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            className="pl-9"
            placeholder="Search misconceptions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {subjects.length > 0 && (
          <Select
            key={filterSubject}
            defaultValue={filterSubject}
            onValueChange={(v) => v && setFilterSubject(v)}
          >
            <SelectTrigger>
              <span className="flex flex-1 text-left">
                {filterSubject === "all" ? "All Topics" : filterSubject}
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Topics</SelectItem>
              {subjects.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {loading ? (
        <Card className="p-8 text-center rounded-xl">
          <p className="text-sm text-gray-500">
            Scanning assessment data...
          </p>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center border-dashed border-2 rounded-xl">
          <BookOpen className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <h3 className="font-medium text-gray-700 mb-1">
            {search || filterSubject !== "all"
              ? "No matching misconceptions"
              : "No misconceptions yet"}
          </h3>
          <p className="text-sm text-gray-500">
            {search || filterSubject !== "all"
              ? "Try adjusting your search or filter."
              : "Mark some assessments — misconceptions are identified during AI marking."}
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => {
            const isExpanded = expandedId === m.name;
            return (
              <Card key={m.name} className="rounded-xl overflow-hidden">
                <div
                  className="p-4 cursor-pointer"
                  onClick={() =>
                    setExpandedId(isExpanded ? null : m.name)
                  }
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                        <h3 className="text-sm font-semibold text-gray-900">
                          {m.name}
                        </h3>
                      </div>
                      {m.topic && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] bg-blue-50 text-blue-600 ml-6"
                        >
                          {m.topic}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-gray-400" />
                      )}
                    </div>
                  </div>

                  <div className="ml-6 flex items-center gap-3 text-[10px] text-gray-500">
                    <span className="flex items-center gap-1">
                      <Hash className="h-3 w-3" />
                      {m.count} occurrence{m.count !== 1 ? "s" : ""}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {m.uniqueStudents.size} student
                      {m.uniqueStudents.size !== 1 ? "s" : ""}
                    </span>
                    <span>
                      {m.assessments.size} assessment
                      {m.assessments.size !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-100 bg-gray-50/50 p-4 space-y-3">
                    <p className="text-xs font-semibold text-gray-700">
                      Examples:
                    </p>
                    {m.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-white p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-900">
                            {ex.studentName}
                          </span>
                          <span className="text-gray-400">
                            Q{ex.questionNumber}
                          </span>
                        </div>
                        <p className="text-gray-500 italic text-[10px]">
                          {ex.assessmentTitle}
                        </p>
                        <div className="flex gap-2">
                          <div className="flex-1 rounded bg-red-50 px-2 py-1">
                            <span className="text-[10px] text-red-500 font-medium">
                              Wrote:{" "}
                            </span>
                            <span className="text-red-700 font-semibold">
                              {ex.studentAnswer}
                            </span>
                          </div>
                          <div className="flex-1 rounded bg-emerald-50 px-2 py-1">
                            <span className="text-[10px] text-emerald-500 font-medium">
                              Correct:{" "}
                            </span>
                            <span className="text-emerald-700 font-semibold">
                              {ex.correctAnswer}
                            </span>
                          </div>
                        </div>
                        {ex.whatWentWrong && (
                          <p className="text-gray-600 mt-1">
                            {ex.whatWentWrong}
                          </p>
                        )}
                      </div>
                    ))}

                    <div className="rounded-lg bg-emerald-50 p-3">
                      <p className="text-xs font-semibold text-emerald-700 mb-1">
                        Teaching suggestion
                      </p>
                      <p className="text-xs text-emerald-800">
                        Review {m.name} using concrete materials and worked
                        examples. Consider pre-teaching this concept before the
                        next related assessment.
                      </p>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
