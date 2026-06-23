$ErrorActionPreference = "Stop"

. "$PSScriptRoot\python_helpers.ps1"

function Write-Step($message) {
  Write-Host "[python-check] $message"
}

$detected = Resolve-ProjectPython
if (-not $detected) {
  Write-PythonInstallHelp
  exit 1
}

Write-Step "Detected command: $($detected.Command)"
Write-Step "Detected command source: $($detected.Source)"
Write-Step "Detected version: $($detected.Version)"
Write-Step "Detected executable: $($detected.Executable)"
Write-Step "Stored command in .python-command"

$packagePython = $detected.Command
if (Test-Path ".venv\Scripts\python.exe") {
  Write-Step ".venv exists"
  $packagePython = ".\.venv\Scripts\python.exe"
} else {
  Write-Step ".venv does not exist yet. Run npm run setup:python"
}

if (-not (Test-Path "requirements.txt")) {
  Write-Host "requirements.txt is missing at the project root."
  exit 1
}

$requirements = Get-Content "requirements.txt" | Where-Object { $_.Trim() -and -not $_.Trim().StartsWith("#") }
if ($requirements.Count -eq 0) {
  Write-Step "requirements.txt has no external packages. Standard library only."
} else {
  foreach ($line in $requirements) {
    $packageName = ($line -split "[=<>~ ]")[0].Trim()
    if (-not $packageName) { continue }
    $check = & $packagePython -c "import importlib.util, sys; sys.exit(0 if importlib.util.find_spec('$packageName'.replace('-', '_')) else 1)" 2>$null
    if ($LASTEXITCODE -eq 0) {
      Write-Step "Package available: $packageName"
    } else {
      Write-Step "Package missing: $packageName"
    }
  }
}

Write-Step "Python preflight completed."
