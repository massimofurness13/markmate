"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { store } from "@/lib/store";
import { SchoolClass, Student } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  UserPlus,
  Trash2,
  GraduationCap,
  Sparkles,
  X,
  Loader2,
  Check,
} from "lucide-react";

export default function ClassDetailPage() {
  const params = useParams();
  const classId = params.id as string;
  const [cls, setCls] = useState<SchoolClass | undefined>();
  const [students, setStudents] = useState<Student[]>([]);
  const [newName, setNewName] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [extractedNames, setExtractedNames] = useState<string[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [bulkStep, setBulkStep] = useState<"paste" | "review">("paste");

  const loadData = async () => {
    const [c, s] = await Promise.all([
      store.classes.get(classId),
      store.students.list(classId),
    ]);
    setCls(c);
    setStudents(s);
  };

  useEffect(() => {
    loadData();
  }, [classId]);

  const addStudent = async () => {
    if (!newName.trim()) return;
    await store.students.create({ classId, name: newName.trim() });
    await loadData();
    setNewName("");
  };

  const extractNames = async () => {
    if (!bulkText.trim()) return;
    setExtracting(true);
    try {
      const res = await fetch("/api/extract-names", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: bulkText }),
      });
      const data = await res.json();
      if (data.names?.length > 0) {
        setExtractedNames(data.names);
        setBulkStep("review");
      }
    } catch {
      // fall back to simple line split
      const fallback = bulkText
        .split(/[\n,]+/)
        .map((n) => n.trim())
        .filter(Boolean);
      if (fallback.length > 0) {
        setExtractedNames(fallback);
        setBulkStep("review");
      }
    } finally {
      setExtracting(false);
    }
  };

  const removeExtractedName = (index: number) => {
    setExtractedNames((prev) => prev.filter((_, i) => i !== index));
  };

  const updateExtractedName = (index: number, value: string) => {
    setExtractedNames((prev) =>
      prev.map((n, i) => (i === index ? value : n))
    );
  };

  const saveBulkStudents = async () => {
    const names = extractedNames.map((n) => n.trim()).filter(Boolean);
    if (names.length === 0) return;
    await store.students.bulkCreate(
      names.map((name) => ({ classId, name }))
    );
    await loadData();
    setBulkText("");
    setExtractedNames([]);
    setBulkStep("paste");
    setMode("single");
  };

  const removeStudent = async (id: string) => {
    await store.students.delete(id);
    await loadData();
  };

  if (!cls) {
    return (
      <div className="px-4 py-6 max-w-lg mx-auto">
        <p className="text-gray-500">Class not found</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/classes">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">{cls.name}</h1>
          <p className="text-sm text-gray-500">
            Year {cls.yearGroup} · {cls.subject} · {students.length} students
          </p>
        </div>
      </div>

      <Card className="p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-sm">Add Students</h3>
          <button
            className="text-xs text-emerald-600 font-medium"
            onClick={() => setMode(mode === "single" ? "bulk" : "single")}
          >
            {mode === "single" ? "Paste list" : "Add one"}
          </button>
        </div>

        {mode === "single" ? (
          <div className="flex gap-2">
            <Input
              placeholder="Student name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addStudent()}
            />
            <Button
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={addStudent}
              disabled={!newName.trim()}
            >
              <UserPlus className="h-4 w-4" />
            </Button>
          </div>
        ) : bulkStep === "paste" ? (
          <div className="space-y-2">
            <Label className="text-xs text-gray-500">
              Paste names in any format — AI will sort them out
            </Label>
            <Textarea
              rows={6}
              placeholder={
                "Olivia Parker, Jack Smith, Amara Johnson\n\nor\n\n1. Olivia Parker\n2. Jack Smith\n3. Amara Johnson"
              }
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
            />
            <Button
              size="sm"
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              onClick={extractNames}
              disabled={!bulkText.trim() || extracting}
            >
              {extracting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  Extracting names...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-1" />
                  Extract Names
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-gray-500">
                {extractedNames.length} names found — edit or remove any
              </Label>
              <button
                className="text-xs text-gray-400 hover:text-gray-600"
                onClick={() => {
                  setBulkStep("paste");
                  setExtractedNames([]);
                }}
              >
                Back
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto space-y-1 rounded-lg border border-gray-200 p-2">
              {extractedNames.map((name, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span className="w-5 text-[10px] text-gray-400 text-right shrink-0">
                    {i + 1}
                  </span>
                  <Input
                    className="h-7 text-sm flex-1"
                    value={name}
                    onChange={(e) => updateExtractedName(i, e.target.value)}
                  />
                  <button
                    onClick={() => removeExtractedName(i)}
                    className="p-1 rounded text-gray-400 hover:text-red-500 shrink-0"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <Button
              size="sm"
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              onClick={saveBulkStudents}
              disabled={extractedNames.filter((n) => n.trim()).length === 0}
            >
              <Check className="h-4 w-4 mr-1" />
              Add {extractedNames.filter((n) => n.trim()).length} Students
            </Button>
          </div>
        )}
      </Card>

      {students.length === 0 ? (
        <Card className="p-6 text-center border-dashed border-2">
          <GraduationCap className="h-10 w-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-500">
            No students yet — add your class roster above
          </p>
        </Card>
      ) : (
        <div className="space-y-1">
          {students
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((s, i) => (
              <div
                key={s.id}
                className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-white transition-colors"
              >
                <span className="w-6 text-xs text-gray-400 text-right">
                  {i + 1}
                </span>
                <Link
                  href={`/students/${s.id}`}
                  className="flex-1 text-sm font-medium text-gray-800 hover:text-emerald-600"
                >
                  {s.name}
                </Link>
                <button
                  onClick={() => removeStudent(s.id)}
                  className="p-1 rounded text-gray-400 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
