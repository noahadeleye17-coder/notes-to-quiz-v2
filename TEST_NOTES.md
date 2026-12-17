# Test notes

All results below were measured on December 17, 2026 local time, against `npm run dev` on `http://localhost:3000` from this machine.

## 1. Model and free-tier limits

- **Model used:** `gemini-3.5-flash-lite` (one constant, `MODEL`, at the top of `src/app/api/quiz/route.ts`).
- **Why not `gemini-4-hydrogen`:** Google's docs list `gemini-4-hydrogen` as the default general-purpose model to start with, and it is on the free tier. It worked, but on our key its free tier stopped at **20 requests per day** (Google's error named the quota `GenerateRequestsPerDayPerProjectPerModel-FreeTier`, `quotaValue: "20"`). It was also often busy (503) and took anywhere from 8 seconds to 84 seconds per answer. That is a poor fit for a shared jam demo where many students try it from the same key.
- **Why `gemini-3.5-flash-lite`:** Google's docs describe it as the high-volume, low-cost option. It is on the free tier too, accepts PDF and image input, and supports structured JSON output, so it does the same job for this app. It was much faster in our tests, and 33+ requests in one session did not hit the daily limit.
- **What the docs say about limits:** the rate-limit page does not publish requests-per-minute or requests-per-day numbers for these text models. It points to AI Studio for the live numbers: https://aistudio.google.com/rate-limit
- **Observed limits:** besides the 20/day cap on `gemini-4-hydrogen`, a burst of 15 at once on `gemini-3.5-flash-lite` let 5 through and rate-limited 10 (see section 3). We did not see a per-day limit on `gemini-3.5-flash-lite` after more than 30 requests in one session.
- **Free-tier data note:** Google's pricing page lists the free tier as free of charge and may use free-tier inputs to improve Google products. The page repeats this next to the upload form.

Docs pages used:

- Models: https://ai.google.dev/gemini-api/docs/models
- Pricing / free tier: https://ai.google.dev/gemini-api/docs/pricing
- Rate limits: https://ai.google.dev/gemini-api/docs/rate-limits
- Structured output: https://ai.google.dev/gemini-api/docs/structured-output
- Document / image input: https://ai.google.dev/gemini-api/docs/document-processing

## 2. Timing over 5 requests

Command: `node test-burst.mjs --timing` (add `--file ...` for the file cases). Requests are sent one at a time to the real route, so each number includes file reading, the Gemini call, and JSON validation.

| Input | Request 1 | Request 2 | Request 3 | Request 4 | Request 5 | Average |
| --- | --- | --- | --- | --- | --- | --- |
| Text only (about 850 characters) | 13.23s | failed (502 after retry, Google 503) in 9.69s | 6.95s | 6.09s | 1.81s | **7.02s** over 4 successful requests |
| One PDF (`test-fixtures/notes.pdf`, 1 page, 1.3 KB) | 7.56s | 7.09s | 6.10s | failed (502 after retry, Google 503) in 4.38s | 7.52s | **7.07s** over 4 successful requests |
| One photo (`test-fixtures/notes.png`, 900×1120, 42 KB) | 10.45s | 5.90s | 9.42s | 6.38s | 5.72s | **7.57s** over 5 successful requests |

Notes: the slow and failed requests were Google returning 503 "model is currently experiencing high demand", not local validation. These runs used the route's built-in 503 retry, which still ended in 503 for those two requests. The route now retries a busy 503 up to twice after 2 seconds. The PDF and PNG fixtures contain the same short photosynthesis notes; every successful reply had a summary, 5 questions, 4 options per question, a `correctIndex` from 0 to 3, and an explanation for each question.

## 3. Burst test (15 requests at once)

Command: `node test-burst.mjs`

```
Sending 15 requests to http://localhost:3000 at the same time (text notes only)...

All 15 requests finished in 7.21s.

Succeeded:     5
Rate limited:  10 (HTTP 429)
Other errors:  0
Fastest reply: 2.96s, slowest reply: 7.16s

Example error response (HTTP 429):
{"error":"The AI service is getting too many requests right now. Wait a few seconds and try again."}
```

The route retries a 429 once after 2 seconds before giving up, so the 10 rate-limited replies already include that retry. The error body is our own friendly message; the key and Google's raw reply never reach the client.

## 4. Key and network check

- The Gemini API key was accepted from this network on December 17, 2026. A direct check returned HTTP 200 for `gemini-4-hydrogen` (3.82s) and `gemini-3.5-flash-lite` (2.45s) before the app tests.
- End-to-end through `POST /api/quiz`, the same key produced valid quizzes for text, the PDF, and the PNG. The final check was a text request: HTTP 200 in 5.70s, summary present, 5 questions, 4 options each, correct answers spread across positions (B, A, C, C, C), and an explanation for each.
- Validation checks (no Gemini call, so no quota spent) all returned HTTP 400 with the expected messages: 6 files, a `.txt` file, a fake PDF with text inside, a `.docx`, 8001 characters of pasted notes, and an empty request.
- If the key is missing from the server, the route returns HTTP 500 with: "The server has no GEMINI_API_KEY. Add it to .env.local and restart the server."

Time to get a key (fresh account): ______
