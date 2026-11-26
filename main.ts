// Rename the Planet — u-motasimfuad-rename-the-planet-094b0369
// One line: Saturn renamed "Hoop Dreams", because after 4.5 billion years
// of collecting rings it still cannot decide which one to wear.
// Gate: 1-200 characters, single line, non-blank. Deterministic output.
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

// The entry is built from named parts so the name and the why stay
// visibly tied together: planet, new name, and the trait that earns it.
const PARTS = {
  planet: "Saturn",
  newName: "Hoop Dreams",
  why: "it spent 4.5 billion years collecting rings and still cannot decide which one to wear",
};

function buildEntry(): string {
  return `${PARTS.planet} is now ${PARTS.newName}, because ${PARTS.why}.`;
}

type GateReport = { characters: number; lines: number; sha256: string };

function validateEntry(text: string): GateReport {
  const characters = [...text].length;
  const lines = text.split("\n").length;
  if (characters < 1 || characters > 200) {
    throw new Error(`gate failed: ${characters} characters, need 1-200`);
  }
  if (text.trim().length === 0) {
    throw new Error("gate failed: entry is blank");
  }
  if (lines !== 1) {
    throw new Error("gate failed: entry must be a single line");
  }
  return {
    characters,
    lines,
    sha256: createHash("sha256").update(text, "utf8").digest("hex"),
  };
}

function verifyWritten(path: string, expected: string): string {
  const written = readFileSync(path, "utf8");
  if (written !== expected) {
    throw new Error("read-back mismatch: entry.txt differs from the entry");
  }
  return createHash("sha256").update(written, "utf8").digest("hex");
}

const ENTRY = buildEntry();
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");
const report = validateEntry(ENTRY);
const fileHash = verifyWritten(outPath, ENTRY);
if (fileHash !== report.sha256) {
  throw new Error("hash mismatch between entry and entry.txt");
}
console.log(
  `gate passes: ${report.characters} characters, ${report.lines} line, sha256 ${report.sha256}`,
);
