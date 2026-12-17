export type QuizQuestion = {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type Quiz = {
  summary: string;
  questions: QuizQuestion[];
};

export const MAX_NOTES = 8000;
export const MAX_FILES = 5;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_TOTAL_BYTES = 15 * 1024 * 1024;

export type AllowedMime = "application/pdf" | "image/jpeg" | "image/png" | "image/webp";

const ALLOWED_MIMES = new Set<string>([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const EXTENSION_MIMES: Record<string, AllowedMime> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const WORD_EXTENSIONS = new Set(["doc", "docx", "odt", "rtf", "pages"]);
const WORD_MIMES = new Set([
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.oasis.opendocument.text",
  "application/rtf",
  "text/rtf",
]);

export const WORD_FILE_MESSAGE =
  "Word documents are not supported. Open the file, export it as a PDF, then upload the PDF.";
export const WRONG_TYPE_MESSAGE = "Only PDF, JPG, PNG, and WEBP files are supported.";
export const EMPTY_FILE_MESSAGE = "That file looks empty. Pick another one.";

export function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export type FileCheck =
  | { ok: true; mime: AllowedMime }
  | { ok: false; message: string };

/**
 * Checks the parts of a file the browser knows about (name, MIME type, size).
 * The server sniffs the actual bytes again before sending anything to Gemini.
 */
export function checkFileBasics(file: { name: string; type: string; size: number }): FileCheck {
  const ext = extensionOf(file.name);
  const type = (file.type || "").toLowerCase();

  if (WORD_MIMES.has(type) || WORD_EXTENSIONS.has(ext)) {
    return { ok: false, message: WORD_FILE_MESSAGE };
  }
  if (file.size <= 0) {
    return { ok: false, message: EMPTY_FILE_MESSAGE };
  }

  const mime = ALLOWED_MIMES.has(type) ? (type as AllowedMime) : EXTENSION_MIMES[ext];
  if (!mime) {
    return { ok: false, message: WRONG_TYPE_MESSAGE };
  }
  if (file.size > MAX_FILE_BYTES) {
    return {
      ok: false,
      message: `"${file.name}" is ${formatBytes(file.size)}. Each file must be 10 MB or smaller.`,
    };
  }
  return { ok: true, mime };
}

/**
 * Reads the first bytes of a file and returns the real type, whatever the
 * browser claimed. Returns null for anything that is not a supported PDF or image.
 */
export function sniffMime(bytes: Uint8Array): AllowedMime | null {
  // PDF: starts with "%PDF-"
  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return "application/pdf";
  }
  // JPEG: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  // WEBP: "RIFF" .... "WEBP"
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

/** Validates the model's reply and returns only the fields the page uses. */
export function readQuiz(text: unknown): Quiz | null {
  if (typeof text !== "string" || !text.trim()) return null;

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!data || typeof data !== "object") return null;

  const shape = data as { summary?: unknown; questions?: unknown };
  if (typeof shape.summary !== "string" || !shape.summary.trim()) return null;
  if (!Array.isArray(shape.questions) || shape.questions.length !== 5) return null;

  const questions: QuizQuestion[] = [];
  for (const item of shape.questions) {
    if (!item || typeof item !== "object") return null;
    const q = item as Record<string, unknown>;
    if (typeof q.question !== "string" || !q.question.trim()) return null;
    if (!Array.isArray(q.options) || q.options.length !== 4) return null;
    if (!q.options.every((option) => typeof option === "string" && option.trim() !== "")) {
      return null;
    }
    if (
      typeof q.correctIndex !== "number" ||
      !Number.isInteger(q.correctIndex) ||
      q.correctIndex < 0 ||
      q.correctIndex > 3
    ) {
      return null;
    }
    if (typeof q.explanation !== "string" || !q.explanation.trim()) return null;

    questions.push({
      question: q.question.trim(),
      options: q.options.map((option) => (option as string).trim()),
      correctIndex: q.correctIndex,
      explanation: q.explanation.trim(),
    });
  }

  return { summary: shape.summary.trim(), questions };
}
