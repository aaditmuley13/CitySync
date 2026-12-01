@echo off
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
set "PYTHONUTF8=1"
echo Starting CitySync (Frontend, Backend, AI Engine)...
npm run dev
pause
