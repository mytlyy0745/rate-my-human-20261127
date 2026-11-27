// Rate My Human: The One-Line Review
// Reads the review line from entry.txt next to this script, checks it
// against the competition gate (one line, 1-200 Unicode code points,
// not only whitespace), then copies it byte-for-byte to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output) and re-reads the
// result to prove the copy is identical.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 200;
const SOURCE_NAME = "entry.txt";

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

function main() {
  const here = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(here, SOURCE_NAME);

  let raw;
  try {
    raw = readFileSync(sourcePath);
  } catch (err) {
    fail(`cannot read ${sourcePath}: ${err.message}`);
  }

  // Decode strictly: unlike Buffer.toString, a fatal TextDecoder refuses
  // invalid UTF-8 instead of silently replacing bad bytes with U+FFFD.
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(raw);
  } catch {
    fail("entry.txt is not valid UTF-8");
  }

  // Gate: exactly one line — no line breaks anywhere in the text.
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line with no line breaks");
  }

  // Gate: 1 to 200 Unicode code points, and not only whitespace.
  const length = [...text].length;
  if (length < 1 || length > MAX_CHARS) {
    fail(`entry is ${length} characters, must be 1-${MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    fail("entry must not be only whitespace");
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const outPath = join(outDir, SOURCE_NAME);

  try {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(outPath, raw);
  } catch (err) {
    fail(`cannot write ${outPath}: ${err.message}`);
  }

  // Read the copy back and confirm it matches byte for byte.
  let written;
  try {
    written = readFileSync(outPath);
  } catch (err) {
    fail(`cannot read back ${outPath}: ${err.message}`);
  }
  if (!written.equals(raw)) {
    fail(`${outPath} differs from ${sourcePath} after writing`);
  }

  console.log(`wrote ${written.length} bytes (${length} characters) to ${outPath}`);
}

main();
