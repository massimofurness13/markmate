import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { AIMarkingResponse, AnswerKey } from "@/lib/types";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      photo,
      photos: multiPhotos,
      answerKey,
      answerKeyPhoto,
      subject,
      yearGroup,
      studentNames,
    } = body as {
      photo?: string;
      photos?: string[];
      answerKey?: AnswerKey;
      answerKeyPhoto?: string;
      subject: string;
      yearGroup: number;
      studentNames: string[];
    };

    const studentPhotos = multiPhotos || (photo ? [photo] : []);
    const isMultiPage = studentPhotos.length > 1;

    const imageContent: Anthropic.Messages.ImageBlockParam[] = studentPhotos.map(
      (p) => ({
        type: "image" as const,
        source: {
          type: "base64" as const,
          media_type: inferMediaType(p),
          data: stripDataUrl(p),
        },
      })
    );

    if (answerKeyPhoto) {
      imageContent.push({
        type: "image",
        source: {
          type: "base64",
          media_type: inferMediaType(answerKeyPhoto),
          data: stripDataUrl(answerKeyPhoto),
        },
      });
    }

    const answerKeyContext = answerKey
      ? `\n\nAnswer Key provided:\n${answerKey.questions.map((q) => `Q${q.number}: ${q.correctAnswer} (${q.marks} mark${q.marks > 1 ? "s" : ""}${q.topic ? `, topic: ${q.topic}` : ""})`).join("\n")}`
      : answerKeyPhoto
        ? "\n\nThe second image is the answer key/mark scheme. Use it to mark the student's work."
        : "\n\nNo answer key provided. You must work out the correct answers yourself — these are primary school maths problems, so calculate the right answer for each question.";

    const rosterContext =
      studentNames.length > 0
        ? `\n\nClass roster (match the student name to one of these): ${studentNames.join(", ")}`
        : "";

    const multiPageNote = isMultiPage
      ? `\n\nIMPORTANT: You are looking at ${studentPhotos.length} pages from the SAME student's paper. Combine all questions across all pages into one unified result.`
      : "";

    const systemPrompt = `You are MarkMate, an AI marking assistant for primary school teachers. You are analysing ${isMultiPage ? `${studentPhotos.length} pages of` : "a photo of"} a student's ${subject} work from Year ${yearGroup}.${multiPageNote}

Your job is to:
1. Read the student's name from the paper (usually at the top). If you can identify it, try to match it to the class roster if provided.
2. Read each question and the student's answer.
3. Mark each question — determine if the answer is correct.
4. For wrong answers, explain WHAT the student did wrong and identify the MISCONCEPTION (e.g., "carried the tens but forgot to add them", "confused multiplication with addition").
5. Tag each question with its UK National Curriculum topic (e.g., "Number - Addition and Subtraction", "Measurement - Length and Height", "Geometry - Properties of Shapes", "Statistics", "Fractions, Decimals and Percentages", "Number - Multiplication and Division", "Number - Place Value").
6. Identify the student's strengths and areas to improve.
7. If any handwriting is truly illegible and you cannot determine the answer with reasonable confidence, flag it.

Be encouraging but honest. Think about what a good teacher would say.${answerKeyContext}${rosterContext}

Respond with ONLY valid JSON matching this schema:
{
  "studentNameDetected": "string — the name you read from the paper, or 'Unknown' if not found",
  "score": number,
  "totalMarks": number,
  "illegible": boolean — true ONLY if significant portions are unreadable,
  "illegibleAreas": ["list of specific areas you couldn't read, e.g. 'Question 3 answer'"],
  "feedback": [
    {
      "questionNumber": number,
      "questionText": "brief summary of what the question asked, e.g. 'What is the value of the 8 in 23,682?'",
      "topic": "UK National Curriculum topic, e.g. 'Number - Place Value'",
      "studentAnswer": "what you read as their answer",
      "correctAnswer": "the correct answer",
      "isCorrect": boolean,
      "marksAwarded": number,
      "marksAvailable": number,
      "misconception": "null or brief label like 'place value error'",
      "whatWentWrong": "null or explanation like 'The student added 34+28 and got 52, forgetting to carry the 1 from 4+8=12'"
    }
  ],
  "strengths": ["list of things done well"],
  "areasToImprove": ["list of areas to work on"],
  "overallComment": "A short, encouraging teacher-style comment summarising performance"
}`;

    const response = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: [
            ...imageContent,
            {
              type: "text",
              text: "Please mark this student's work and return the JSON analysis.",
            },
          ],
        },
      ],
      system: systemPrompt,
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text response from AI");
    }

    let jsonStr = textBlock.text.trim();
    const fenceMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      jsonStr = fenceMatch[1].trim();
    }

    const result: AIMarkingResponse = JSON.parse(jsonStr);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Marking error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to mark work";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function stripDataUrl(dataUrl: string): string {
  const commaIndex = dataUrl.indexOf(",");
  return commaIndex !== -1 ? dataUrl.slice(commaIndex + 1) : dataUrl;
}

function inferMediaType(
  dataUrl: string
): "image/jpeg" | "image/png" | "image/webp" | "image/gif" {
  if (dataUrl.startsWith("data:image/png")) return "image/png";
  if (dataUrl.startsWith("data:image/webp")) return "image/webp";
  if (dataUrl.startsWith("data:image/gif")) return "image/gif";
  return "image/jpeg";
}
