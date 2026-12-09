param()
$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$git = Get-Command git -ErrorAction Stop
$id = [guid]::NewGuid().ToString('N')
$pilotRoot = Join-Path ([System.IO.Path]::GetTempPath()) "ijc-automation-pilot-$id"
$worktree = Join-Path $pilotRoot 'worktree'
$branch = "automation/pilot-$id"
$added = $false
try {
  New-Item -ItemType Directory -Path $pilotRoot | Out-Null
  & $git.Source -C $repo worktree add --detach $worktree HEAD
  if ($LASTEXITCODE -ne 0) { throw 'Git worktree add failed.' }
  $added = $true
  $marker = Join-Path $worktree 'automation-pilot-marker.txt'
  Set-Content -LiteralPath $marker -Value "pilot $id" -Encoding UTF8
  $status = & $git.Source -C $worktree status --porcelain
  if ($LASTEXITCODE -ne 0 -or $status -notmatch 'automation-pilot-marker\.txt') { throw 'Mock task completion was not detected.' }
  if (Test-Path -LiteralPath (Join-Path $repo 'automation-pilot-marker.txt')) { throw 'Pilot changed the application checkout.' }
  Write-Output 'PILOT PASSED: isolated worktree, mock task completion detection, and application checkout isolation.'
} finally {
  if ($added) { & $git.Source -C $repo worktree remove --force $worktree; if ($LASTEXITCODE -ne 0) { Write-Warning 'Pilot worktree cleanup failed.' } }
  if (Test-Path -LiteralPath $pilotRoot) { Remove-Item -LiteralPath $pilotRoot -Recurse -Force }
}
