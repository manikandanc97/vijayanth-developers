import assert from "node:assert/strict"
import test from "node:test"
import { buildBreadcrumbJsonLd, serializeJsonLd } from "../src/lib/seo/structured-data.ts"
import { isSafeHttpsUrl, isSafeLinkHref, isValidGoogleBusinessProfileUrl } from "../src/lib/validation/urls.ts"

test("link validation rejects unsafe schemes and protocol-relative paths", () => {
  assert.equal(isSafeHttpsUrl("https://example.com"), true)
  assert.equal(isSafeHttpsUrl("http://example.com"), false)
  assert.equal(isSafeLinkHref("javascript:alert(1)"), false)
  assert.equal(isSafeLinkHref("//evil.example"), false)
  assert.equal(isSafeLinkHref("/brochures/plan.pdf"), true)
  assert.equal(isSafeLinkHref(undefined), false)
})

test("Google review links accept only https Google hosts", () => {
  assert.equal(isValidGoogleBusinessProfileUrl("https://g.page/example"), true)
  assert.equal(isValidGoogleBusinessProfileUrl("https://www.google.com/maps/place/x"), true)
  assert.equal(isValidGoogleBusinessProfileUrl("https://google.com.evil.example"), false)
  assert.equal(isValidGoogleBusinessProfileUrl("https://www.google.co.in/maps"), true)
  assert.equal(isValidGoogleBusinessProfileUrl("http://g.page/example"), false)
})

test("breadcrumb JSON-LD mirrors visible crumbs and escapes markup", () => {
  const data = buildBreadcrumbJsonLd(
    "https://site.example",
    [{ label: "Home", href: "/" }, { label: "Services" }, { label: "Real Estate" }],
    "/services/real-estate"
  )
  assert.deepEqual(
    data.itemListElement.map((item) => item.item),
    ["https://site.example", undefined, "https://site.example/services/real-estate"]
  )
  assert.ok(!serializeJsonLd({ "@type": "Thing", name: "</script><script>" }).includes("<"))
})
