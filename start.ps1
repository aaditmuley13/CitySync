$env:PATH = "$env:LOCALAPPDATA\Programs\nodejs;$env:PATH"
$env:PYTHONUTF8 = "1"
Write-Host "Starting CitySync (Frontend, Backend, AI Priority Engine)..." -ForegroundColor Cyan
npm run dev
