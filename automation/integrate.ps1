param(
  [Parameter(Mandatory=$true)]
  [ValidatePattern('^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$')]
  [string]$TaskId
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$config = Get-Content (Join-Path $PSScriptRoot 'config.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$tasks = @(Get-Content (Join-Path $PSScriptRoot 'tasks.json') -Raw -Encoding UTF8 | ConvertFrom-Json)
$statusPath = Join-Path $PSScriptRoot 'status.json'
$status = Get-Content $statusPath -Raw -Encoding UTF8 | ConvertFrom-Json
$git = (Get-Command git -ErrorAction Stop).Source
$protectOutput = { param([string]$Text) [regex]::Replace($Text,'(?i)(api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret|password|passwd|secret)\s*[:=]\s*\S+','[REDACTED]') }
$lockPath = Join-Path $PSScriptRoot '.manager.lock'
try { $lock = [System.IO.File]::Open($lockPath,[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None) }
catch { throw 'The automation manager or another integration is running. Try again when it has stopped.' }
try {
$task = $tasks | Where-Object { $_.id -eq $TaskId } | Select-Object -First 1
if (-not $task -or $task.approved -ne $true) { throw "No approved task found: $TaskId" }
$entryProperty = $status.tasks.PSObject.Properties[$TaskId]
if (-not $entryProperty) { throw "No automation result found for $TaskId" }
$entry = $entryProperty.Value
if ($entry.state -ne 'awaiting-integration' -or -not $entry.commit -or $entry.reviewResult.passed -ne $true -or $entry.testResult.Passed -ne $true) {
  throw "Task $TaskId has not passed tests and Codex review."
}
$target = [string]$config.integrationTarget
$source = [string]$entry.branch
$targetCurrent = (& $git -C $root branch --show-current).Trim()
if ($LASTEXITCODE -ne 0 -or $targetCurrent -ne $target) { throw "Switch to the integration target '$target' before using this command." }
$rootStatus = & $git -C $root status --porcelain=v1
if ($LASTEXITCODE -ne 0 -or $rootStatus.Count -gt 0) { throw 'The integration target has uncommitted changes. Nothing was merged.' }
$sourceHead = (& $git -C $root rev-parse $source).Trim()
if ($LASTEXITCODE -ne 0 -or $sourceHead -ne [string]$entry.commit) { throw 'The task branch changed after review. Rerun tests and Codex review before integration.' }
$sourceStatus = & $git -C $root -C ([string]$entry.worktree) status --porcelain=v1
if ($LASTEXITCODE -ne 0 -or $sourceStatus.Count -gt 0) { throw 'The reviewed task worktree has uncommitted changes.' }
$base = [string]$entry.baseCommit
$changed = @(& $git -C $root diff --name-only $base $source)
if ($LASTEXITCODE -ne 0) { throw 'Unable to verify the reviewed branch diff.' }
$allowed = @($task.editableFiles | ForEach-Object { ([string]$_).Replace('\','/') })
$denied = @($changed | Where-Object { $allowed -notcontains ([string]$_).Replace('\','/') })
if ($denied.Count -gt 0) { throw "The task branch includes files outside its allocation: $($denied -join ', ')" }

Write-Output "Task: $TaskId"
Write-Output "Source: $source ($sourceHead)"
Write-Output "Target: $target"
Write-Output "Files: $($changed -join ', ')"
Write-Output "Test: PASS ($($task.testProfile))"
Write-Output "Codex review: PASS ($($entry.reviewResult.report))"
Write-Output 'A temporary integration worktree will be tested first.'

$previewRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("ijc-integration-preview-" + [guid]::NewGuid().ToString('N'))
$previewAdded = $false
try {
  & $git -C $root worktree add --detach $previewRoot $target
  if ($LASTEXITCODE -ne 0) { throw 'Could not create the temporary integration worktree.' }
  $previewAdded = $true
  & $git -C $previewRoot merge --no-commit --no-ff $source
  if ($LASTEXITCODE -ne 0) { throw 'The preview merge failed. Resolve conflicts as a separate task; nothing was merged into the target.' }
  $page = switch ([string]$task.testProfile) {
    'smoke' { 'smoke.html' }
    'data-check' { 'data-check.html' }
    'i18n-check' { 'i18n-check.html' }
    'none' { $null }
    default { throw "Unsupported test profile: $($task.testProfile)" }
  }
  if ($page) {
    $runner = Join-Path $previewRoot 'tests/run.ps1'
    $powerShell = Join-Path $PSHOME 'powershell.exe'
    $testOutput = & $powerShell -NoProfile -File $runner $page 2>&1
    if ($LASTEXITCODE -ne 0 -or ($testOutput -join "`n") -notmatch 'TITLE: PASSED') { throw "Integration preview test failed: $($testOutput -join ' ')" }
  }
} finally {
  if ($previewAdded) {
    & $git -C $root worktree remove --force $previewRoot
    if ($LASTEXITCODE -ne 0) { Write-Warning "Temporary worktree cleanup failed: $previewRoot" }
  }
}

Write-Output "Preview passed. To approve the local merge, type exactly: INTEGRATE $TaskId INTO $target"
$confirmation = Read-Host 'Approval'
if ($confirmation -cne "INTEGRATE $TaskId INTO $target") { Write-Output 'Approval text did not match. No merge was performed.'; exit 2 }

$targetCurrent = (& $git -C $root branch --show-current).Trim()
$rootStatus = & $git -C $root status --porcelain=v1
$sourceHead = (& $git -C $root rev-parse $source).Trim()
if ($targetCurrent -ne $target -or $rootStatus.Count -gt 0 -or $sourceHead -ne [string]$entry.commit) {
  throw 'The target, source commit, or Git state changed after preview. Nothing was merged.'
}

& $git -C $root merge --no-ff --no-edit $source
if ($LASTEXITCODE -ne 0) {
  & $git -C $root merge --abort
  throw 'The approved merge failed and was aborted.'
}
if ($page) {
  $runner = Join-Path $root 'tests/run.ps1'
  $testOutput = & (Join-Path $PSHOME 'powershell.exe') -NoProfile -File $runner $page 2>&1
  if ($LASTEXITCODE -ne 0 -or ($testOutput -join "`n") -notmatch 'TITLE: PASSED') {
    $entry.state='integration-test-failed'
    $entry.integrationTestOutput=& $protectOutput ($testOutput -join "`n")
    $status.updatedAt=(Get-Date).ToString('o')
    [System.IO.File]::WriteAllText($statusPath,(ConvertTo-Json $status -Depth 40),(New-Object System.Text.UTF8Encoding($false)))
    throw 'The approved merge completed, but the post-merge test failed. The merged branch was preserved for repair.'
  }
}
$entry.state='integrated'
$entry.integrationCommit=(& $git -C $root rev-parse HEAD).Trim()
$entry.integratedAt=(Get-Date).ToString('o')
$status.updatedAt=(Get-Date).ToString('o')
$status.message="Integrated $TaskId into $target after explicit confirmation and tests."
[System.IO.File]::WriteAllText($statusPath,(ConvertTo-Json $status -Depth 40),(New-Object System.Text.UTF8Encoding($false)))
Write-Output "Integration passed: $($entry.integrationCommit)"
} finally {
  if ($lock) { $lock.Dispose() }
}
