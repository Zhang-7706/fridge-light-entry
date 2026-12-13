// The fridge light is the only witness.
//
// A one-line confession, told from the light's point of view: the
// stolen dessert, the whispered excuse, the plan to frame the dog —
// and the small detail that ruins the plan. The line is assembled
// from three beats so each part of the joke stays readable on its
// own, then checked against the competition gate (1–160 characters,
// never blank) before anything is written to disk.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OPENING_BEAT =
  "3 a.m., last slice of your sister's tiramisu in hand, " +
  "whispering 'just evening it out'";
const PIVOT = ' — at breakfast you\'ll blame the dog, ';
const PUNCHLINE = 'who was asleep upstairs.';

const CONFESSION = OPENING_BEAT + PIVOT + PUNCHLINE;

const GATE = { minChars: 1, maxChars: 160 } as const;

function assertGateLegal(text: string): void {
  const tooShort = text.length < GATE.minChars;
  const tooLong = text.length > GATE.maxChars;
  const blank = text.trim().length === 0;
  if (tooShort || tooLong || blank) {
    throw new Error(
      `refusing to write ${text.length} characters; ` +
        `the gate wants ${GATE.minChars}-${GATE.maxChars} non-blank`,
    );
  }
}

function dropEntryFile(targetDir: string): void {
  mkdirSync(targetDir, { recursive: true });
  writeFileSync(join(targetDir, 'entry.txt'), CONFESSION, 'utf8');
}

function publish(): void {
  assertGateLegal(CONFESSION);

  const primaryDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  dropEntryFile(primaryDir);

  // Keep a spare copy next to the program as well, unless that is
  // already where the primary copy went. A failure here is harmless:
  // the mounted output directory is the one that gets graded.
  if (primaryDir !== 'output') {
    try {
      dropEntryFile('output');
    } catch {
      // Best effort only.
    }
  }
}

publish();
