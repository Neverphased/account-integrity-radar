$ErrorActionPreference = "Stop"

. "$PSScriptRoot\python_helpers.ps1"

$python = Resolve-ProjectPython
if (-not $python) {
  Write-PythonInstallHelp
  exit 1
}

Write-Host "Detected Python command: $($python.Command)"
Write-Host "Detected Python version: $($python.Version)"
Write-Host "Detected Python executable: $($python.Executable)"
Write-Host "Stored command file: .python-command"
