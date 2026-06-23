$ErrorActionPreference = "Stop"

. "$PSScriptRoot\python_helpers.ps1"

function Write-Step($message) {
  Write-Host "[python-setup] $message"
}

$detected = Resolve-ProjectPython
if (-not $detected) {
  Write-PythonInstallHelp
  exit 1
}

Write-Step "Using Python command: $($detected.Command)"
Write-Step "Detected version: $($detected.Version)"
Write-Step "Detected executable: $($detected.Executable)"

if (-not (Test-Path ".venv")) {
  Write-Step "Creating .venv"
  & $detected.Command -m venv .venv
} else {
  Write-Step ".venv already exists"
}

Write-Step "Activating .venv for this setup session"
. .\.venv\Scripts\Activate.ps1
$venvPython = ".\.venv\Scripts\python.exe"

Write-Step "Upgrading pip"
& $venvPython -m pip install --upgrade pip

if (-not (Test-Path "requirements.txt")) {
  Write-Host "requirements.txt is missing at the project root."
  exit 1
}

Write-Step "Installing requirements"
& $venvPython -m pip install -r requirements.txt

Write-Host ""
Write-Step "Python setup complete."
Write-Host "Next commands:"
Write-Host "  npm run check:python"
Write-Host "  npm run python:which"
Write-Host "  npm run generate:data"
Write-Host "  npm run generate:report"
Write-Host "  npm run validate:data"
