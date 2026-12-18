import assert from "node:assert/strict"
import test from "node:test"
import {
  getRevealVisibilityThreshold,
  VIEWPORT_MOTION,
} from "../src/lib/motion.ts"

test("uses adaptive 15-25% viewport thresholds", () => {
  assert.equal(getRevealVisibilityThreshold(300, 900), 0.25)
  assert.equal(getRevealVisibilityThreshold(700, 900), 0.2)
  assert.equal(getRevealVisibilityThreshold(1_200, 900), 0.15)
})

test("caps thresholds for content too tall to reach 15%", () => {
  assert.ok(
    Math.abs(getRevealVisibilityThreshold(8_000, 900) - 0.09) <
      Number.EPSILON
  )
})

test("central viewport policy keeps the bottom activation inset", () => {
  assert.equal(VIEWPORT_MOTION.rootMargin, "0px 0px -10% 0px")
  assert.equal(VIEWPORT_MOTION.observerThresholds.at(-1), 0.25)
})
