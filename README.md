# Notes to Quiz

Paste your lecture notes, upload a PDF, or snap a photo of the board, and get a short summary plus a five-question multiple-choice practice quiz. Pick an answer to see right away if it was correct and why.

Built for Builder's Jam · GDGoC FUTA.

## Stack

- Next.js (App Router, TypeScript)
- Tailwind CSS
- [ObsidianUI](https://www.obsidianui.dev/docs/installation) components, installed through the shadcn CLI (buttons, cards, tabs, progress, alerts, dialog, skeleton, textarea, badge)
- Gemini API through one route, `POST /api/quiz`

## Run it

You need Node.js 20.9 or newer and a free Gemini API key from https://aistudio.google.com/apikey.

1. Install packages:

   ```powershell
   npm install
   ```

2. Copy the example env file:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Open `.env.local` and paste your key right after the equals sign:

   ```
   GEMINI_API_KEY=your-key-here
   ```

4. Start the dev server:

   ```powershell
   npm run dev
   ```

5. Open http://localhost:3000.

`.env.local` is ignored by git, so your key stays on your machine. The key is only read on the server, inside `src/app/api/quiz/route.ts`, and is sent to Google in a request header. It never appears in the page, in JSON responses, or in the browser bundle.

## How it works

1. The page sends one `multipart/form-data` request to `POST /api/quiz` with an optional `notes` field and up to 5 `files` fields.
2. The route checks everything before calling Gemini:
   - pasted text: not empty, at most 8,000 characters
   - files: at most 5, each 10 MB or less, 15 MB in total
   - only PDF, JPG, PNG, and WEBP, checked by extension, MIME type, and the file's first bytes
   - Word documents get a friendly message asking the student to export to PDF
   - files and text can be combined
3. The route sends the text and every file to Gemini in one request, with a JSON response schema, so the answer is always `{ summary, questions: [{ question, options, correctIndex, explanation }] }`.
4. The route validates the model's JSON again before sending it to the page.
5. On a 429 rate-limit error the server waits about 2 seconds and tries once more. On a 503 "model busy" error it retries up to twice. Other errors become short friendly messages without exposing the key or Google's raw response.
6. Nothing is saved. Files and text live in memory for the request only.

The model name is in one constant at the top of `src/app/api/quiz/route.ts` (`MODEL`). It is set to `gemini-3.5-flash-lite`, Google's free-tier high-volume model, which supports PDF and image input and structured output. Google's docs recommend `gemini-4-hydrogen` as a starting point, but our tests found it limited to 20 free requests per day and often busy or slow, so it is a poor fit for a shared demo. See `TEST_NOTES.md` for the docs pages, limits, and measured results.

## Files

- `src/app/page.tsx` - the single page shell.
- `src/app/layout.tsx` - fonts (Inter Tight and Instrument Serif) and page metadata.
- `src/app/globals.css` - Tailwind theme tokens, hero gradient, motion, reduced-motion rules.
- `src/app/api/quiz/route.ts` - validation, Gemini call, retry, error handling.
- `src/components/quiz/` - the home, loading, quiz, results, and error screens.
- `src/components/ui/` - ObsidianUI components.
- `src/lib/quiz.ts` - shared limits, file checks, and quiz JSON validation.
- `test-burst.mjs` - quota-spending test script (timing and burst modes).
- `test-fixtures/` - a small text PDF and a photo-style PNG used for the timing tests.
- `TEST_NOTES.md` - model choice, free-tier limits, timing and burst results.

## Test scripts

Both modes send real requests to Gemini. Read `TEST_NOTES.md` first so you know how much quota they use.

```powershell
# 5 requests one at a time, average response time
node test-burst.mjs --timing

# same, but with the PDF fixture instead of text
node test-burst.mjs --timing --file test-fixtures/notes.pdf

# same, but with the PNG fixture
node test-burst.mjs --timing --file test-fixtures/notes.png

# 15 requests at the same moment, to see rate limiting
node test-burst.mjs
```

## If something goes wrong

- **"The server has no GEMINI_API_KEY"** - `.env.local` is missing, or you did not restart the dev server after adding it.
- **"The AI service rejected the request"** - the key is wrong or has extra spaces. Check the terminal running `npm run dev` for the status code from Google.
- **"The AI service is getting too many requests"** - the free-tier rate limit was hit. Wait a little and try again.
- **"The AI service took too long to answer"** - Gemini was slow or busy. Try again in a moment.
- **"Could not reach the AI service"** - the machine running the server has no internet access, or a firewall blocks `generativelanguage.googleapis.com`.
- **Word file rejected** - export the document as a PDF first. Word documents are not supported.
- **Port 3000 is already in use** - stop the other program, or run `npm run dev -- -p 3001`.
