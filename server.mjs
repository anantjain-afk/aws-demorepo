import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createTaskStore } from "./src/task-store.mjs";

const root = fileURLToPath(new URL(".", import.meta.url));
const publicDirectory = join(root, "public");
const store = createTaskStore();

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

function sendJson(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

async function serveStatic(pathname, response) {
  const relativePath = pathname === "/" ? "index.html" : pathname.slice(1);
  const filePath = join(publicDirectory, relativePath);

  try {
    const body = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type":
        contentTypes[extname(filePath)] ?? "application/octet-stream",
    });
    response.end(body);
  } catch {
    sendJson(response, 404, { error: "Not found" });
  }
}

export function createApp() {
  return createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");

    try {
      if (url.pathname === "/api/tasks" && request.method === "GET") {
        return sendJson(response, 200, await store.list());
      }

      if (url.pathname === "/api/tasks" && request.method === "POST") {
        const input = await readJson(request);
        return sendJson(response, 201, await store.create(input));
      }

      const taskMatch = url.pathname.match(/^\/api\/tasks\/([^/]+)$/);
      if (taskMatch && request.method === "PATCH") {
        const input = await readJson(request);
        const task = await store.update(taskMatch[1], input);
        return task
          ? sendJson(response, 200, task)
          : sendJson(response, 404, { error: "Task not found" });
      }

      if (taskMatch && request.method === "DELETE") {
        return (await store.remove(taskMatch[1]))
          ? sendJson(response, 204, null)
          : sendJson(response, 404, { error: "Task not found" });
      }

      return serveStatic(url.pathname, response);
    } catch (error) {
      return sendJson(response, 400, { error: error.message });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  createApp().listen(port, () => {
    console.log(`TaskBoard is running at http://localhost:${port}`);
  });
}
