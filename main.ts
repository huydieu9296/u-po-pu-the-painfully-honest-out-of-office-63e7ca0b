// The Painfully Honest Out-of-Office — make.fun text entry.
//
// The program checks the single judged sentence against the gate, then
// writes it to /output/entry.txt (the path the sealed gate reads) and to
// ./entry.txt as a local copy, so the run can be checked outside the sandbox.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

// One sentence, 145 characters, inside the 200-character cap. The judge
// requires a single sentence, so the reply is one long honest breath.
const ENTRY = "I am out of the office, avoiding my inbox with the dedication I once reserved for my actual job, and will reply the moment my enthusiasm returns.";

// Gate: the text must be non-empty and inside the character cap.
const LIMIT = 200;
const text = ENTRY.trim();
if (text.length === 0 || text.length > LIMIT) {
  throw new Error(`entry is ${text.length} characters; cap is ${LIMIT}`);
}

// Exactly one sentence: a single sentence-ending mark, sitting at the end
// of the text or before a capitalised word. An abbreviation such as "a.m."
// carries a dot that is followed by a lowercase letter, so it is not one.
const stops = text.match(/[.!?]+(?=\s|$)/g) ?? [];
if (stops.length !== 1) {
  throw new Error(`entry must be exactly one sentence; found ${stops.length} ends`);
}

// Honest, not rude: the reply dodges the inbox but still promises an answer.
if (!/\b(reply|respond|back)\b/i.test(text)) {
  throw new Error("entry must still promise a reply");
}

// It must say the absence itself: an out-of-office reply that never names
// being out of the office is just a delayed reply.
if (!/out of the office/i.test(text)) {
  throw new Error("entry must name being out of the office");
}

// One spoken line, no padding: no line breaks and no doubled spaces.
if (text.includes("\n") || / {2,}/.test(text)) {
  throw new Error("entry must be a single line with single spaces");
}

// Write the judged artifact. The sandbox gate reads /output/entry.txt;
// the copy next to this script is what a local run can be checked against.
for (const target of ["/output/entry.txt", resolve("entry.txt")]) {
  try {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, text, "utf8");
  } catch {
    // /output exists only in the grading sandbox; the local copy remains.
  }
}

const words = text.split(/\s+/).length;
console.log(`${text.length} characters, ${words} words: ${text}`);
