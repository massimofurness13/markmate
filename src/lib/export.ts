import { Assessment, StudentResult } from "./types";

/**
 * Escape a value for CSV: wrap in quotes if it contains commas,
 * quotes, or newlines. Internal quotes are doubled per RFC 4180.
 */
function csvEscape(value: string | number | undefined): string {
  if (value === undefined || value === null) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildRow(values: (string | number | undefined)[]): string {
  return values.map(csvEscape).join(",");
}

/**
 * Trigger a file download in the browser.
 */
function downloadCSV(csv: string, filename: string): void {
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export full class assessment results as a CSV that Google Sheets opens natively.
 *
 * Columns: Student Name | Score | Total Marks | Percentage | Challenge Level |
 *          Q1 | Q2 | Q3 ... | Strengths | Areas to Improve | Next Steps
 */
export function exportAssessmentCSV(
  assessment: Assessment,
  results: StudentResult[],
  className: string
): void {
  if (results.length === 0) return;

  // Determine question count from the first result with feedback
  const maxQuestion = results.reduce((max, r) => {
    const highest = r.feedback.reduce(
      (m, f) => Math.max(m, f.questionNumber),
      0
    );
    return Math.max(max, highest);
  }, 0);

  // Build header row
  const questionHeaders: string[] = [];
  for (let q = 1; q <= maxQuestion; q++) {
    questionHeaders.push(`Q${q}`);
  }

  const header = buildRow([
    "Student Name",
    "Score",
    "Total Marks",
    "Percentage",
    "Challenge Level",
    ...questionHeaders,
    "Strengths",
    "Areas to Improve",
    "Next Steps",
  ]);

  // Build data rows (sorted by name for consistency)
  const sorted = [...results].sort((a, b) =>
    a.studentNameDetected.localeCompare(b.studentNameDetected)
  );

  const rows = sorted.map((r) => {
    // Build a lookup for quick question access
    const feedbackByQ = new Map(
      r.feedback.map((f) => [f.questionNumber, f])
    );

    const questionMarks: (string | number)[] = [];
    for (let q = 1; q <= maxQuestion; q++) {
      const fb = feedbackByQ.get(q);
      questionMarks.push(
        fb ? `${fb.marksAwarded}/${fb.marksAvailable}` : ""
      );
    }

    const challengeLabel =
      r.challengeLevel === "too_easy"
        ? "Too Easy"
        : r.challengeLevel === "too_hard"
          ? "Too Hard"
          : r.challengeLevel === "appropriate"
            ? "Appropriate"
            : "";

    return buildRow([
      r.studentNameDetected,
      r.score,
      r.totalMarks,
      `${r.percentage}%`,
      challengeLabel,
      ...questionMarks,
      r.strengths.join("; "),
      r.areasToImprove.join("; "),
      (r.nextSteps || []).join("; "),
    ]);
  });

  const csv = [header, ...rows].join("\n");

  // Sanitise filename
  const safeName = `${className} - ${assessment.title}`
    .replace(/[^a-zA-Z0-9 \-_]/g, "")
    .trim();
  const dateStr = new Date(assessment.date).toISOString().slice(0, 10);

  downloadCSV(csv, `${safeName} ${dateStr}.csv`);
}

/**
 * Export an individual student's progress across multiple assessments.
 *
 * Columns: Assessment | Date | Score | Total Marks | Percentage |
 *          Challenge Level | Strengths | Areas to Improve | Next Steps
 */
export function exportClassProgressCSV(
  studentName: string,
  results: StudentResult[],
  assessments: Assessment[]
): void {
  if (results.length === 0) return;

  const assessmentMap = new Map(assessments.map((a) => [a.id, a]));

  const header = buildRow([
    "Assessment",
    "Date",
    "Score",
    "Total Marks",
    "Percentage",
    "Challenge Level",
    "Strengths",
    "Areas to Improve",
    "Next Steps",
  ]);

  // Sort by date ascending
  const sorted = [...results].sort((a, b) => {
    const aDate = assessmentMap.get(a.assessmentId)?.date || "";
    const bDate = assessmentMap.get(b.assessmentId)?.date || "";
    return aDate.localeCompare(bDate);
  });

  const rows = sorted.map((r) => {
    const a = assessmentMap.get(r.assessmentId);
    const challengeLabel =
      r.challengeLevel === "too_easy"
        ? "Too Easy"
        : r.challengeLevel === "too_hard"
          ? "Too Hard"
          : r.challengeLevel === "appropriate"
            ? "Appropriate"
            : "";

    return buildRow([
      a?.title || "Unknown",
      a ? new Date(a.date).toLocaleDateString("en-GB") : "",
      r.score,
      r.totalMarks,
      `${r.percentage}%`,
      challengeLabel,
      r.strengths.join("; "),
      r.areasToImprove.join("; "),
      (r.nextSteps || []).join("; "),
    ]);
  });

  const csv = [header, ...rows].join("\n");

  const safeName = studentName.replace(/[^a-zA-Z0-9 \-_]/g, "").trim();
  downloadCSV(csv, `${safeName} Progress.csv`);
}

/**
 * Build a plain-text summary of assessment results suitable for pasting
 * into Google Classroom announcements. Returns the text string.
 */
export function buildClassroomSummary(
  assessment: Assessment,
  results: StudentResult[],
  className: string
): string {
  const summary = assessment.classSummary;
  const date = new Date(assessment.date).toLocaleDateString("en-GB");

  const lines: string[] = [];
  lines.push(`${assessment.title} - Results`);
  lines.push(`${className} | ${assessment.subject} | Year ${assessment.yearGroup} | ${date}`);
  lines.push("");

  if (summary) {
    lines.push(`Class Average: ${summary.averagePercentage}%`);
    lines.push(`Highest: ${summary.highestScore}% | Lowest: ${summary.lowestScore}%`);
    lines.push("");

    if (summary.topicsToReteach.length > 0) {
      lines.push("Topics to Review:");
      summary.topicsToReteach.forEach((t) => lines.push(`  - ${t}`));
      lines.push("");
    }

    if (summary.overallAssessment) {
      lines.push(summary.overallAssessment);
      lines.push("");
    }
  }

  lines.push(`Students marked: ${results.length}`);
  lines.push(`Total marks: ${assessment.totalMarks}`);

  return lines.join("\n");
}
