import test from "node:test";
import assert from "node:assert/strict";
import { quests, scoreChallenge } from "../src/data/quests.ts";

test("Every quest has three challenges, a badge and a maximum of 90 XP", () => {
  for (const quest of Object.values(quests)) {
    assert.equal(quest.steps.length,3);
    assert.ok(quest.badge);
    assert.equal(quest.steps.reduce((sum,c)=>sum+scoreChallenge(c,c.ok),0),90);
  }
});
test("Multiple choice and ordered challenges award partial XP correctly", () => {
  assert.equal(scoreChallenge(quests.pm.steps[0],[0,1,4]),20);
  assert.equal(scoreChallenge(quests.pm.steps[1],[1,0,2]),10);
  assert.equal(scoreChallenge(quests.se.steps[0],[0]),0);
});
