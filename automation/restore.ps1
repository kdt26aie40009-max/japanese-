param(
  [ValidatePattern('^[A-Za-z0-9][A-Za-z0-9._/-]*$')]
  [string]$Branch = 'main',
  [string]$Destination = ''
)
$ErrorActionPreference='Stop'
$config=Get-Content (Join-Path $PSScriptRoot 'config.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$uri=[Uri]$config.githubUrl
if ($uri.Scheme -ne 'https' -or $uri.Host -ne 'github.com' -or $uri.UserInfo) { throw 'Restore URL must be an HTTPS GitHub repository URL without embedded credentials.' }
if ($Branch.Contains('..') -or $Branch.StartsWith('-')) { throw 'Unsafe branch name.' }
$repoRoot=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (-not $Destination) {
  $parent=Split-Path -Parent $repoRoot
  $Destination=Join-Path $parent ("japanese-restored-"+(Get-Date -Format 'yyyyMMdd-HHmmss'))
}
$destinationPath=[System.IO.Path]::GetFullPath($Destination)
if (Test-Path -LiteralPath $destinationPath) { throw "Destination already exists; nothing was changed: $destinationPath" }
$parentPath=Split-Path -Parent $destinationPath
if (-not (Test-Path -LiteralPath $parentPath)) { throw "Destination parent does not exist: $parentPath" }
$git=(Get-Command git -ErrorAction Stop).Source
Write-Output "Cloning $($config.githubUrl) into a new directory: $destinationPath"
& $git clone --no-checkout --origin origin ([string]$config.githubUrl) $destinationPath
if ($LASTEXITCODE -ne 0) { throw 'GitHub clone failed. The existing working directory was not touched; inspect any partial destination before retrying.' }
$remoteRef="refs/remotes/origin/$Branch"
& $git -C $destinationPath show-ref --verify --quiet $remoteRef
if ($LASTEXITCODE -ne 0) { throw "Branch '$Branch' is not present on GitHub. Clone is preserved at $destinationPath; choose an existing remote branch." }
$localRef="refs/heads/$Branch"
& $git -C $destinationPath show-ref --verify --quiet $localRef
if ($LASTEXITCODE -eq 0) { & $git -C $destinationPath checkout $Branch }
else { & $git -C $destinationPath checkout --track -b $Branch "origin/$Branch" }
if ($LASTEXITCODE -ne 0) { throw "Could not check out origin/$Branch. Clone is preserved at $destinationPath." }
$checkedOut=(& $git -C $destinationPath branch --show-current).Trim()
if ($checkedOut -ne $Branch) { throw "Unexpected restored branch '$checkedOut'. Clone is preserved at $destinationPath." }
$changes=& $git -C $destinationPath status --porcelain=v1
if ($LASTEXITCODE -ne 0 -or $changes.Count -gt 0) { throw "Restored checkout is not clean. Inspect $destinationPath." }
Write-Output "RESTORE PASSED: $destinationPath ($Branch)"
