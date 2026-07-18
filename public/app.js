const form = document.querySelector("#task-form");
const list = document.querySelector("#task-list");
const status = document.querySelector("#status");
const clearCompleted = document.querySelector("#clear-completed");

let tasks = [];

async function api(path, options) {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const result = await response.json();
    throw new Error(result.error || "Request failed");
  }

  return response.status === 204 ? null : response.json();
}

function render() {
  list.replaceChildren(
    ...tasks.map((task) => {
      const item = document.createElement("li");
      item.className = `task priority-${task.priority}`;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.completed;
      checkbox.setAttribute("aria-label", `Mark ${task.title} complete`);
      checkbox.addEventListener("change", async () => {
        const updated = await api(`/api/tasks/${task.id}`, {
          method: "PATCH",
          body: JSON.stringify({ completed: checkbox.checked }),
        });
        tasks = tasks.map((candidate) =>
          candidate.id === updated.id ? updated : candidate,
        );
        render();
      });

      const title = document.createElement("span");
      title.textContent = task.title;
      if (task.completed) title.className = "completed";

      const priority = document.createElement("span");
      priority.className = "badge";
      priority.textContent = task.priority;

      const remove = document.createElement("button");
      remove.className = "danger";
      remove.textContent = "Delete";
      remove.addEventListener("click", async () => {
        await api(`/api/tasks/${task.id}`, { method: "DELETE" });
        tasks = tasks.filter((candidate) => candidate.id !== task.id);
        render();
      });

      item.append(checkbox, title, priority, remove);
      return item;
    }),
  );

  status.textContent = tasks.length === 0 ? "No tasks yet." : "";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(form);

  try {
    const task = await api("/api/tasks", {
      method: "POST",
      body: JSON.stringify({
        title: data.get("title"),
        priority: data.get("priority"),
      }),
    });
    tasks.push(task);
    form.reset();
    render();
  } catch (error) {
    status.textContent = error.message;
  }
});

clearCompleted.addEventListener("click", async () => {
  const completed = tasks.filter((task) => task.completed);
  await Promise.all(
    completed.map((task) =>
      api(`/api/tasks/${task.id}`, { method: "DELETE" }),
    ),
  );
  tasks = tasks.filter((task) => !task.completed);
  render();
});

try {
  tasks = await api("/api/tasks");
  render();
} catch (error) {
  status.textContent = error.message;
}
