param(
  [Parameter(Mandatory=$true)][string]$StatePath,
  [int]$DelayMilliseconds = 800
)
$ErrorActionPreference = 'Stop'
$lockPath = "$StatePath.lock"
function Update-Counter([int]$ActiveDelta) {
  $lock = $null
  for ($attempt=0; $attempt -lt 500 -and -not $lock; $attempt++) {
    try { $lock = [System.IO.File]::Open($lockPath,[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None) }
    catch { Start-Sleep -Milliseconds 10 }
  }
  if (-not $lock) { throw 'Mock worker counter lock timed out.' }
  try {
    $state = Get-Content -LiteralPath $StatePath -Raw -Encoding UTF8 | ConvertFrom-Json
    $state.active = [int]$state.active + $ActiveDelta
    $state.completed = [int]$state.completed + $(if ($ActiveDelta -lt 0) { 1 } else { 0 })
    if ($state.active -gt $state.maxActive) { $state.maxActive = $state.active }
    [System.IO.File]::WriteAllText($StatePath,(ConvertTo-Json $state),(New-Object System.Text.UTF8Encoding($false)))
  } finally { $lock.Dispose() }
}
Update-Counter 1
Start-Sleep -Milliseconds $DelayMilliseconds
Update-Counter -1
