// news-image-20261126 entry.
//
// The finished front page is entry.png next to this file. This program
// does nothing but place those exact bytes at
// $MAKEFUN_OUTPUT_DIR/entry.png (or /output/entry.png when the variable
// is unset). No rendering, no network, no randomness: running it twice
// produces byte-identical output.
//
// Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const sourcePath = new URL("./entry.png", import.meta.url).pathname;
const targetPath = join(outputDir, "entry.png");

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, targetPath);

// A short copy is a broken entry, so refuse to finish silently when the
// sizes disagree.
const sourceSize = statSync(sourcePath).size;
const targetSize = statSync(targetPath).size;
if (sourceSize !== targetSize) {
  throw new Error(
    `entry.png copy is incomplete (size): source is ${sourceSize} bytes but output is ${targetSize} bytes`
  );
}

// Same bytes, not just same length: hash both files and compare, so a
// same-size but corrupted copy is caught too. Each failure names the
// check that broke and the two values, so the log tells you what went
// wrong without re-running.
const digest = (bytes: Buffer) =>
  createHash("sha256").update(bytes).digest("hex");
const sourceHash = digest(readFileSync(sourcePath));
const targetHash = digest(readFileSync(targetPath));
if (sourceHash !== targetHash) {
  throw new Error(
    `entry.png copy is incomplete (sha256): source is ${sourceHash} but output is ${targetHash}`
  );
}

// make.fun collects the output as a different user, so leave the file
// world-readable (0644) instead of relying on the default umask.
chmodSync(targetPath, 0o644);

console.log(`wrote ${targetPath} (${targetSize} bytes, sha256 ${targetHash})`);
