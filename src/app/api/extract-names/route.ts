import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const { text } = (await req.json()) as { text: string };

    if (!text?.trim()) {
      return NextResponse.json(
        { error: "No text provided" },
        { status: 400 }
      );
    }

    const response = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1000,
      system: `You extract student names from messy text. The user is a primary school teacher pasting a class list that could be in ANY format: one per line, comma-separated, numbered, copied from a spreadsheet, with extra whitespace, with titles like "Mr/Mrs", etc.

Rules:
- Return ONLY the student names as a JSON array of strings
- Strip numbers, bullets, dashes, and list markers
- Keep first name and surname together
- Remove duplicates
- Fix obvious capitalisation (e.g. "john smith" → "John Smith")
- Ignore non-name text like headers ("Class 4B roster"), dates, or instructions
- If the text contains no recognisable names, return an empty array

Respond with ONLY a JSON array, no markdown fences, no explanation.`,
      messages: [
        {
          role: "user",
          content: text,
        },
      ],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No response from AI");
    }

    let jsonStr = textBlock.text.trim();
    const fenceMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) jsonStr = fenceMatch[1].trim();

    const names: string[] = JSON.parse(jsonStr);
    return NextResponse.json({ names });
  } catch (error) {
    console.error("Name extraction error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to extract names";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
