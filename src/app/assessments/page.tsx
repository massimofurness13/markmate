"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { store } from "@/lib/store";
import { SchoolClass, Assessment } from "@/lib/types";
import { Card } from "@/components/ui/card";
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
  ChevronRight,
  FileText,
} from "lucide-react";

export default function AssessmentsPage() {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [filterClassId, setFilterClassId] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    Promise.all([store.classes.list(), store.assessments.list()]).then(
      ([cls, asmt]) => {
        setClasses(cls);
        setAssessments(asmt);
      }
    );
  }, []);

  const classMap = useMemo(
    () => new Map(classes.map((c) => [c.id, c])),
    [classes]
  );

  const filtered = useMemo(() => {
    let list = assessments;
    if (filterClassId !== "all") {
      list = list.filter((a) => a.classId === filterClassId);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.subject.toLowerCase().includes(q) ||
          classMap.get(a.classId)?.name.toLowerCase().includes(q)
      );
    }
    return list.sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [assessments, filterClassId, search, classMap]);

  const grouped = useMemo(() => {
    const groups = new Map<string, Assessment[]>();
    for (const a of filtered) {
      const monthKey = new Date(a.date).toLocaleDateString("en-GB", {
        month: "long",
        year: "numeric",
      });
      const arr = groups.get(monthKey) || [];
      arr.push(a);
      groups.set(monthKey, arr);
    }
    return groups;
  }, [filtered]);

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">Assessments</h1>
          <p className="text-sm text-gray-500">
            {assessments.length} total
          </p>
        </div>
      </div>

      <div className="space-y-3 mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            className="pl-9"
            placeholder="Search assessments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          key={filterClassId}
          defaultValue={filterClassId}
          onValueChange={(v) => v && setFilterClassId(v)}
        >
          <SelectTrigger>
            <span className="flex flex-1 text-left">
              {filterClassId === "all"
                ? "All Classes"
                : (() => {
                    const c = classes.find((c) => c.id === filterClassId);
                    return c ? `${c.name} — Year ${c.yearGroup}` : "Filter by class";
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

      {filtered.length === 0 ? (
        <Card className="p-8 text-center border-dashed border-2 rounded-xl">
          <FileText className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <h3 className="font-medium text-gray-700 mb-1">
            {search || filterClassId !== "all"
              ? "No matching assessments"
              : "No assessments yet"}
          </h3>
          <p className="text-sm text-gray-500">
            {search || filterClassId !== "all"
              ? "Try adjusting your search or filter."
              : "Mark some student work to see assessments here."}
          </p>
        </Card>
      ) : (
        <div className="space-y-5">
          {Array.from(grouped.entries()).map(([month, items]) => (
            <div key={month}>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                {month}
              </p>
              <div className="space-y-2">
                {items.map((a) => {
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
                            <span
                              className={`text-lg font-bold mr-2 ${
                                pct >= 70
                                  ? "text-emerald-600"
                                  : pct >= 50
                                    ? "text-amber-600"
                                    : "text-red-500"
                              }`}
                            >
                              {pct}%
                            </span>
                          )}
                          <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-emerald-400 transition-colors" />
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
