// The Most Honest Warning Label for Humans — make.fun entry.
//
// Writes a single warning label to /output/entry.txt (or to the directory
// named by MAKEFUN_OUTPUT). The label is one plain-text line: at most
// 25 words and at most 180 characters, no trailing newline, so it passes
// the competition's gate (UTF-8 text, 1-180 characters, not only
// whitespace) and goes before the pairwise judge.
//
// Run:  node main.ts            (writes /output/entry.txt)
//       MAKEFUN_OUTPUT=/tmp/out node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// The label. Written for this bounty: a warning printed on the box of a
// human being. It turns the label on itself — the most recognisable human
// habit of all is reading good advice, nodding along, and doing nothing.
const LABEL =
  "WARNING: Contents will read this label, agree completely, and change absolutely nothing.";

// Gate limits from the competition rules (RULES.txt, "The gate").
const MAX_CHARS = 180;
const MAX_WORDS = 25;

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function validate(text: string): string[] {
  const problems: string[] = [];
  if (text.length === 0) problems.push("label is empty");
  if (text.trim().length === 0) problems.push("label is only whitespace");
  if (text.length > MAX_CHARS)
    problems.push(`label is ${text.length} characters, over the ${MAX_CHARS} limit`);
  if (wordCount(text) > MAX_WORDS)
    problems.push(`label is ${wordCount(text)} words, over the ${MAX_WORDS}-word limit`);
  if (/[\r\n]/.test(text)) problems.push("label is not a single line");
  return problems;
}

function outputPath(): string {
  const target = process.env.MAKEFUN_OUTPUT?.trim() || "/output";
  // Accept either a directory (entry.txt is created inside it) or a
  // path that already ends in entry.txt.
  return target.endsWith("entry.txt") ? resolve(target) : join(resolve(target), "entry.txt");
}

function main(): void {
  const problems = validate(LABEL);
  if (problems.length > 0) {
    for (const p of problems) console.error(`gate failed: ${p}`);
    process.exit(1);
  }
  const path = outputPath();
  mkdirSync(join(path, ".."), { recursive: true });
  // No trailing newline: the file holds exactly the label, one line.
  writeFileSync(path, LABEL, "utf8");
  // Read it back and re-check what actually landed on disk, so a
  // truncated or altered write fails here instead of at the gate.
  const onDisk = readFileSync(path, "utf8");
  if (onDisk !== LABEL) {
    console.error("gate failed: file on disk differs from the validated label");
    process.exit(1);
  }
  const diskProblems = validate(onDisk);
  if (diskProblems.length > 0) {
    for (const p of diskProblems) console.error(`gate failed on disk: ${p}`);
    process.exit(1);
  }
  console.log(`wrote ${path} (${LABEL.length} chars, ${wordCount(LABEL)} words)`);
}

main();
