# TaskBoard Demo

A deliberately small Node.js task board for demonstrating automated GitHub
issue triage with REPOWATCH. It uses only Node's standard library, so there are
no packages to install.

## Run locally

Requires Node.js 20 or newer.

```powershell
npm start
```

Open <http://localhost:3000>. Run the tests with:

```powershell
npm test
```

Task data is currently stored in memory. This is intentional and gives the
demo repository a realistic high-severity backend issue.

## API reference

Base URL: `http://localhost:3000`

All API endpoints return JSON.

### `GET /api/tasks`

- Request body: none
- Success response: `200 OK`

```json
[
	{
		"id": "uuid",
		"title": "Ship docs",
		"priority": "medium",
		"completed": false,
		"createdAt": "2026-07-18T10:00:00.000Z"
	}
]
```

- Common error response: `400 Bad Request`

```json
{ "error": "<message>" }
```

### `POST /api/tasks`

- Request body:

```json
{
	"title": "Ship docs",
	"priority": "medium"
}
```

- Success response: `201 Created`

```json
{
	"id": "uuid",
	"title": "Ship docs",
	"priority": "medium",
	"completed": false,
	"createdAt": "2026-07-18T10:00:00.000Z"
}
```

- Common error response: `400 Bad Request`

```json
{ "error": "Title is required" }
```

or

```json
{ "error": "Priority must be low, medium, or high" }
```

### `PATCH /api/tasks/:id`

- Request body (any subset of fields):

```json
{
	"title": "Ship docs today",
	"priority": "high",
	"completed": true
}
```

- Success response: `200 OK`

```json
{
	"id": "uuid",
	"title": "Ship docs today",
	"priority": "high",
	"completed": true,
	"createdAt": "2026-07-18T10:00:00.000Z"
}
```

- Common error response: `404 Not Found`

```json
{ "error": "Task not found" }
```

### `DELETE /api/tasks/:id`

- Request body: none
- Success response: `204 No Content` (response body is `null`)
- Common error response: `404 Not Found`

```json
{ "error": "Task not found" }
```

### Create task example (`curl`)

```bash
curl -X POST http://localhost:3000/api/tasks \
	-H "Content-Type: application/json" \
	-d '{"title":"Ship docs","priority":"medium"}'
```

## Push this project to GitHub

Create an empty GitHub repository, then run these commands from this folder:

```powershell
git init
git add .
git commit -m "Initial TaskBoard demo"
git branch -M main
git remote add origin https://github.com/YOUR_OWNER/YOUR_REPO.git
git push -u origin main
```

## Create the demo issues

The issue bodies are kept in `demo-issues/`. After installing and signing into
the [GitHub CLI](https://cli.github.com/), create all labels and five issues:

```powershell
gh auth login
.\scripts\create-demo-issues.ps1 -Repo "YOUR_OWNER/YOUR_REPO"
```

If the current folder's Git remote already points to the target repository,
the `-Repo` argument can be omitted.

The issues intentionally cover different triage outcomes:

- Persistent data loss (high severity, backend)
- Broken narrow-screen layout (medium severity, frontend)
- Task filtering feature (frontend)
- HTTP integration test coverage (testing)
- REST API documentation (docs and likely a good first issue)

Each issue begins without an auto-triage comment, so REPOWATCH will process it
on the next Lambda run. The script is not idempotent for issues: running it
twice creates duplicate issues.

## Repository structure

```text
public/          Browser interface
src/             In-memory task store
test/            Unit tests
.github/         GitHub issue forms
demo-issues/     Ready-to-create demo issue bodies
scripts/         Demo issue and label creation script
server.mjs       HTTP server and REST routes
```
