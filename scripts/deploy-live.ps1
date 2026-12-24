param(
    [Parameter(Mandatory = $false)]
    [string]$Message = "chore: update Auliro store"
)

$ErrorActionPreference = "Stop"
$SshKey = "$env:USERPROFILE\.ssh\auliro_deploy"
$RemoteHost = "u846714667@srv1852.hstgr.io"
$RemotePort = 65002
$RemotePath = "/home/u846714667/domains/auliro.com/public_html/custom"

Write-Host "==> 1. Building production assets (Vite)..." -ForegroundColor Cyan
& npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw "Vite build failed." }

Write-Host "==> 2. Committing changes locally..." -ForegroundColor Cyan
git add -A
$changes = git status --porcelain
if ($changes) {
    git commit -m "$Message"
}

Write-Host "==> 3. Attempting GitHub push..." -ForegroundColor Cyan
git push -u origin main
if ($LASTEXITCODE -ne 0) {
    Write-Host "    (GitHub push skipped: grant push access to zavaanishop-sketch/auliro.git)" -ForegroundColor Yellow
}

Write-Host "==> 4. Syncing app files directly to custom.auliro.com..." -ForegroundColor Cyan
$Archive = Join-Path $env:TEMP "auliro-deploy.tar.gz"
if (Test-Path $Archive) { Remove-Item $Archive -Force }
tar -czf $Archive --exclude=".git" --exclude=".env" --exclude="node_modules" --exclude="vendor" --exclude="database/*.sqlite" --exclude="storage/logs/*" .
scp -i $SshKey -P $RemotePort -o StrictHostKeyChecking=no $Archive "${RemoteHost}:${RemotePath}/auliro-deploy.tar.gz"
Remove-Item $Archive -Force

Write-Host "==> 5. Extracting, migrating & caching on server..." -ForegroundColor Cyan
ssh -i $SshKey -p $RemotePort -o StrictHostKeyChecking=no $RemoteHost "set -e; cd $RemotePath; tar -xzf auliro-deploy.tar.gz; rm -f auliro-deploy.tar.gz; php artisan migrate --force; php artisan config:cache; php artisan route:cache; php artisan view:cache; echo LIVE_DEPLOY_OK"

Write-Host "==> Done! https://custom.auliro.com is updated." -ForegroundColor Green
