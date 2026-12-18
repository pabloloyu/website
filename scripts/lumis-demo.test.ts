// Run with tsx --test scripts/lumis-demo.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { alertTime, boxesAt, clips } from "../src/components/companies/lumisTracks";

test("Lumis alerts only after the sixth person has been visible for two seconds", () => {
  const { healthcare, factory } = clips;
  assert.equal(boxesAt(healthcare.tracks, 2.69).length, 5);
  assert.equal(boxesAt(healthcare.tracks, 2.7).length, 6);
  assert.equal(alertTime(healthcare, 6), 4.7);
  assert.equal(alertTime(factory, 6), 2);
  assert.equal(alertTime(healthcare, 7), null);
  assert.equal(alertTime(factory, 7), null);
});

test("Both sample videos keep the detections in frame and ordered by entry", () => {
  for (const { tracks, duration } of Object.values(clips)) {
    let lastArrival = 0;
    for (const track of tracks) {
      assert.ok(track[0][0] >= lastArrival);
      lastArrival = track[0][0];
      assert.ok(track[track.length - 1][0] >= duration);
    }
    for (let frame = 0; frame <= duration * 30; frame++) {
      for (const { box: [x, y, width, height] } of boxesAt(tracks, frame / 30)) {
        assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0);
        assert.ok(x + width <= 1.00001 && y + height <= 1.00001);
      }
    }
  }
});
