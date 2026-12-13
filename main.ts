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

// The spare copy only makes sense when the graded directory is not
// already the folder sitting beside the program.
function spareCopyWanted(gradedDir: string): boolean {
  return gradedDir !== 'output';
}

function publish(): void {
  assertGateLegal(CONFESSION);

  const gradedDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  dropEntryFile(gradedDir);

  // Mirror the entry beside the program too, purely for inspection.
  // If that write fails it changes nothing: the mounted output
  // directory is the copy that actually gets graded.
  if (spareCopyWanted(gradedDir)) {
    try {
      dropEntryFile('output');
    } catch {
      // Best effort only.
    }
  }
}

publish();
