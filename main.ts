import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";

// The winning one-sentence office joke (77 characters, ASCII, one sentence).
const JOKE =
  "I watered the office plant once and now HR lists me as its emergency contact.";

function fail(message: string): never {
  throw new Error(message);
}

function validate(joke: string): void {
  // Gate: UTF-8 text of 1 to 199 characters, not only white space.
  const byteLength = Buffer.byteLength(joke, "utf8");
  if (byteLength < 1 || byteLength > 199) {
    fail(`joke must be 1-199 bytes, got ${byteLength}`);
  }
  if (joke.length < 1 || joke.length > 199) {
    fail(`joke must be 1-199 characters, got ${joke.length}`);
  }
  if (joke.trim().length === 0) {
    fail("joke must not be whitespace-only");
  }
  // Exactly one sentence: a single terminal period, no other sentence
  // terminators anywhere in the text.
  const terminators = joke.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !joke.endsWith(".")) {
    fail("joke must be exactly one sentence ending in a single period");
  }
  // ASCII only, no carriage returns, no embedded newlines.
  if (!/^[\x20-\x7E]+$/.test(joke)) {
    fail("joke must be ASCII printable characters only");
  }
  if (joke.includes("\r")) {
    fail("joke must not contain a carriage return");
  }
  if (joke.includes("\n")) {
    fail("joke must not contain a newline");
  }
  // No leading or trailing whitespace: the gate measures the raw text.
  if (joke !== joke.trim()) {
    fail("joke must not start or end with whitespace");
  }
}

function main(): void {
  validate(JOKE);

  mkdirSync("/output", { recursive: true });
  // Clear only the contents of /output, never the folder itself.
  for (const entry of readdirSync("/output")) {
    rmSync(`/output/${entry}`, { recursive: true, force: true });
  }
  writeFileSync("/output/entry.txt", JOKE, "utf8");
  // Read back and verify the written bytes are exactly the joke.
  const written = readFileSync("/output/entry.txt");
  if (!written.equals(Buffer.from(JOKE, "utf8"))) {
    fail("written entry.txt does not match the joke byte for byte");
  }
}

main();
