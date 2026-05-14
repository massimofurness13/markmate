import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

// ---------- worksheet data ----------

interface Question {
  number: number;
  text: string;
  studentAnswer: string;
  isCorrect: boolean;
}

interface Worksheet {
  studentName: string;
  questions: Question[];
}

const QUESTIONS_TEXT = [
  "34 + 23 =",
  "45 + 38 =",
  "67 - 29 =",
  "156 + 148 =",
  "82 - 47 =",
  "89 + 67 =",
  "£1.50 + £0.85 =",
  "278 + 185 =",
  "500 - 368 =",
  "93 - 48 =",
];

const worksheets: Record<string, Worksheet> = {
  "1": {
    studentName: "Olivia Parker",
    questions: [
      { number: 1, text: QUESTIONS_TEXT[0], studentAnswer: "57", isCorrect: true },
      { number: 2, text: QUESTIONS_TEXT[1], studentAnswer: "83", isCorrect: true },
      { number: 3, text: QUESTIONS_TEXT[2], studentAnswer: "38", isCorrect: true },
      { number: 4, text: QUESTIONS_TEXT[3], studentAnswer: "304", isCorrect: true },
      { number: 5, text: QUESTIONS_TEXT[4], studentAnswer: "35", isCorrect: true },
      { number: 6, text: QUESTIONS_TEXT[5], studentAnswer: "146", isCorrect: false },
      { number: 7, text: QUESTIONS_TEXT[6], studentAnswer: "£2.25", isCorrect: false },
      { number: 8, text: QUESTIONS_TEXT[7], studentAnswer: "463", isCorrect: true },
      { number: 9, text: QUESTIONS_TEXT[8], studentAnswer: "132", isCorrect: true },
      { number: 10, text: QUESTIONS_TEXT[9], studentAnswer: "55", isCorrect: false },
    ],
  },
  "2": {
    studentName: "Jack Smith",
    questions: [
      { number: 1, text: QUESTIONS_TEXT[0], studentAnswer: "57", isCorrect: true },
      { number: 2, text: QUESTIONS_TEXT[1], studentAnswer: "73", isCorrect: false },
      { number: 3, text: QUESTIONS_TEXT[2], studentAnswer: "38", isCorrect: true },
      { number: 4, text: QUESTIONS_TEXT[3], studentAnswer: "294", isCorrect: false },
      { number: 5, text: QUESTIONS_TEXT[4], studentAnswer: "35", isCorrect: true },
      { number: 6, text: QUESTIONS_TEXT[5], studentAnswer: "156", isCorrect: true },
      { number: 7, text: QUESTIONS_TEXT[6], studentAnswer: "£2.30", isCorrect: false },
      { number: 8, text: QUESTIONS_TEXT[7], studentAnswer: "463", isCorrect: true },
      { number: 9, text: QUESTIONS_TEXT[8], studentAnswer: "142", isCorrect: false },
      { number: 10, text: QUESTIONS_TEXT[9], studentAnswer: "45", isCorrect: true },
    ],
  },
  "3": {
    studentName: "Amara Johnson",
    questions: [
      { number: 1, text: QUESTIONS_TEXT[0], studentAnswer: "57", isCorrect: true },
      { number: 2, text: QUESTIONS_TEXT[1], studentAnswer: "83", isCorrect: true },
      { number: 3, text: QUESTIONS_TEXT[2], studentAnswer: "38", isCorrect: true },
      { number: 4, text: QUESTIONS_TEXT[3], studentAnswer: "304", isCorrect: true },
      { number: 5, text: QUESTIONS_TEXT[4], studentAnswer: "35", isCorrect: true },
      { number: 6, text: QUESTIONS_TEXT[5], studentAnswer: "156", isCorrect: true },
      { number: 7, text: QUESTIONS_TEXT[6], studentAnswer: "£2.35", isCorrect: true },
      { number: 8, text: QUESTIONS_TEXT[7], studentAnswer: "463", isCorrect: true },
      { number: 9, text: QUESTIONS_TEXT[8], studentAnswer: "132", isCorrect: true },
      { number: 10, text: QUESTIONS_TEXT[9], studentAnswer: "45", isCorrect: true },
    ],
  },
};

// ---------- tiny pseudo-random helpers ----------

/** Seeded PRNG so each render is deterministic */
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function jitter(rand: () => number, range: number) {
  return Math.round((rand() - 0.5) * range);
}

// ---------- GET handler ----------

export async function GET(req: NextRequest) {
  const studentId = req.nextUrl.searchParams.get("student") || "1";
  const ws = worksheets[studentId];

  if (!ws) {
    return new Response("Unknown student. Use ?student=1, 2, or 3", {
      status: 400,
    });
  }

  const rand = seededRandom(Number(studentId) * 7919);

  const WIDTH = 800;
  const HEIGHT = 1100;

  // Rotation for the handwritten name (slight tilt)
  const nameRotate = jitter(rand, 4);

  return new ImageResponse(
    (
      <div
        style={{
          width: WIDTH,
          height: HEIGHT,
          backgroundColor: "#FFFEF7",
          display: "flex",
          flexDirection: "column",
          padding: "40px 50px",
          fontFamily: "serif",
          position: "relative",
        }}
      >
        {/* Paper texture - faint ruled lines */}
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={`line-${i}`}
            style={{
              position: "absolute",
              left: 50,
              right: 50,
              top: 100 + i * 33,
              height: 1,
              backgroundColor: "#E8E4DD",
              display: "flex",
            }}
          />
        ))}

        {/* Margin line */}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 0,
            bottom: 0,
            width: 1,
            backgroundColor: "#F0C0C0",
            display: "flex",
          }}
        />

        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 8,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: "#1a1a1a",
                letterSpacing: -0.3,
              }}
            >
              Year 3 Maths
            </span>
            <span
              style={{
                fontSize: 14,
                color: "#666",
                marginTop: 2,
              }}
            >
              Addition and Subtraction
            </span>
          </div>
          <span style={{ fontSize: 13, color: "#999" }}>Date: 12/05/2026</span>
        </div>

        {/* Name field */}
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            marginTop: 8,
            marginBottom: 24,
            gap: 8,
          }}
        >
          <span style={{ fontSize: 15, color: "#333" }}>Name:</span>
          <div
            style={{
              display: "flex",
              borderBottom: "1.5px solid #999",
              paddingBottom: 2,
              minWidth: 280,
            }}
          >
            <span
              style={{
                fontSize: 22,
                color: "#1a3a8a",
                fontWeight: 600,
                fontStyle: "italic",
                transform: `rotate(${nameRotate}deg)`,
                letterSpacing: 0.8,
              }}
            >
              {ws.studentName}
            </span>
          </div>
        </div>

        {/* Divider */}
        <div
          style={{
            height: 2,
            backgroundColor: "#ddd",
            marginBottom: 16,
            display: "flex",
          }}
        />

        {/* Questions */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 4,
            flex: 1,
          }}
        >
          {ws.questions.map((q, idx) => {
            const yJitter = jitter(rand, 6);
            const xJitter = jitter(rand, 4);
            const answerRotate = jitter(rand, 5);
            const answerSize = 20 + jitter(rand, 4);

            return (
              <div
                key={q.number}
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  paddingTop: 10 + yJitter,
                  paddingBottom: 10,
                  paddingLeft: 40,
                  gap: 12,
                  borderBottom:
                    idx < ws.questions.length - 1
                      ? "1px dashed #e8e4dd"
                      : "none",
                }}
              >
                {/* Question number */}
                <span
                  style={{
                    fontSize: 14,
                    color: "#555",
                    minWidth: 28,
                    fontWeight: 600,
                  }}
                >
                  {q.number}.
                </span>

                {/* Question text (printed) */}
                <span
                  style={{
                    fontSize: 16,
                    color: "#222",
                    minWidth: 220,
                  }}
                >
                  {q.text}
                </span>

                {/* Student answer (handwritten style) */}
                <span
                  style={{
                    fontSize: answerSize,
                    color: "#1a3a8a",
                    fontWeight: 600,
                    fontStyle: "italic",
                    transform: `rotate(${answerRotate}deg) translateX(${xJitter}px)`,
                    letterSpacing: 0.5,
                    textDecoration: "underline",
                    textDecorationColor: "#aab4d0",
                    textUnderlineOffset: 4,
                  }}
                >
                  {q.studentAnswer}
                </span>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 16,
            paddingTop: 12,
            borderTop: "1.5px solid #ddd",
          }}
        >
          <span style={{ fontSize: 12, color: "#bbb" }}>
            Total: ______ / 10
          </span>
          <span style={{ fontSize: 12, color: "#bbb" }}>
            Teacher: _______________
          </span>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
    }
  );
}
