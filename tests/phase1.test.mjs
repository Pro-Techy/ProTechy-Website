import test from "node:test";
import assert from "node:assert/strict";
import {
  bids,
  schedule,
  pricing,
  divisions,
  programmes,
} from "../src/data/programmes.ts";
import { matches, traits, questions } from "../src/data/careers.ts";

test("Bid floor includes 80% and bids stay within list price", () => {
  assert.deepEqual(bids(10000, 79), []);
  assert.equal(bids(10000, 80)[0].bid, 8000);
  assert.ok(bids(10000, 100).every((b) => b.bid <= 10000));
});
test("Payments sum to the exact agreed amount", () => {
  for (const parts of pricing.instalments) {
    const amounts = schedule(10001, parts);
    assert.equal(amounts.length, parts);
    assert.equal(
      amounts.reduce((a, b) => a + b),
      10001,
    );
  }
});
test("All learning divisions offer both formats and Consult has no products", () => {
  for (const { slug } of divisions) {
    const items = programmes.filter((p) => p.slug === slug);
    if (slug === "consult") assert.equal(items.length, 0);
    else
      for (const bundle of [true, false])
        assert.ok(items.some((p) => p.bundle === bundle));
  }
});
test("Every trait has a complete set of career matches", () => {
  assert.equal(questions.length, 6);
  assert.equal(traits.length, 5);
  for (const q of questions) assert.equal(q.length, traits.length + 1);
  traits.forEach((_, i) => {
    const results = matches(traits.map((_, j) => (i === j ? 6 : 0)));
    assert.equal(results.length, 3);
    assert.equal(results[0].match, 100);
    assert.ok(results[2].match > 0);
  });
});

test("The demo catalogue has unique stable IDs and valid prices, durations and age ranges", () => {
  assert.equal(new Set(programmes.map(p => p.id)).size, programmes.length);
  assert.equal(programmes.length, 46);
  for (const p of programmes) {
    assert.ok(p.id.startsWith(p.slug+"-"));
    assert.ok(p.price > 0);
    assert.ok(p.duration);
    assert.ok(p.min <= p.max);
    assert.ok(divisions.some(d=>d.slug===p.slug));
  }
  const pm=programmes.filter(p=>p.title==="Product Management");
  assert.equal(pm.length,2);
  assert.notEqual(pm[0].id,pm[1].id);
});
