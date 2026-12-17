import { NextResponse } from "next/server";
import {
  MAX_FILES,
  MAX_NOTES,
  MAX_TOTAL_BYTES,
  checkFileBasics,
  formatBytes,
  readQuiz,
  sniffMime,
  type AllowedMime,
} from "@/lib/quiz";

export const maxDuration = 60;

// The model name lives in this one constant. Google's docs list
// gemini-4-hydrogen as the default general-purpose model, but on the free tier
// it is limited to 20 requests a day and was often busy (503) or slow in our
// tests. gemini-3.5-flash-lite is the free-tier, high-volume option and also
// reads PDFs and images directly, which is a better fit for a shared demo.
const MODEL = "gemini-3.5-flash-lite";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
// Stay just under maxDuration so a slow reply still gets our friendly 504.
const REQUEST_TIMEOUT_MS = 55_000;
const RETRY_DELAY_MS = 2000;

const QUIZ_SCHEMA = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description: "A clear summary of the notes in 2 to 4 plain-English sentences.",
    },
    questions: {
      type: "array",
      description: "Exactly 5 multiple-choice questions based only on the notes.",
      minItems: 5,
      maxItems: 5,
      items: {
        type: "object",
        properties: {
          question: {
            type: "string",
            description: "The question text.",
          },
          options: {
            type: "array",
            description: "Exactly 4 answer choices. Only one is correct.",
            minItems: 4,
            maxItems: 4,
            items: { type: "string" },
          },
          correctIndex: {
            type: "integer",
            description: "Position of the correct option in options, from 0 to 3.",
            minimum: 0,
            maximum: 3,
          },
          explanation: {
            type: "string",
            description: "One or two sentences explaining why the correct answer is right.",
          },
        },
        required: ["question", "options", "correctIndex", "explanation"],
      },
    },
  },
  required: ["summary", "questions"],
};

const INSTRUCTIONS = [
  "You are helping a university student study from their lecture notes.",
  "Read every attached page or photo and any pasted text below, then build a short practice quiz.",
  "",
  "Rules:",
  "- Write a summary of 2 to 4 plain-English sentences covering the main ideas.",
  "- Write exactly 5 multiple-choice questions that can each be answered from the notes alone.",
  "- Each question has exactly 4 options and only one correct answer.",
  "- Do not use trick questions, jokes, or options like 'all of the above' or 'none of the above'.",
  "- Spread the correct answers across the four positions so they are not all the same letter.",
  "- Each explanation is one or two clear sentences on why the correct answer is right.",
  "- If the notes are handwritten, blurry, or partly unreadable, answer only from what is readable.",
  "- Reply in the same language as the notes.",
].join("\n");

function fail(error: string, status: number) {
  return NextResponse.json(
    { error },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type InputFile = { name: string; mime: AllowedMime; bytes: Buffer };

async function readInputs(form: FormData):
  Promise<
    | { ok: true; notes: string; files: InputFile[] }
    | { ok: false; status: number; error: string }
  > {
  const rawNotes = form.get("notes");
  const notes = typeof rawNotes === "string" ? rawNotes.trim() : "";
  if (notes.length > MAX_NOTES) {
    return {
      ok: false,
      status: 400,
      error: `Your pasted notes are ${notes.length} characters long. The limit is ${MAX_NOTES}.`,
    };
  }

  const rawFiles = form.getAll("files");
  if (rawFiles.length > MAX_FILES) {
    return { ok: false, status: 400, error: `You can add up to ${MAX_FILES} files at a time.` };
  }

  const files: InputFile[] = [];
  let totalBytes = 0;

  for (const entry of rawFiles) {
    if (!(entry instanceof File)) continue;

    const basics = checkFileBasics(entry);
    if (!basics.ok) {
      return { ok: false, status: 400, error: basics.message };
    }
    if (totalBytes + entry.size > MAX_TOTAL_BYTES) {
      return {
        ok: false,
        status: 400,
        error: `Those files add up to more than 15 MB. Please use fewer or smaller files.`,
      };
    }

    const bytes = Buffer.from(await entry.arrayBuffer());
    const sniffed = sniffMime(bytes);
    if (!sniffed) {
      return {
        ok: false,
        status: 400,
        error: `"${entry.name}" (${formatBytes(entry.size)}) is not a readable PDF or image. The file may be damaged or renamed.`,
      };
    }

    totalBytes += entry.size;
    files.push({ name: entry.name, mime: sniffed, bytes });
  }

  if (!notes && files.length === 0) {
    return { ok: false, status: 400, error: "Add a file or paste some notes first." };
  }

  return { ok: true, notes, files };
}

class MissingKeyError extends Error {}

async function askGemini(notes: string, files: InputFile[]): Promise<Response> {
  const parts: Array<Record<string, unknown>> = [
    { text: notes ? `${INSTRUCTIONS}\n\nPasted notes:\n${notes}` : INSTRUCTIONS },
  ];

  for (const file of files) {
    parts.push({
      inlineData: {
        mimeType: file.mime,
        data: file.bytes.toString("base64"),
      },
    });
  }

  const body = JSON.stringify({
    contents: [{ role: "user", parts }],
    generationConfig: {
      responseMimeType: "application/json",
      responseJsonSchema: QUIZ_SCHEMA,
      temperature: 0.4,
    },
  });

  // The Gemini API key stays on the server and is only sent to Google in this
  // request header. Anything that reaches the browser can be read by anyone
  // using the page, so the key must never appear in HTML, JSON, or browser code.
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new MissingKeyError();

  const request = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key,
    },
    body,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  };

  // A 429 gets one retry after a short wait. A busy 503 gets two retries,
  // because Google's "high demand" spikes often clear within a few seconds.
  for (let attempt = 1; attempt <= 3; attempt++) {
    const response = await fetch(API_URL, request);
    if (response.status === 429 && attempt === 1) {
      await response.text();
      await sleep(RETRY_DELAY_MS);
      continue;
    }
    if (response.status === 503 && attempt < 3) {
      await response.text();
      await sleep(RETRY_DELAY_MS);
      continue;
    }
    return response;
  }

  throw new Error("Retry loop ended without a response");
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("Send your notes as form data.", 400);
  }

  const inputs = await readInputs(form);
  if (!inputs.ok) return fail(inputs.error, inputs.status);

  let response: Response;
  try {
    response = await askGemini(inputs.notes, inputs.files);
  } catch (err) {
    if (err instanceof MissingKeyError) {
      return fail("The server has no GEMINI_API_KEY. Add it to .env.local and restart the server.", 500);
    }
    const timedOut =
      err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
    console.error("Gemini request failed:", err instanceof Error ? `${err.name}: ${err.message}` : "unknown error");
    return timedOut
      ? fail("The AI service took too long to answer. Please try again.", 504)
      : fail("Could not reach the AI service. Check the server's internet connection and try again.", 502);
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error(`Gemini replied ${response.status}: ${detail.slice(0, 300)}`);

    if (response.status === 429) {
      return fail(
        "The AI service is getting too many requests right now. Wait a few seconds and try again.",
        429,
      );
    }
    if ([400, 401, 403].includes(response.status)) {
      return fail(
        "The AI service rejected the request. Check that GEMINI_API_KEY is a valid Gemini API key.",
        502,
      );
    }
    return fail("The AI service had a problem. Please try again in a moment.", 502);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return fail("The AI service sent an unreadable reply. Please try again.", 502);
  }

  const rawParts = (payload as { candidates?: Array<{ content?: { parts?: unknown } }> })
    ?.candidates?.[0]?.content?.parts;
  const parts = Array.isArray(rawParts) ? rawParts : [];
  const text = parts
    .filter((part): part is { text?: unknown; thought?: unknown } => !!part && typeof part === "object")
    .filter((part) => !part.thought)
    .map((part) => (typeof part.text === "string" ? part.text : ""))
    .join("");

  const quiz = readQuiz(text);
  if (!quiz) {
    console.error("Gemini reply did not match the quiz schema.");
    return fail("The AI sent back an answer we could not read. Please try again.", 502);
  }

  return NextResponse.json(quiz, { headers: { "Cache-Control": "no-store" } });
}
