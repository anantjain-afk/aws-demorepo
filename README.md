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
