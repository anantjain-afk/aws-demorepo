import { randomUUID } from "node:crypto";

const VALID_PRIORITIES = new Set(["low", "medium", "high"]);

export function createTaskStore(initialTasks = []) {
  const tasks = new Map(initialTasks.map((task) => [task.id, { ...task }]));

  return {
    list() {
      return [...tasks.values()];
    },

    create(input) {
      const title = input.title?.trim();
      if (!title) {
        throw new Error("Title is required");
      }

      const priority = input.priority || "medium";
      if (!VALID_PRIORITIES.has(priority)) {
        throw new Error("Priority must be low, medium, or high");
      }

      const task = {
        id: randomUUID(),
        title,
        priority,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      tasks.set(task.id, task);
      return { ...task };
    },

    update(id, input) {
      const existing = tasks.get(id);
      if (!existing) {
        return null;
      }

      const updated = {
        ...existing,
        ...(typeof input.title === "string" ? { title: input.title.trim() } : {}),
        ...(typeof input.completed === "boolean"
          ? { completed: input.completed }
          : {}),
        ...(VALID_PRIORITIES.has(input.priority)
          ? { priority: input.priority }
          : {}),
      };
      tasks.set(id, updated);
      return { ...updated };
    },

    remove(id) {
      return tasks.delete(id);
    },
  };
}
