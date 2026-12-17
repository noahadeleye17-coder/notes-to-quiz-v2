// Small test helper for Notes to Quiz. It talks to the local server, so every
// request spends Gemini quota. Keep that in mind before running it.
//
//   node test-burst.mjs
//       Fires 15 requests at the same moment (text notes only) and reports how
//       many succeeded, how many were rate limited, and what the error looked like.
//
//   node test-burst.mjs --timing
//       Sends 5 requests one at a time and prints each time and the average.
//
//   node test-burst.mjs --file test-fixtures/notes.pdf
//       Sends that file instead of the text notes. Works with --timing too.
//
// The dev server must be running first with GEMINI_API_KEY set in .env.local.
// To point at another address, set BASE_URL (default http://localhost:3000).

import { readFile } from "node:fs/promises";
import { basename, extname } from "node:path";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const BURST_COUNT = 15;
const TIMING_COUNT = 5;

const SAMPLE_NOTES = `
Photosynthesis is the process green plants use to turn light energy into chemical energy.
It happens mostly in the leaves, inside tiny structures called chloroplasts.
Chlorophyll, the green pigment in chloroplasts, absorbs light, mainly red and blue light.
The process has two stages. The light-dependent reactions happen in the thylakoid membranes:
water is split, oxygen is released, and energy is stored in ATP and NADPH.
The Calvin cycle happens in the stroma and does not need light directly.
There, carbon dioxide is fixed into sugar using the energy from ATP and NADPH.
The overall equation is 6 CO2 + 6 H2O + light -> C6H12O6 + 6 O2.
`.trim();

const MIME_BY_EXTENSION = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

const args = process.argv.slice(2);
const timing = args.includes("--timing");
const fileIndex = args.indexOf("--file");
const filePath = fileIndex !== -1 ? args[fileIndex + 1] : null;

if (fileIndex !== -1 && !filePath) {
  console.error("Missing path after --file.");
  process.exit(1);
}

async function buildForm() {
  const form = new FormData();
  if (filePath) {
    const bytes = await readFile(filePath);
    const type = MIME_BY_EXTENSION[extname(filePath).toLowerCase()];
    if (!type) {
      console.error(`Unsupported fixture type for ${filePath}. Use PDF, JPG, PNG, or WEBP.`);
      process.exit(1);
    }
    form.append("files", new Blob([bytes], { type }), basename(filePath));
  } else {
    form.append("notes", SAMPLE_NOTES);
  }
  return form;
}

async function ask() {
  const started = Date.now();
  try {
    const response = await fetch(`${BASE_URL}/api/quiz`, {
      method: "POST",
      body: await buildForm(),
    });
    const text = await response.text();
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
    return { status: response.status, ok: response.ok, body, ms: Date.now() - started };
  } catch (err) {
    return { status: 0, ok: false, body: { error: err.message }, ms: Date.now() - started };
  }
}

function seconds(ms) {
  return `${(ms / 1000).toFixed(2)}s`;
}

async function runTiming() {
  const what = filePath ? `one file (${filePath})` : "text notes only";
  console.log(`Sending ${TIMING_COUNT} requests one at a time to ${BASE_URL} with ${what}...\n`);

  const times = [];
  for (let i = 1; i <= TIMING_COUNT; i++) {
    const reply = await ask();
    if (reply.ok) {
      times.push(reply.ms);
      console.log(`Request ${i}: ${seconds(reply.ms)}`);
    } else {
      console.log(
        `Request ${i}: failed with HTTP ${reply.status} in ${seconds(reply.ms)} - ${JSON.stringify(reply.body)}`,
      );
    }
  }

  if (times.length === 0) {
    console.log("\nNo request succeeded, so there is no average to report.");
    return;
  }
  const average = times.reduce((sum, ms) => sum + ms, 0) / times.length;
  console.log(`\nAverage: ${seconds(average)} over ${times.length} successful request(s).`);
}

async function runBurst() {
  const what = filePath ? `one file (${filePath})` : "text notes only";
  console.log(`Sending ${BURST_COUNT} requests to ${BASE_URL} at the same time (${what})...\n`);

  const started = Date.now();
  const replies = await Promise.all(Array.from({ length: BURST_COUNT }, () => ask()));
  const wall = Date.now() - started;

  const succeeded = replies.filter((reply) => reply.ok);
  const rateLimited = replies.filter((reply) => reply.status === 429);
  const otherErrors = replies.filter((reply) => !reply.ok && reply.status !== 429);
  const times = replies.map((reply) => reply.ms);

  console.log(`All ${BURST_COUNT} requests finished in ${seconds(wall)}.\n`);
  console.log(`Succeeded:     ${succeeded.length}`);
  console.log(`Rate limited:  ${rateLimited.length} (HTTP 429)`);
  console.log(`Other errors:  ${otherErrors.length}`);
  if (otherErrors.length > 0) {
    const counts = new Map();
    for (const reply of otherErrors) {
      const key = reply.status === 0 ? "network error" : `HTTP ${reply.status}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    console.log(`Other details: ${[...counts].map(([key, n]) => `${key} x${n}`).join(", ")}`);
  }
  console.log(`Fastest reply: ${seconds(Math.min(...times))}, slowest reply: ${seconds(Math.max(...times))}`);

  const example = rateLimited[0] || otherErrors[0];
  if (example) {
    const label = example.status === 429 ? "HTTP 429" : example.status === 0 ? "network error" : `HTTP ${example.status}`;
    console.log(`\nExample error response (${label}):`);
    console.log(typeof example.body === "string" ? example.body : JSON.stringify(example.body));
  }
}

if (timing) await runTiming();
else await runBurst();
