// One Line to Your Past Self Before That Trade — entry program.
// Writes exactly one line to /output/entry.txt: a warning to the past
// self moments before opening a 20x leveraged long at 2 a.m. — the trade
// that gets liquidated 40 minutes later.
//
// The text below is an original line, written for this entry.
// It is deterministic: the same entry is produced on every run.
// No network, no files read outside this repository.
//
// Why this line: it names one specific trade (a 20x long, opened at
// 2 a.m.), gives the past self a fact from the future that no chart
// could (liquidated in 40 minutes), and ends with the one action that
// saves the money (close the app, keep the $800). Specific, brutal,
// and addressed straight at the person about to tap "buy".
const LINE =
  "That 20x long you're about to open at 2 a.m. gets liquidated in 40 minutes — close the app, go to sleep, and keep the $800.";

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The gate limits from RULES.txt: the whole entry must be 1-280
// UTF-8 characters, exactly one line, and not only whitespace.
// Kept as named constants so buildEntry and validate_entry share
// one source of truth instead of duplicated literals.
const MIN_CHARS = 1;
const MAX_CHARS = 280;

// The gate, checked locally before writing: the whole entry must be
// 1-280 UTF-8 characters, exactly one line, and not only whitespace.
function buildEntry(line: string): string {
  const chars = [...line];
  if (chars.length < MIN_CHARS || chars.length > MAX_CHARS) {
    throw new Error(
      `entry is ${chars.length} characters, outside ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (line.split("\n").length !== 1) {
    throw new Error(`entry must be exactly one line, got ${line.split("\n").length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  return line;
}

// Independent second-pass validation of the finished entry string,
// separate from buildEntry: re-checks every gate condition on the
// assembled text right before it is written out.
function validate_entry(entry: string): void {
  const chars = [...entry];
  if (chars.length < MIN_CHARS || chars.length > MAX_CHARS) {
    throw new Error(
      `entry is ${chars.length} characters, outside ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (entry.split("\n").length !== 1) {
    throw new Error("entry must be exactly one line");
  }
  if (entry.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  // The entry must be a single printable line: reject any control
  // character (U+0000-U+001F, U+007F). Newlines are already rejected
  // above; this catches tabs, NULs and other invisible characters.
  if (/[\u0000-\u001F\u007F]/.test(entry)) {
    throw new Error("entry contains a control character");
  }
  // Valid UTF-8: a round-trip through TextEncoder/TextDecoder must
  // reproduce the string byte-for-byte, or the text is not clean UTF-8.
  const bytes = new TextEncoder().encode(entry);
  if (new TextDecoder("utf-8", { fatal: true }).decode(bytes) !== entry) {
    throw new Error("entry is not valid UTF-8");
  }
}

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const entry = buildEntry(LINE);
validate_entry(entry);
writeFileSync(join(outDir, "entry.txt"), entry, "utf8");
