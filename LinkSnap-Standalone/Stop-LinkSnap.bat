@echo off
title Stop LinkSnap Standalone Server
echo Stopping LinkSnap server on port 8080 (if running)...
powershell -NoProfile -Command "$conns = Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue; if ($conns) { $pids = $conns | Select-Object -ExpandProperty OwningProcess -Unique; foreach ($p in $pids) { Stop-Process -Id $p -Force; Write-Host ('Stopped process PID ' + $p) } } else { Write-Host 'No server listening on port 8080.' }"
pause
