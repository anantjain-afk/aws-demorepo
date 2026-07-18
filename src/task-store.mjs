import { PrismaClient } from "./generated/prisma/client.ts";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
const adapter = new PrismaBetterSqlite3({
  url: "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });
const VALID_PRIORITIES = new Set(["low", "medium", "high"]);
const PRIORITY_TO_ENUM = {
  low: "Low",
  medium: "Medium",
  high: "High",
};
const ENUM_TO_PRIORITY = {
  Low: "low",
  Medium: "medium",
  High: "high",
};

function toApiTask(task) {
  return {
    ...task,
    priority: ENUM_TO_PRIORITY[task.priority] ?? task.priority,
  };
}

export function createTaskStore(initialTasks = []) {
  // const tasks = new Map(initialTasks.map((task) => [task.id, { ...task }]));

  return {
    async clear() {
      await prisma.task.deleteMany();
    },

    async list() {
      const tasks = await prisma.task.findMany();
      return tasks.map(toApiTask);
    },

    async create(input) {
      const title = input.title?.trim();
      if (!title) {
        throw new Error("Title is required");
      }

      const priority = input.priority || "medium";
      if (!VALID_PRIORITIES.has(priority)) {
        throw new Error("Priority must be low, medium, or high");
      }

      const created = await prisma.task.create({
        data: {
          title,
          priority: PRIORITY_TO_ENUM[priority],
        },
      });

      return toApiTask(created);
    },

    async update(id, input) {
      const taskId = Number(id);
      if (!Number.isInteger(taskId)) {
        return null;
      }

      const existing = await prisma.task.findUnique({ where: { id: taskId } });
      if (!existing) {
        return null;
      }

      const data = {};
      if (typeof input.title === "string") {
        data.title = input.title.trim();
      }
      if (typeof input.completed === "boolean") {
        data.completed = input.completed;
      }
      if (VALID_PRIORITIES.has(input.priority)) {
        data.priority = PRIORITY_TO_ENUM[input.priority];
      }

      const updated = await prisma.task.update({
        where: { id: taskId },
        data,
      });

      return toApiTask(updated);
    },

    async remove(id) {
      const taskId = Number(id);
      if (!Number.isInteger(taskId)) {
        return false;
      }

      try {
        await prisma.task.delete({ where: { id: taskId } });
        return true;
      } catch {
        return false;
      }
    },
  };
}
