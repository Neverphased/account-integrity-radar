param(
  [Parameter(Mandatory = $true)]
  [string]$Script,

  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$ScriptArgs
)

$ErrorActionPreference = "Stop"

. "$PSScriptRoot\python_helpers.ps1"

$python = Get-ProjectPythonForScripts
if (-not $python) {
  Write-PythonInstallHelp
  exit 1
}

if (-not (Test-Path $Script)) {
  Write-Host "Python script not found: $Script"
  exit 1
}

Write-Host "[python-run] Using $($python.Command) for $Script"
& $python.Command $Script @ScriptArgs
exit $LASTEXITCODE
