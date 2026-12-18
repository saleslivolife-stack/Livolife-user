// Run: node --test src/lib
import { test } from "node:test";
import assert from "node:assert/strict";
import { productHref } from "./utils.ts";

test("product links survive names with % ( ) and other symbols", () => {
  const id = "6b24b6a2f1ace6001aa76360";
  for (const name of [
    "Mom Soul 99% Pure Water Baby Wipes (72 Wipes)",
    "Thumb Spica Splint – Stripes & Checks NEOLIFE",
    "Cockup Splint Universal – Stripes &  Checks NEOLIFE",
    "Gauze 10%20 Pack",
    "100%",
    "a%2Fb/c?d#e",
    "Crème Bandage ½ inch",
    "  ---  ",
    "",
    null,
    undefined,
  ]) {
    const href = productHref(id, name);
    assert.doesNotThrow(() => decodeURIComponent(href), href); // the original crash
    assert.equal(href.split("/")[3], id, href); // page reads the id from slug[0]
    assert.match(href, /^\/shop\/product\/[a-f0-9]+\/[A-Za-z0-9-]*$/, href);
  }
  assert.equal(
    productHref(id, "Mom Soul 99% Pure Water Baby Wipes (72 Wipes)"),
    `/shop/product/${id}/Mom-Soul-99-Pure-Water-Baby-Wipes-72-Wipes`
  );
  // literal "%20" / "%2F" must not reappear as an escape in the link
  assert.equal(productHref(id, "Gauze 10%20 Pack"), `/shop/product/${id}/Gauze-10-20-Pack`);
  assert.equal(productHref(id, "a%2Fb/c?d#e"), `/shop/product/${id}/a-2Fb-c-d-e`);
  // nothing usable in the name: still a valid link to the id
  assert.equal(productHref(id, "  ---  "), `/shop/product/${id}/`);
  assert.equal(productHref(id, null), `/shop/product/${id}/`);
  // legacy numeric ids (static data) keep working
  assert.equal(productHref(42, "Ankle Grip"), "/shop/product/42/Ankle-Grip");
});
