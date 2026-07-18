param(
  [Parameter(Mandatory = $false)]
  [string]$Repo
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  throw "GitHub CLI (gh) is required: https://cli.github.com/"
}

gh auth status | Out-Null

$repoArgs = @()
if ($Repo) {
  $repoArgs = @("--repo", $Repo)
}

# Pre-create every label RepoWatch may apply. --force makes the script safe to
# rerun without failing when a label already exists.
$labels = @(
  [PSCustomObject]@{ Name = "high-priority"; Color = "B60205"; Description = "High-priority work" }
  [PSCustomObject]@{ Name = "medium-priority"; Color = "FBCA04"; Description = "Medium-priority work" }
  [PSCustomObject]@{ Name = "low-priority"; Color = "0E8A16"; Description = "Low-priority work" }
  [PSCustomObject]@{ Name = "frontend"; Color = "1D76DB"; Description = "Frontend work" }
  [PSCustomObject]@{ Name = "backend"; Color = "5319E7"; Description = "Backend work" }
  [PSCustomObject]@{ Name = "docs"; Color = "0075CA"; Description = "Documentation work" }
  [PSCustomObject]@{ Name = "testing"; Color = "C5DEF5"; Description = "Testing work" }
  [PSCustomObject]@{ Name = "good-first-issue"; Color = "7057FF"; Description = "Approachable for a first contribution" }
  [PSCustomObject]@{ Name = "bug"; Color = "D73A4A"; Description = "Something is not working" }
  [PSCustomObject]@{ Name = "enhancement"; Color = "A2EEEF"; Description = "New feature or request" }
)

foreach ($label in $labels) {
  gh label create $label.Name --color $label.Color --description $label.Description --force @repoArgs
}

$issues = @(
  [PSCustomObject]@{ Title = "Tasks disappear whenever the server restarts"; Body = "demo-issues/01-data-loss.md" }
  [PSCustomObject]@{ Title = "Delete controls are hard to use on narrow mobile screens"; Body = "demo-issues/02-mobile-layout.md" }
  [PSCustomObject]@{ Title = "Add filters for active and completed tasks"; Body = "demo-issues/03-filter-tasks.md" }
  [PSCustomObject]@{ Title = "Add HTTP integration tests for the task API"; Body = "demo-issues/04-api-tests.md" }
  [PSCustomObject]@{ Title = "Document the REST API"; Body = "demo-issues/05-api-docs.md" }
)

foreach ($issue in $issues) {
  gh issue create --title $issue.Title --body-file $issue.Body @repoArgs
}

Write-Host "Created $($issues.Count) demo issues and all RepoWatch labels."
