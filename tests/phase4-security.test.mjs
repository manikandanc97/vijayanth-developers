import assert from "node:assert/strict"
import test from "node:test"
import {
  constantTimeDigestEqual,
  hashAdminPassword,
  resolveEnvAdminCredentials,
  verifyAdminPasswordHash,
} from "../src/lib/admin/password.ts"
import { extractClientIp, isSameOriginRequest, readJsonBodyWithLimit } from "../src/lib/security/request.ts"
import { createSessionToken, verifySessionToken } from "../src/lib/admin/session-token.ts"
import { isHoneypotTriggered, validateContactEnquiry } from "../src/lib/validation/contact.ts"
import { isGoogleMapsEmbedUrl } from "../src/lib/validation/urls.ts"
import { moveItem } from "../src/lib/utils.ts"

test("session tokens round-trip, reject tampered signatures, and reject malformed values", async () => {
  const token = await createSessionToken("admin-user")
  const verified = await verifySessionToken(token)
  assert.deepEqual(verified, { sub: "admin-user" })

  const [payload, signature] = token.split(".")
  const tamperedSig = `${signature.slice(0, -1)}${signature.endsWith("A") ? "B" : "A"}`
  assert.equal(await verifySessionToken(`${payload}.${tamperedSig}`), null)
  assert.equal(await verifySessionToken("not-a-valid-token"), null)
  assert.equal(await verifySessionToken(`${payload}.${signature}.extra`), null)
  assert.equal(await verifySessionToken(undefined), null)
})

test("expired session tokens are rejected", async () => {
  const realNow = Date.now
  try {
    Date.now = () => 1_700_000_000_000
    const token = await createSessionToken("admin-user")
    // Advance past the 8-hour token TTL
    Date.now = () => 1_700_000_000_000 + 9 * 60 * 60 * 1000
    assert.equal(await verifySessionToken(token), null)
  } finally {
    Date.now = realNow
  }
})

test("password hashing uses scrypt salt:hash and constant-time verification", () => {
  const hash = hashAdminPassword("Str0ng!Pass#2026")
  assert.match(hash, /^[0-9a-f]{32}:[0-9a-f]{128}$/)
  assert.equal(verifyAdminPasswordHash("Str0ng!Pass#2026", hash), true)
  assert.equal(verifyAdminPasswordHash("wrong-password", hash), false)
  assert.equal(verifyAdminPasswordHash("Str0ng!Pass#2026", "bad-format"), false)
  assert.equal(constantTimeDigestEqual("same", "same"), true)
  assert.equal(constantTimeDigestEqual("same", "diff"), false)
})

test("demo admin credentials fallback is disabled in production", () => {
  assert.equal(resolveEnvAdminCredentials({ NODE_ENV: "production" }), null)
  assert.equal(resolveEnvAdminCredentials({ NODE_ENV: "production", ADMIN_USERNAME: "only-user" }), null)
  assert.deepEqual(
    resolveEnvAdminCredentials({
      NODE_ENV: "production",
      ADMIN_USERNAME: "owner",
      ADMIN_PASSWORD: "secret-password",
    }),
    { username: "owner", password: "secret-password" }
  )
  assert.deepEqual(resolveEnvAdminCredentials({ NODE_ENV: "development" }), {
    username: "admin",
    password: "admin@123",
  })
})

test("isSameOriginRequest enforces Origin host and Sec-Fetch-Site on writes", () => {
  assert.equal(
    isSameOriginRequest(
      new Request("https://vijayanth.example/api/admin/blogs", {
        method: "POST",
        headers: { host: "vijayanth.example", origin: "https://vijayanth.example" },
      })
    ),
    true
  )
  assert.equal(
    isSameOriginRequest(
      new Request("https://vijayanth.example/api/admin/blogs", {
        method: "POST",
        headers: { host: "vijayanth.example", origin: "https://evil.example" },
      })
    ),
    false
  )
  assert.equal(
    isSameOriginRequest(
      new Request("https://vijayanth.example/api/admin/blogs", {
        method: "POST",
        headers: { host: "vijayanth.example", "sec-fetch-site": "cross-site" },
      })
    ),
    false
  )
  assert.equal(
    isSameOriginRequest(
      new Request("https://vijayanth.example/api/admin/blogs", {
        method: "GET",
        headers: { host: "vijayanth.example", "sec-fetch-site": "cross-site" },
      })
    ),
    true
  )
})

test("extractClientIp prefers x-real-ip and uses last x-forwarded-for entry", () => {
  assert.equal(
    extractClientIp(
      new Request("https://vijayanth.example", {
        headers: { "x-real-ip": "203.0.113.5", "x-forwarded-for": "198.51.100.1, 198.51.100.2" },
      })
    ),
    "203.0.113.5"
  )
  assert.equal(
    extractClientIp(
      new Request("https://vijayanth.example", {
        headers: { "x-forwarded-for": "spoofed, 198.51.100.99" },
      })
    ),
    "198.51.100.99"
  )
  assert.equal(extractClientIp(new Request("https://vijayanth.example")), "local")
})

test("contact enquiry validation enforces bounds, email, phone, and honeypot", () => {
  const valid = validateContactEnquiry({
    fullName: "Aarav Kumar",
    phone: "+91 98765 43210",
    email: "aarav@example.com",
    service: "residential-construction",
    project: "oakwood-villas",
    message: "Interested in learning more about the plot layout.",
  })
  assert.equal(valid.ok, true)

  assert.equal(
    validateContactEnquiry({
      fullName: "A",
      phone: "+91 98765 43210",
      email: "aarav@example.com",
      service: "residential",
      message: "Valid message text here.",
    }).ok,
    false
  )
  assert.equal(
    validateContactEnquiry({
      fullName: "Aarav Kumar",
      phone: "123",
      email: "not-an-email",
      service: "residential",
      message: "Valid message text here.",
    }).ok,
    false
  )
  assert.equal(
    validateContactEnquiry({
      fullName: "Aarav Kumar",
      phone: "+91 98765 43210",
      email: "aarav@example.com",
      service: "residential",
      message: "short",
    }).ok,
    false
  )
  assert.equal(isHoneypotTriggered({ website: "https://spam.example" }), true)
  assert.equal(isHoneypotTriggered({ website: "   " }), false)
})

test("moveItem reorders immutably and guards out-of-bounds indices", () => {
  const original = ["a", "b", "c", "d"]
  assert.deepEqual(moveItem(original, 0, 2), ["b", "c", "a", "d"])
  assert.deepEqual(moveItem(original, 3, 1), ["a", "d", "b", "c"])
  assert.deepEqual(original, ["a", "b", "c", "d"])

  assert.deepEqual(moveItem(original, -1, 2), original)
  assert.deepEqual(moveItem(original, 0, 99), original)
  assert.deepEqual(moveItem(original, 1, 1), original)
  assert.notEqual(moveItem(original, 0, 99), original)
})

test("readJsonBodyWithLimit parses small JSON and rejects oversized or malformed bodies", async () => {
  const post = (body, headers = {}) =>
    new Request("https://example.com/api", { method: "POST", body, headers })

  assert.deepEqual(await readJsonBodyWithLimit(post('{"a":1}'), 64), { ok: true, value: { a: 1 } })

  const oversized = await readJsonBodyWithLimit(post(JSON.stringify({ x: "y".repeat(200) })), 64)
  assert.equal(oversized.ok, false)
  assert.equal(oversized.status, 413)

  const declaredTooLarge = await readJsonBodyWithLimit(post("{}", { "content-length": "999999" }), 64)
  assert.equal(declaredTooLarge.status, 413)

  const malformed = await readJsonBodyWithLimit(post("{not json"), 64)
  assert.equal(malformed.ok, false)
  assert.equal(malformed.status, 400)

  const empty = await readJsonBodyWithLimit(new Request("https://example.com/api", { method: "POST" }), 64)
  assert.equal(empty.status, 400)
})

test("map embeds accept only https Google Maps embed URLs allowed by the CSP", () => {
  assert.equal(isGoogleMapsEmbedUrl("https://www.google.com/maps/embed?pb=!1m18"), true)
  assert.equal(isGoogleMapsEmbedUrl("https://maps.google.com/maps/embed?pb=x"), true)
  assert.equal(isGoogleMapsEmbedUrl("http://www.google.com/maps/embed?pb=x"), false)
  assert.equal(isGoogleMapsEmbedUrl("https://www.google.com/search?q=maps"), false)
  assert.equal(isGoogleMapsEmbedUrl("https://www.google.com.evil.example/maps/embed"), false)
  assert.equal(isGoogleMapsEmbedUrl("https://evil.example/maps/embed?www.google.com"), false)
  assert.equal(isGoogleMapsEmbedUrl(undefined), false)
})
