"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { store } from "@/lib/store";
import { hapticSuccess } from "@/lib/haptics";
import {
  SchoolClass,
  Student,
  Assessment,
  StudentResult,
  AIMarkingResponse,
} from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PhotoUpload } from "@/components/photo-upload";
import {
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileText,
} from "lucide-react";

type Step = "setup" | "answer-key" | "upload" | "marking" | "done";

export default function MarkPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("setup");
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  const [classId, setClassId] = useState("");
  const [title, setTitle] = useState("");
  const [pagesPerStudent, setPagesPerStudent] = useState(1);
  const [photos, setPhotos] = useState<string[]>([]);
  const [answerKeyPhoto, setAnswerKeyPhoto] = useState<string[]>([]);

  const [progress, setProgress] = useState(0);
  const [currentPaper, setCurrentPaper] = useState(0);
  const [results, setResults] = useState<
    (AIMarkingResponse & { photoIndex: number })[]
  >([]);
  const [errors, setErrors] = useState<{ index: number; error: string }[]>([]);
  const [assessmentId, setAssessmentId] = useState("");

  useEffect(() => {
    store.classes.list().then(setClasses);
  }, []);

  useEffect(() => {
    if (classId) {
      store.students.list(classId).then(setStudents);
    } else {
      setStudents([]);
    }
  }, [classId]);

  const selectedClass = classes.find((c) => c.id === classId);

  const canProceedToUpload = classId && title.trim();
  const canStartMarking = photos.length > 0;

  const startMarking = async () => {
    setStep("marking");
    setProgress(0);
    setCurrentPaper(0);
    setResults([]);
    setErrors([]);

    const markingResults: (AIMarkingResponse & { photoIndex: number })[] = [];
    const markingErrors: { index: number; error: string }[] = [];

    const studentGroups: string[][] = [];
    for (let i = 0; i < photos.length; i += pagesPerStudent) {
      studentGroups.push(photos.slice(i, i + pagesPerStudent));
    }

    for (let i = 0; i < studentGroups.length; i++) {
      setCurrentPaper(i + 1);
      setProgress(Math.round((i / studentGroups.length) * 100));

      try {
        const res = await fetch("/api/mark", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            photos: studentGroups[i],
            answerKeyPhoto: answerKeyPhoto[0] || undefined,
            subject: selectedClass?.subject || "Maths",
            yearGroup: selectedClass?.yearGroup || 3,
            studentNames: students.map((s) => s.name),
          }),
        });

        if (!res.ok) {
          const err = await res.json();
          markingErrors.push({ index: i, error: err.error || "API error" });
          setErrors([...markingErrors]);
          continue;
        }

        const data: AIMarkingResponse = await res.json();
        markingResults.push({ ...data, photoIndex: i });
        setResults([...markingResults]);
      } catch (err) {
        markingErrors.push({
          index: i,
          error: err instanceof Error ? err.message : "Network error",
        });
        setErrors([...markingErrors]);
      }
    }

    setProgress(100);

    const created = await store.assessments.create({
      classId,
      title: title.trim(),
      subject: selectedClass?.subject || "Maths",
      yearGroup: selectedClass?.yearGroup || 3,
      totalMarks: markingResults[0]?.totalMarks || 0,
    });

    setAssessmentId(created.id);

    const studentResults = await Promise.all(
      markingResults.map(async (r) => {
        const matchedStudent = await store.students.findByName(
          classId,
          r.studentNameDetected
        );
        const groupPhotos = studentGroups[r.photoIndex];
        return {
          assessmentId: created.id,
          studentId: matchedStudent?.id,
          studentNameDetected: r.studentNameDetected,
          photoData: groupPhotos?.[0] || "",
          score: r.score,
          totalMarks: r.totalMarks,
          percentage:
            r.totalMarks > 0
              ? Math.round((r.score / r.totalMarks) * 100)
              : 0,
          illegible: r.illegible,
          illegibleAreas: r.illegibleAreas,
          feedback: r.feedback,
          strengths: r.strengths,
          areasToImprove: r.areasToImprove,
          overallComment: r.overallComment,
          challengeLevel: r.challengeLevel,
          challengeComment: r.challengeComment,
          effortIndicators: r.effortIndicators,
          nextSteps: r.nextSteps,
        };
      })
    );

    await store.results.bulkCreate(studentResults);

    const summary = await store.generateClassSummary(created.id);
    if (summary) {
      await store.assessments.update(created.id, { classSummary: summary });
    }

    hapticSuccess();
    setStep("done");
  };

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">Mark Work</h1>
          <p className="text-sm text-gray-500">
            {step === "setup" && "Set up your marking session"}
            {step === "answer-key" && "Upload a mark scheme (optional)"}
            {step === "upload" && "Upload student papers"}
            {step === "marking" &&
              `Marking student ${currentPaper} of ${Math.ceil(photos.length / pagesPerStudent)}...`}
            {step === "done" && "Marking complete!"}
          </p>
        </div>
      </div>

      {step === "setup" && (
        <div className="space-y-4">
          <Card className="p-4 space-y-4">
            <div>
              <Label>Class</Label>
              {classes.length === 0 ? (
                <div className="mt-1">
                  <p className="text-sm text-gray-500 mb-2">
                    No classes yet.{" "}
                    <Link
                      href="/classes"
                      className="text-emerald-600 font-medium"
                    >
                      Create one first
                    </Link>
                  </p>
                </div>
              ) : (
                <Select
                  value={classId}
                  onValueChange={(v) => v && setClassId(v)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select a class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} — Year {c.yearGroup} {c.subject}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div>
              <Label>Assessment Title</Label>
              <Input
                className="mt-1"
                placeholder="e.g. Week 12 Maths Test, Fractions Quiz"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <Label>Pages per student</Label>
              <Select
                value={pagesPerStudent.toString()}
                onValueChange={(v) => setPagesPerStudent(Number(v))}
              >
                <SelectTrigger className="mt-1">
                  <span className="flex flex-1 text-left">
                    {pagesPerStudent === 1
                      ? "1 page (default)"
                      : pagesPerStudent === 2
                        ? "2 pages (front & back)"
                        : `${pagesPerStudent} pages`}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 page (default)</SelectItem>
                  <SelectItem value="2">2 pages (front &amp; back)</SelectItem>
                  <SelectItem value="3">3 pages</SelectItem>
                  <SelectItem value="4">4 pages</SelectItem>
                </SelectContent>
              </Select>
              {pagesPerStudent > 1 && (
                <p className="text-[10px] text-amber-600 mt-1">
                  Upload pages in order — every {pagesPerStudent} consecutive
                  photos will be treated as one student&apos;s paper.
                </p>
              )}
            </div>

            {selectedClass && students.length > 0 && (
              <div className="rounded-lg bg-emerald-50 p-3">
                <p className="text-xs text-emerald-700">
                  <strong>{students.length} students</strong> in roster — AI
                  will auto-match names from papers
                </p>
              </div>
            )}
            {selectedClass && students.length === 0 && (
              <div className="rounded-lg bg-amber-50 p-3">
                <p className="text-xs text-amber-700">
                  No students in roster.{" "}
                  <Link
                    href={`/classes/${classId}`}
                    className="font-medium underline"
                  >
                    Add students
                  </Link>{" "}
                  for auto name matching.
                </p>
              </div>
            )}
          </Card>

          <Button
            className="w-full bg-emerald-600 hover:bg-emerald-700"
            onClick={() => setStep("answer-key")}
            disabled={!canProceedToUpload}
          >
            Continue
          </Button>
        </div>
      )}

      {step === "answer-key" && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3 border-blue-100 bg-blue-50/30">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-600" />
              <Label className="font-semibold">
                Answer Key / Mark Scheme
              </Label>
              <Badge
                variant="outline"
                className="text-[10px] ml-auto text-blue-600 border-blue-200"
              >
                Optional
              </Badge>
            </div>
            <p className="text-xs text-gray-600">
              Upload a photo of your mark scheme for the most accurate marking.
              Without one, the AI will calculate correct answers itself — this
              works well for standard maths.
            </p>
            <PhotoUpload
              photos={answerKeyPhoto}
              onPhotosChange={setAnswerKeyPhoto}
              maxPhotos={1}
              label="Photo of mark scheme"
            />
          </Card>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setStep("setup")}
            >
              Back
            </Button>
            <Button
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
              onClick={() => setStep("upload")}
            >
              {answerKeyPhoto.length > 0
                ? "Continue"
                : "Skip — AI Will Calculate"}
            </Button>
          </div>
        </div>
      )}

      {step === "upload" && (
        <div className="space-y-4">
          <Card className="p-4">
            <PhotoUpload
              photos={photos}
              onPhotosChange={setPhotos}
              label="Student Papers"
            />
          </Card>

          {answerKeyPhoto.length > 0 && (
            <div className="rounded-lg bg-blue-50 p-3 flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-600 shrink-0" />
              <p className="text-xs text-blue-700">
                Mark scheme uploaded — AI will use it for marking
              </p>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setStep("answer-key")}
            >
              Back
            </Button>
            <Button
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
              onClick={startMarking}
              disabled={!canStartMarking}
            >
              Start Marking ({Math.ceil(photos.length / pagesPerStudent)} student
              {Math.ceil(photos.length / pagesPerStudent) !== 1 ? "s" : ""})
            </Button>
          </div>
        </div>
      )}

      {step === "marking" && (
        <div className="space-y-4">
          <Card className="p-6 text-center">
            <Loader2 className="h-10 w-10 text-emerald-600 animate-spin mx-auto mb-4" />
            <h3 className="font-semibold text-gray-900 mb-1">
              Marking in progress...
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Student {currentPaper} of{" "}
              {Math.ceil(photos.length / pagesPerStudent)}
              {pagesPerStudent > 1 &&
                ` (${pagesPerStudent} pages each)`}
            </p>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-gray-400 mt-2">{progress}% complete</p>
          </Card>

          {results.length > 0 && (
            <div className="space-y-2">
              {results.map((r, i) => (
                <Card key={i} className="p-3">
                  <div className="flex items-center gap-2">
                    {r.illegible ? (
                      <AlertTriangle className="h-4 w-4 text-amber-500" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    )}
                    <span className="text-sm font-medium flex-1">
                      {r.studentNameDetected}
                    </span>
                    <span className="text-sm font-semibold text-emerald-600">
                      {r.score}/{r.totalMarks}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {errors.length > 0 && (
            <div className="space-y-2">
              {errors.map((e, i) => (
                <Card key={i} className="p-3 border-red-200 bg-red-50">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm text-red-700">
                      Paper {e.index + 1}: {e.error}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {step === "done" && (
        <div className="space-y-4">
          <Card className="p-6 text-center animate-scale-in">
            <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3 animate-check-pop" />
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Marking Complete!
            </h3>
            <p className="text-sm text-gray-500">
              {results.length} paper{results.length !== 1 ? "s" : ""} marked
              {errors.length > 0 &&
                ` · ${errors.length} error${errors.length !== 1 ? "s" : ""}`}
            </p>
          </Card>

          <div className="space-y-2">
            {results.map((r, i) => (
              <Card key={i} className={`p-3 animate-slide-up stagger-${Math.min(i + 1, 5)}`}>
                <div className="flex items-center gap-2">
                  {r.illegible ? (
                    <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  )}
                  <span className="text-sm font-medium flex-1 truncate">
                    {r.studentNameDetected}
                  </span>
                  <span
                    className={`text-sm font-semibold ${
                      r.totalMarks > 0 && r.score / r.totalMarks >= 0.7
                        ? "text-emerald-600"
                        : r.totalMarks > 0 && r.score / r.totalMarks >= 0.4
                          ? "text-amber-600"
                          : "text-red-600"
                    }`}
                  >
                    {r.score}/{r.totalMarks} (
                    {r.totalMarks > 0
                      ? Math.round((r.score / r.totalMarks) * 100)
                      : 0}
                    %)
                  </span>
                </div>
              </Card>
            ))}
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setStep("setup");
                setPhotos([]);
                setResults([]);
                setErrors([]);
                setTitle("");
              }}
            >
              Mark Another
            </Button>
            <Button
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
              onClick={() => router.push(`/mark/${assessmentId}`)}
            >
              View Full Results
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
