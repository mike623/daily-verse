// Run: node worker/test_range.mjs
import assert from "node:assert/strict";
import { parseRange } from "./src/index.js";

assert.equal(parseRange(null, 100), null);
assert.deepEqual(parseRange("bytes=0-1", 100), { offset: 0, length: 2 });
assert.deepEqual(parseRange("bytes=90-", 100), { offset: 90, length: 10 });
assert.deepEqual(parseRange("bytes=-10", 100), { offset: 90, length: 10 });
assert.deepEqual(parseRange("bytes=50-500", 100), { offset: 50, length: 50 });
assert.equal(parseRange("bytes=100-", 100), "invalid");
assert.equal(parseRange("bytes=5-2", 100), "invalid");
assert.equal(parseRange("bytes=0-1,5-6", 100), null); // multi-range: serve whole file
console.log("range ok");
