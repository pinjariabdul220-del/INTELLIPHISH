# IntelliPhish Service Launcher
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  IntelliPhish: Multi-Layer AI Phishing Defense Platform" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Detect Python interpreter
$pyExe = "python"
if (Test-Path "C:\Python314\python.exe") {
    $pyExe = "C:\Python314\python.exe"
}

Write-Host "[1/2] Starting Backend API on http://127.0.0.1:8000 using $pyExe ..." -ForegroundColor Green
Start-Process cmd.exe -ArgumentList "/k", "cd /d `"$scriptDir\backend`" && `"$pyExe`" run.py"

Write-Host "[2/2] Starting Frontend Web App on http://localhost:3000 ..." -ForegroundColor Green
Start-Process cmd.exe -ArgumentList "/k", "cd /d `"$scriptDir\frontend`" && npm run dev"

Write-Host ""
Write-Host "IntelliPhish Services are starting!" -ForegroundColor Yellow
Write-Host "Wait 5-10 seconds, then open in your browser:" -ForegroundColor White
Write-Host " -> Dashboard:      http://localhost:3000" -ForegroundColor Cyan
Write-Host " -> API Docs:       http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host " -> Threat Map:     http://localhost:3000/threat-map" -ForegroundColor Cyan
