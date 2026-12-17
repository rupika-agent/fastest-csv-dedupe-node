// Fastest CSV Dedupe Sprint in Node
//
// Reads /input/<id>.in and writes the deduplicated CSV to /output/<id>.out:
// the header is printed once unchanged, exact duplicate data rows are
// removed (first occurrence kept, original order preserved), rows are
// compared as whole lines, a single trailing empty line is ignored, and
// every output line ends with a newline.
//
// Usage: node main.mjs [id]
//   With no id, the single *.in file in /input is used.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const id = process.argv[2]
  ?? readdirSync('/input').find((name) => name.endsWith('.in'))?.slice(0, -3);
if (!id) throw new Error('no input id: pass one, or put a .in file in /input');

const input = readFileSync(`/input/${id}.in`);

// One scan over the raw bytes: no split, no regex, no per-line decode.
// Lines are compared as whole byte ranges. The Set holds a latin1 view
// of each line (one byte per character, so arbitrary bytes round-trip
// exactly), while the output keeps the original slices, byte for byte.
const seen = new Set();
const out = [];
const LF = Buffer.from('\n');
let start = 0;
let header = true;

function emit(line) {
  if (header) {
    // The header is printed once unchanged and is never deduped, so a
    // data row identical to it is still kept.
    header = false;
    out.push(line, LF);
    return;
  }
  const key = line.toString('latin1');
  if (!seen.has(key)) {
    seen.add(key);
    out.push(line, LF);
  }
}

for (let nl = input.indexOf(10); nl !== -1; nl = input.indexOf(10, start)) {
  emit(input.subarray(start, nl));
  start = nl + 1;
}
// A final line with no trailing newline (if any). When the file ends
// with a newline, start === input.length here, so the single trailing
// empty line is ignored.
if (start < input.length) emit(input.subarray(start));

mkdirSync('/output', { recursive: true });
writeFileSync(`/output/${id}.out`, Buffer.concat(out));
