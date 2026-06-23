@echo off
setlocal
set "ROOT=%~dp0.."
set "NODE=%ROOT%\.tools\node-v22.23.0-win-x64\node.exe"
set "NEXT=%ROOT%\node_modules\next\dist\bin\next"
cd /d "%ROOT%"
"%NODE%" "%NEXT%" start -p 3000
