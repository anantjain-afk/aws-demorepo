import assert from "node:assert/strict";
import test from "node:test";

import { createTaskStore } from "../src/task-store.mjs";

test("creates and lists a task", async () => {
  const store = createTaskStore();
  await store.clear();
  const task = await store.create({ title: "Write docs", priority: "low" });

  assert.equal(task.title, "Write docs");
  assert.equal(task.completed, false);
  assert.deepEqual(await store.list(), [task]);
});

test("updates task completion", async () => {
  const store = createTaskStore();
  await store.clear();
  const task = await store.create({ title: "Test API" });
  const updated = await store.update(task.id, { completed: true });

  assert.equal(updated.completed, true);
});

test("rejects a task without a title", async () => {
  const store = createTaskStore();
  await store.clear();
  await assert.rejects(store.create({ title: "  " }), /Title is required/);
});
