import test from "node:test";
import assert from "node:assert/strict";
import { brief, topics, goals, type Goal } from "../lib/finder";
import { types } from "../lib/catalog";
import { reminderDay, reminderFile } from "../lib/calendar";

test("each cover creates four specific questions for each goal", () => {
  for (const type of types)
    for (const [choice, question] of Object.entries(topics[type].choices)) {
      for (const goal of Object.keys(goals) as Goal[]) {
        const result = brief(type, choice, goal);
        assert.equal(result.questions.length, 4);
        assert.equal(result.questions[0], question);
        assert.equal(result.questions.at(-1), goals[goal]);
        assert.ok(result.text.includes(choice));
      }
    }
  assert.throws(() => brief("Health", "Car", "Renewal"));
});
test("calendar rolls back to today if necessary and validates input", () => {
  const now = "2026-12-22";
  assert.equal(reminderDay("2027-01-02", now, 7), "2026-12-26");
  assert.equal(reminderDay("2026-12-23", now, 7), now);
  for (const s of ["2026-11-01", "2027-02-31", "2027-01-01\r\nX:", ""])
    assert.equal(reminderDay(s, now, 7), null);
  const ics = reminderFile("2028-03-01", now, 1);
  assert.match(ics, /DTSTART;VALUE=DATE:20280229\r\nDTEND;VALUE=DATE:20280301/);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
});
