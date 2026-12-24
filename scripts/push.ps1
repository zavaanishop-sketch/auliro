param(
    [Parameter(Mandatory = $false)]
    [string]$Message = "chore: update Auliro store"
)

$ErrorActionPreference = "Stop"

Write-Host "==> 1. Building frontend assets (Vite)..." -ForegroundColor Cyan
& npm.cmd run build
if ($LASTEXITCODE -ne 0) {
    throw "Frontend build failed. Aborting push."
}

Write-Host "==> 2. Checking git status..." -ForegroundColor Cyan
git add -A
$changes = git status --porcelain
if (-not $changes) {
    Write-Host "No changes to commit. Checking push status..." -ForegroundColor Yellow
} else {
    Write-Host "==> 3. Committing changes..." -ForegroundColor Cyan
    git commit -m "$Message"
    if ($LASTEXITCODE -ne 0) {
        throw "Git commit failed."
    }
}

Write-Host "==> 4. Pushing to GitHub (triggers auto-deploy)..." -ForegroundColor Cyan
git push -u origin main
if ($LASTEXITCODE -ne 0) {
    throw "Git push failed. Check repository permissions or auth."
}

Write-Host "==> Done! Pushed to GitHub successfully." -ForegroundColor Green
