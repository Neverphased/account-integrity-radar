$PythonCommandCache = ".python-command"

function Get-PythonCandidateInfo {
  param([string]$CommandName)

  $command = Get-Command $CommandName -ErrorAction SilentlyContinue
  if (-not $command) {
    return $null
  }

  try {
    $output = & $CommandName -c "import sys; print(f'{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}'); print(sys.executable)" 2>$null
    if ($LASTEXITCODE -ne 0 -or -not $output -or $output.Count -lt 2) {
      return $null
    }

    $version = [Version]$output[0]
    return [pscustomobject]@{
      Command = $CommandName
      Source = $command.Source
      Version = $version
      Executable = $output[1]
    }
  } catch {
    return $null
  }
}

function Find-ProjectPython {
  $fallbackCandidates = @()
  $localPrograms = Join-Path $env:LOCALAPPDATA "Programs\Python"
  if (Test-Path $localPrograms) {
    $fallbackCandidates += Get-ChildItem $localPrograms -Recurse -Filter python.exe -ErrorAction SilentlyContinue |
      Where-Object { $_.FullName -notmatch "\\Lib\\venv\\" } |
      Sort-Object FullName -Descending |
      Select-Object -ExpandProperty FullName
  }

  $candidates = @("py", "python", "python3") + $fallbackCandidates

  foreach ($candidate in $candidates) {
    $info = Get-PythonCandidateInfo -CommandName $candidate
    if ($info -and ($info.Version.Major -gt 3 -or ($info.Version.Major -eq 3 -and $info.Version.Minor -ge 11))) {
      Set-Content -Path $PythonCommandCache -Value $info.Command -Encoding ascii
      return $info
    }
  }

  return $null
}

function Get-StoredPythonCommand {
  if (-not (Test-Path $PythonCommandCache)) {
    return $null
  }

  $stored = (Get-Content $PythonCommandCache -Raw).Trim()
  if (-not $stored) {
    return $null
  }

  $info = Get-PythonCandidateInfo -CommandName $stored
  if ($info -and ($info.Version.Major -gt 3 -or ($info.Version.Major -eq 3 -and $info.Version.Minor -ge 11))) {
    return $info
  }

  return $null
}

function Resolve-ProjectPython {
  $stored = Get-StoredPythonCommand
  if ($stored) {
    return $stored
  }

  return Find-ProjectPython
}

function Get-ProjectPythonForScripts {
  $detected = Resolve-ProjectPython
  if (-not $detected) {
    return $null
  }

  if (Test-Path ".venv\Scripts\python.exe") {
    return [pscustomobject]@{
      Command = ".\.venv\Scripts\python.exe"
      Source = (Resolve-Path ".venv\Scripts\python.exe").Path
      Version = $detected.Version
      Executable = (Resolve-Path ".venv\Scripts\python.exe").Path
      BaseCommand = $detected.Command
    }
  }

  return [pscustomobject]@{
    Command = $detected.Command
    Source = $detected.Source
    Version = $detected.Version
    Executable = $detected.Executable
    BaseCommand = $detected.Command
  }
}

function Write-PythonInstallHelp {
  Write-Host "Python was not detected. Install Python 3.11+ from python.org or with winget: winget install Python.Python.3.12. After installing, close and reopen PowerShell, then run py --version or python --version."
}
