# Runs the full AEO probe in a visible window and keeps a log. Created 2026-12-05.
# Usage: powershell -ExecutionPolicy Bypass -File run-aeo-probe.ps1
$Host.UI.RawUI.WindowTitle = 'Espadavilla AEO probe'
Set-Location $PSScriptRoot
$env:DATAFORSEO_LOGIN = [Environment]::GetEnvironmentVariable('DATAFORSEO_LOGIN','User')
$env:DATAFORSEO_PASSWORD = [Environment]::GetEnvironmentVariable('DATAFORSEO_PASSWORD','User')
$log = "aeo-probe-$(Get-Date -Format 'yyyy-MM-dd_HHmm').log"
Write-Host "Log file: $PSScriptRoot\$log" -ForegroundColor Cyan
npx tsx scripts/aeo-probe.ts @args 2>&1 | Tee-Object -FilePath $log
Write-Host "`nProbe finished. You can close this window." -ForegroundColor Green
