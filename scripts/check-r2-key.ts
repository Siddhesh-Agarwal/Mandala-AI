import assert from "node:assert/strict";
import { r2KeyFromUrl } from "../src/lib/r2-key.ts";

assert.equal(
  r2KeyFromUrl(
    "https://pub-c85aef26888243298d5f48ab9e3a8d8b.r2.dev/legacy-key",
  ),
  "legacy-key",
);
assert.equal(r2KeyFromUrl("/media/new-key"), "new-key");
console.log("R2_KEY_OK");
