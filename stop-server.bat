@echo off
rem Stops the Spotify Pins server, however it was started (background, window, or run.bat).
rem It finds whatever is listening on port 5050 and ends that program.
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 5050 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }"
echo If the server was running, it has been stopped.
pause
