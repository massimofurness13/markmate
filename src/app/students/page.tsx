"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { store } from "@/lib/store";
import { SchoolClass, Student, StudentResult } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Search,
  ChevronRight,
  GraduationCap,
} from "lucide-react";

export default function StudentsPage() {
  const [allStudents, setAllStudents] = useState<
    (Student & { className: string })[]
  >([]);
  const [resultsByStudent, setResultsByStudent] = useState<
    Map<string, StudentResult[]>
  >(new Map());
  const [search, setSearch] = useState("");

  useEffect(() => {
    (async () => {
      const [classes, students, allResults] = await Promise.all([
        store.classes.list(),
        store.students.list(),
        store.results.list(),
      ]);
      const classMap = new Map(classes.map((c) => [c.id, c]));
      const enriched = students.map((s) => ({
        ...s,
        className: classMap.get(s.classId)?.name || "",
      }));
      setAllStudents(enriched);

      const rMap = new Map<string, StudentResult[]>();
      for (const r of allResults) {
        if (r.studentId) {
          const arr = rMap.get(r.studentId) || [];
          arr.push(r);
          rMap.set(r.studentId, arr);
        }
      }
      setResultsByStudent(rMap);
    })();
  }, []);

  const filtered = search
    ? allStudents.filter(
        (s) =>
          s.name.toLowerCase().includes(search.toLowerCase()) ||
          s.className.toLowerCase().includes(search.toLowerCase())
      )
    : allStudents;

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">Student Progress</h1>
          <p className="text-sm text-gray-500">
            Track individual performance over time
          </p>
        </div>
      </div>

      {allStudents.length > 0 && (
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            className="pl-9"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {allStudents.length === 0 ? (
        <Card className="p-8 text-center border-dashed border-2">
          <GraduationCap className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <h3 className="font-medium text-gray-700 mb-1">No students yet</h3>
          <p className="text-sm text-gray-500">
            Add students to a class to start tracking progress
          </p>
        </Card>
      ) : (
        <div className="space-y-1">
          {filtered
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((s) => {
              const results = resultsByStudent.get(s.id) || [];
              const avgPct =
                results.length > 0
                  ? Math.round(
                      results.reduce((sum, r) => sum + r.percentage, 0) /
                        results.length
                    )
                  : null;
              return (
                <Link key={s.id} href={`/students/${s.id}`}>
                  <Card className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                        <span className="text-xs font-bold text-emerald-700">
                          {s.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {s.name}
                        </p>
                        <p className="text-xs text-gray-500">{s.className}</p>
                      </div>
                      {avgPct !== null && (
                        <span
                          className={`text-sm font-semibold ${
                            avgPct >= 70
                              ? "text-emerald-600"
                              : avgPct >= 40
                                ? "text-amber-600"
                                : "text-red-600"
                          }`}
                        >
                          {avgPct}% avg
                        </span>
                      )}
                      {results.length > 0 && (
                        <span className="text-xs text-gray-400">
                          {results.length} test
                          {results.length !== 1 ? "s" : ""}
                        </span>
                      )}
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </Card>
                </Link>
              );
            })}
          {filtered.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">
              No students matching &ldquo;{search}&rdquo;
            </p>
          )}
        </div>
      )}
    </div>
  );
}
