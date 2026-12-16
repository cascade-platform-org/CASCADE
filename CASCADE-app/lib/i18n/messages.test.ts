/**
 * The dictionaries side by side. `tsc` already fails when Italian lacks a key
 * English has; this catches what the type cannot: an empty string, a key only
 * Italian has, and a message that is text in one language and a function (or a
 * function of a different number of values) in the other.
 */

import { describe, expect, it as test } from "vitest";
import { en } from "./en";
import { it } from "./it";
import { initialLocale } from "./locale";

type Walked = { path: string; value: unknown };

function walk(node: unknown, path = ""): Walked[] {
  if (node !== null && typeof node === "object" && !Array.isArray(node)) {
    return Object.entries(node).flatMap(([k, v]) => walk(v, path ? `${path}.${k}` : k));
  }
  return [{ path, value: node }];
}

/** English keeps these texts in the Analysis Metric registry, so its table is
 *  empty; `lib/analysis-metric-text.test.ts` checks the Italian one instead. */
const ITALIAN_ONLY = ["analysis.metrics."];
const shared = (w: Walked) => !ITALIAN_ONLY.some((p) => w.path.startsWith(p));

const EN = new Map(walk(en).filter(shared).map((w) => [w.path, w.value]));
const IT = new Map(walk(it).filter(shared).map((w) => [w.path, w.value]));

describe("interface dictionaries", () => {
  test("Italian has exactly the keys English has", () => {
    expect([...IT.keys()].filter((k) => !EN.has(k))).toEqual([]);
    expect([...EN.keys()].filter((k) => !IT.has(k))).toEqual([]);
  });

  test("no message is an empty string", () => {
    const empty = [...EN, ...IT].filter(([, v]) => typeof v === "string" && v.trim() === "");
    expect(empty.map(([k]) => k)).toEqual([]);
  });

  test("a message has the same shape in both languages", () => {
    const mismatched = [...EN].filter(([k, v]) => {
      const other = IT.get(k);
      if (typeof v !== typeof other) return true;
      return typeof v === "function" && typeof other === "function" && v.length !== other.length;
    });
    expect(mismatched.map(([k]) => k)).toEqual([]);
  });
});

describe("initialLocale", () => {
  test("a remembered choice wins over the browser", () => {
    expect(initialLocale("it", ["en-US"])).toBe("it");
  });

  test("otherwise the first browser language the editor speaks", () => {
    expect(initialLocale(null, ["fr-FR", "it-IT", "en"])).toBe("it");
  });

  test("an unknown stored value is ignored, and English is the fallback", () => {
    expect(initialLocale("de", ["de-DE"])).toBe("en");
  });
});
