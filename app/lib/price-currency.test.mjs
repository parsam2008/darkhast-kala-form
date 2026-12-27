import assert from "node:assert/strict";
import test from "node:test";
import { formatPriceRange } from "./price-currency.ts";

test("formats large Persian-digit amounts without losing precision", () => {
  assert.equal(
    formatPriceRange("۱۲۳۴۵۶۷۸۹۰۱۲۳۴۵۶۷۸۹۰۱۲۳۴۵۶۷۸۹۰"),
    "123,456,789,012,345,678,901,234,567,890",
  );
});

test("keeps non-numeric price descriptions unchanged", () => {
  assert.equal(formatPriceRange("توافقی"), "توافقی");
});
