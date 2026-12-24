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

Write-Host "==> 4. Pushing to GitHub (triggers auto-deploy if configured)..." -ForegroundColor Cyan
git push -u origin main
if ($LASTEXITCODE -ne 0) {
    Write-Host "WARNING: GitHub push failed (check auth/collaborator access). Continuing option: use -DirectDeploy to deploy straight to custom.auliro.com." -ForegroundColor Yellow
} else {
    Write-Host "==> Done! Pushed to GitHub successfully." -ForegroundColor Green
}

Write-Host "==> To also sync directly to custom.auliro.com over SSH, run:" -ForegroundColor DarkGray
Write-Host "    ssh -i `"$env:USERPROFILE\.ssh\auliro_deploy`" -p 65002 u846714667@srv1852.hstgr.io 'cd /home/u846714667/domains/auliro.com/public_html/custom && php artisan optimize:clear && php artisan migrate --force && php artisan config:cache && php artisan route:cache && php artisan view:cache'" -ForegroundColor DarkGray
