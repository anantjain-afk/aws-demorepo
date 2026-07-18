import assert from "node:assert/strict";
import test from "node:test";

import { createTaskStore } from "../src/task-store.mjs";

test("creates and lists a task", () => {
  const store = createTaskStore();
  const task = store.create({ title: "Write docs", priority: "low" });

  assert.equal(task.title, "Write docs");
  assert.equal(task.completed, false);
  assert.deepEqual(store.list(), [task]);
});

test("updates task completion", () => {
  const store = createTaskStore();
  const task = store.create({ title: "Test API" });
  const updated = store.update(task.id, { completed: true });

  assert.equal(updated.completed, true);
});

test("rejects a task without a title", () => {
  const store = createTaskStore();
  assert.throws(() => store.create({ title: "  " }), /Title is required/);
});
