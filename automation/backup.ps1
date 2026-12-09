param(
  [Parameter(Mandatory=$true)][string]$Destination
)
$ErrorActionPreference='Stop'
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$git=Get-Command git -ErrorAction Stop
$destFull=[IO.Path]::GetFullPath($Destination)
$repoFull=[IO.Path]::GetFullPath($repo).TrimEnd('\')+'\'
if ($destFull.StartsWith($repoFull,[StringComparison]::OrdinalIgnoreCase) -or $destFull -eq $repo) { throw 'バックアップ先は作業リポジトリの外に指定してください。' }
if (-not (Test-Path -LiteralPath $destFull -PathType Container)) { throw 'SSD上の既存フォルダをバックアップ先に指定してください。' }
$destRoot=(Resolve-Path $destFull).Path
$package=Join-Path $destRoot ('Japanese-Development-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
if (Test-Path -LiteralPath $package) { throw "バックアップ先が既に存在します: $package" }
$repoName=Split-Path $repo -Leaf
$null=& $git.Source -C $repo rev-parse --absolute-git-dir
if ($LASTEXITCODE -ne 0) { throw 'Git リポジトリを確認できません。' }
$porcelain=@(& $git.Source -C $repo worktree list --porcelain)
$worktrees=New-Object System.Collections.Generic.List[object]
$record=$null
foreach($line in $porcelain){
  if($line -like 'worktree *'){
    if($record){$worktrees.Add($record)}
    $record=[ordered]@{ path=$line.Substring(9); branch=$null; commit=$null; detached=$false }
  } elseif($record -and $line -like 'HEAD *'){$record.commit=$line.Substring(5)}
  elseif($record -and $line -like 'branch *'){$record.branch=$line.Substring(7)}
  elseif($record -and $line -eq 'detached'){$record.detached=$true}
}
if($record){$worktrees.Add($record)}
if(-not $worktrees.Count -or [IO.Path]::GetFullPath($worktrees[0].path) -ne [IO.Path]::GetFullPath($repo)){throw 'メインworktreeを特定できません。'}
$existing=@($worktrees | Where-Object { Test-Path -LiteralPath $_.path -PathType Container })
if(-not $existing.Count){throw 'バックアップ対象のworktreeがありません。'}
$secretPatterns=@(
  '(?i)gh[pousr]_[A-Za-z0-9_]{20,}',
  '(?i)sk-[A-Za-z0-9_-]{20,}',
  '\bAKIA[0-9A-Z]{16}\b',
  '(?i)Bearer\s+\S{16,}',
  '(?i)(api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret|password|passwd)\s*[:=]\s*\S{8,}'
)
$personalPatterns=@(
  '(?i)\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b',
  '(?<!\d)(?:\+?\d{1,3}[ -]?)?(?:\(?\d{2,4}\)?[ -]?)\d{2,4}[ -]\d{3,4}(?!\d)'
)
$approvedExampleBlobs=@{'data/levels/level8.js'='b17382f58d2532a04ab8a8adfce585edb1835fb4'}
$approvedSharedEmailHashes=@(
  '2e909a1bd512414ab2dc4d31f2d5e6b30e26243bef73b799716239b0831f1791',
  '3c205d8fc749f72977b9331e3179773c315bb1f4860c366de2abe9ec9337730b'
)
$approvedExamplePairs=New-Object 'System.Collections.Generic.HashSet[string]' ([StringComparer]::OrdinalIgnoreCase)
foreach($wt in $existing){foreach($examplePath in $approvedExampleBlobs.Keys){
  $exampleFile=Join-Path $wt.path ($examplePath.Replace('/',[IO.Path]::DirectorySeparatorChar))
  if(Test-Path -LiteralPath $exampleFile -PathType Leaf){
    $blob=& $git.Source -C $wt.path hash-object "--path=$examplePath" -- $exampleFile
    if($LASTEXITCODE -eq 0 -and ([string]$blob).Trim() -eq $approvedExampleBlobs[$examplePath]){[void]$approvedExamplePairs.Add(([IO.Path]::GetFullPath($wt.path)+'|'+$examplePath))}
  }
}}
$skipNames=@('.git','.aws','.codex','.claude','.ssh','.azure','.config','node_modules','.venv','venv','__pycache__','.cache','logs','reports','.workers')
$skipFilePatterns=@('^\.env($|\.)','(?i)(credential|secret|token|password|passwd|\.pem$|\.key$|\.pfx$|\.p12$|\.kdbx$|\.sqlite$|\.db$|cookie|session|auth)','(?i)(personal[-_ ]?data|private[-_ ]?data|user[-_ ]?profile)','(?i)^status\.json$|^\.manager\.lock$|^\.worktree\.lock$|^\.stop-requested$')
$unsafeFound=New-Object System.Collections.Generic.List[string]
function Get-SnapshotFiles([string]$Base){
  Get-ChildItem -LiteralPath $Base -File -Recurse -Force -ErrorAction SilentlyContinue | Where-Object {
    $relative=$_.FullName.Substring($Base.Length).TrimStart('\','/')
    $parts=$relative -split '[/\\]'
    -not ($parts | Where-Object {$skipNames -contains $_}) -and -not ($skipFilePatterns | Where-Object {$relative -match $_}) -and -not ($_.Attributes -band [IO.FileAttributes]::ReparsePoint)
  }
}
function Test-TextForSensitiveValue([string]$Path,[string]$BasePath,[string]$RelativePath){
  try {
    if((Get-Item -LiteralPath $Path).Length -gt 2MB){return $false}
    $bytes=[IO.File]::ReadAllBytes($Path)
    if($bytes -contains 0){return $false}
    $content=[Text.Encoding]::UTF8.GetString($bytes)
    foreach($pattern in $secretPatterns){if([regex]::IsMatch($content,$pattern)){return $true}}
    $relativeNormalized=$RelativePath.Replace('\','/')
    if([regex]::IsMatch($content,$personalPatterns[0])){return $true}
    $pair=[IO.Path]::GetFullPath($BasePath)+'|'+$relativeNormalized
    if(-not $approvedExamplePairs.Contains($pair) -and [regex]::IsMatch($content,$personalPatterns[1])){return $true}
    return $false
  } catch { return $true }
}
foreach($wt in $existing){foreach($file in (Get-SnapshotFiles ([IO.Path]::GetFullPath($wt.path)))){$relative=$file.FullName.Substring([IO.Path]::GetFullPath($wt.path).Length).TrimStart('\','/');if(Test-TextForSensitiveValue $file.FullName $wt.path $relative){$unsafeFound.Add($relative)}}}
if($unsafeFound.Count){
  $names=@($unsafeFound | Sort-Object -Unique)
  throw "秘密情報または個人情報らしい内容を検出したためバックアップを中止しました。値は表示しません。対象ファイルを確認し、除外または安全な内容にしてから再実行してください。対象数: $($names.Count)"
}
$historyLines=@(& $git.Source -C $repo log --all --format= --no-ext-diff -p 2>$null)
if($LASTEXITCODE -ne 0){throw 'Git履歴を安全確認できなかったためバックアップを中止しました。'}
$historyPath=''
foreach($historyLine in $historyLines){
  if($historyLine -match '^diff --git a/.+ b/(.+)$'){$historyPath=$matches[1]}
  elseif($historyLine -match '^\+\+\+ b/(.+)$'){$historyPath=$matches[1]}
  if($historyLine -match '^[+-]' -and $historyLine -notmatch '^(\+\+\+|---)'){
    foreach($pattern in $secretPatterns){if([regex]::IsMatch($historyLine,$pattern)){throw 'Git履歴に認証情報らしい値が見つかったため、履歴を含むバックアップを中止しました。値は表示していません。' }}
    $historyPathNormalized=$historyPath.Replace('\','/')
    if([regex]::IsMatch($historyLine,$personalPatterns[0])){throw 'Git履歴にメールアドレスらしい値が見つかったため、バックアップを中止しました。値は表示していません。'}
    if(-not $approvedExampleBlobs.ContainsKey($historyPathNormalized) -and [regex]::IsMatch($historyLine,$personalPatterns[1])){throw 'Git履歴に電話番号らしい値が見つかったため、バックアップを中止しました。値は表示していません。'}
  }
}
foreach($examplePath in $approvedExampleBlobs.Keys){
  $commits=@(& $git.Source -C $repo log --all --format=%H -- $examplePath)
  if($LASTEXITCODE -ne 0){throw '架空教材例のGit履歴を検査できません。'}
  foreach($commit in $commits){
    $blob=& $git.Source -C $repo rev-parse "${commit}:$examplePath" 2>$null
    if($LASTEXITCODE -ne 0){continue}
    $content=@(& $git.Source -C $repo cat-file blob ([string]$blob).Trim()) -join "`n"
    if([regex]::IsMatch($content,$personalPatterns[0])){throw '教材例のGit履歴にメールアドレスらしい値が見つかりました。バックアップを中止します。'}
    if([regex]::IsMatch($content,$personalPatterns[1]) -and ([string]$blob).Trim() -ne $approvedExampleBlobs[$examplePath]){throw '架空教材例の過去内容が確認済み版と異なります。バックアップを中止します。'}
  }
}
$identityRows=@(& $git.Source -C $repo log --all '--format=%H%x09%an%x09%ae%x09%cn%x09%ce%x09%s')
if($LASTEXITCODE -ne 0){throw 'Git作者情報を検査できなかったため、バックアップを中止しました。'}
foreach($row in $identityRows){
  $fields=([string]$row).Split("`t",6)
  if($fields.Count -lt 6){continue}
  foreach($email in @($fields[2],$fields[4])){
    if($email -match '(?i)@users\.noreply\.github\.com$'){continue}
    if($email -match '(?i)@(example\.com|example\.org|example\.net|example\.invalid|invalid|localhost)$'){continue}
    $emailHash=[Security.Cryptography.SHA256]::Create();$emailBytes=[Text.Encoding]::UTF8.GetBytes($email.Trim().ToLowerInvariant());$emailDigest=([BitConverter]::ToString($emailHash.ComputeHash($emailBytes))).Replace('-','').ToLowerInvariant()
    if($emailDigest -in $approvedSharedEmailHashes){continue}
    throw 'Git履歴にGitHub noreply形式でない作者アドレスがあります。共有公開アドレスと確認するまでは個人情報保護のためbundleを作りません。値は表示していません。'
  }
  foreach($field in @($fields[1],$fields[3],$fields[5])){
    foreach($pattern in $secretPatterns){if([regex]::IsMatch($field,$pattern)){throw 'Git履歴の作者情報またはcommit messageに秘密情報らしい値があり、バックアップを中止しました。値は表示していません。'}}
    foreach($pattern in $personalPatterns){if([regex]::IsMatch($field,$pattern)){throw 'Git履歴の作者情報またはcommit messageに個人情報らしい値があり、バックアップを中止しました。値は表示していません。'}}
  }
}
New-Item -ItemType Directory -Path $package | Out-Null
try {
  $bundle=Join-Path $package 'repository.bundle'
  & $git.Source -C $repo bundle create $bundle --all
  if($LASTEXITCODE -ne 0){throw 'Git bundle の作成に失敗しました。'}
  & $git.Source -C $repo bundle verify $bundle
  if($LASTEXITCODE -ne 0){throw 'Git bundle の検証に失敗しました。'}
  $snapRoot=Join-Path $package 'snapshots'; New-Item -ItemType Directory -Path $snapRoot | Out-Null
  $manifestWorktrees=New-Object System.Collections.Generic.List[object]
  $index=0
  foreach($wt in $existing){
    $index++; $id=('worktree-{0:D2}' -f $index); $snapshot=Join-Path $snapRoot $id; New-Item -ItemType Directory -Path $snapshot | Out-Null
    $base=[IO.Path]::GetFullPath($wt.path)
    foreach($file in (Get-SnapshotFiles $base)){
      $relative=$file.FullName.Substring($base.Length).TrimStart('\','/')
      $target=Join-Path $snapshot $relative
      $parent=Split-Path $target -Parent; if(-not (Test-Path -LiteralPath $parent)){New-Item -ItemType Directory -Path $parent -Force | Out-Null}
      Copy-Item -LiteralPath $file.FullName -Destination $target
    }
    $manifestWorktrees.Add([ordered]@{id=$id;branch=$wt.branch;commit=$wt.commit;detached=$wt.detached;snapshot="snapshots/$id"})
  }
  $statusPath=Join-Path $repo 'automation/status.json'; $safeStatus=[ordered]@{state='unknown';updatedAt=$null;tasks=@()}
  if(Test-Path -LiteralPath $statusPath){
    $old=Get-Content -LiteralPath $statusPath -Raw -Encoding UTF8 | ConvertFrom-Json
    $safeStatus.state=$old.state; $safeStatus.updatedAt=$old.updatedAt
    foreach($p in $old.tasks.PSObject.Properties){$t=$p.Value;$testPassed=$null;$reviewPassed=$null;if($null -ne $t.testResult){$testPassed=[bool]$t.testResult.Passed};if($null -ne $t.reviewResult){$reviewPassed=[bool]$t.reviewResult.Passed};$safeStatus.tasks+=,[ordered]@{id=$p.Name;state=$t.state;attempts=$t.attempts;branch=$t.branch;commit=$t.commit;changedFiles=@($t.changedFiles);testPassed=$testPassed;reviewPassed=$reviewPassed}}
  }
  $githubUrl=$null
  try {
    $repositoryConfig=Get-Content -LiteralPath (Join-Path $PSScriptRoot 'config.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    $url=[Uri][string]$repositoryConfig.githubUrl
    if($url.Scheme -eq 'https' -and $url.Host -eq 'github.com' -and -not $url.UserInfo){$githubUrl=$url.AbsoluteUri}
  } catch { $githubUrl=$null }
  $manifestBranches=New-Object System.Collections.Generic.List[object]
  $branchRows=@(& $git.Source -C $repo for-each-ref '--format=%(refname:short)%09%(objectname)' refs/heads)
  if($LASTEXITCODE -ne 0){throw 'ローカルbranch一覧を取得できません。'}
  foreach($row in $branchRows){$parts=([string]$row).Split("`t",2);if($parts.Count -eq 2){$manifestBranches.Add([ordered]@{name=$parts[0];commit=$parts[1]})}}
  $textSettings=[ordered]@{}
  foreach($setting in @('core.autocrlf','core.eol','core.safecrlf')){$value=& $git.Source -C $repo config --get $setting;if($LASTEXITCODE -eq 0 -and ([string]$value) -match '^(true|false|input|lf|crlf|native|warn)$'){$textSettings[$setting]=[string]$value}}
  [IO.File]::WriteAllText((Join-Path $package 'status-summary.json'),(ConvertTo-Json -InputObject $safeStatus -Depth 20), (New-Object Text.UTF8Encoding($false)))
  $manifest=[ordered]@{formatVersion=1;createdAt=(Get-Date).ToUniversalTime().ToString('o');repositoryName=$repoName;githubUrl=$githubUrl;activeBranch=(& $git.Source -C $repo branch --show-current).Trim();branches=@($manifestBranches.ToArray());textSettings=$textSettings;worktrees=@($manifestWorktrees.ToArray());excluded=@('Git credentials and config','API keys and auth files','personal-information-like files','runtime logs and caches','Git worktree metadata');restoreInstructions='README-JA.md を参照。bundleから通常のGit worktreeを再生成します。'}
  [IO.File]::WriteAllText((Join-Path $package 'manifest.json'),(ConvertTo-Json -InputObject $manifest -Depth 20), (New-Object Text.UTF8Encoding($false)))
  Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'RESTORE-BACKUP.md') -Destination (Join-Path $package 'README-JA.md')
  Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'restore-backup.ps1') -Destination (Join-Path $package 'restore-backup.ps1')
  Write-Output "バックアップ完了: $package"
  Write-Output "保存した有効worktree: $($existing.Count)。破損した登録だけのworktreeは参照を変更せず、スナップショットなしです。"
} catch {
  Write-Error "バックアップ作成に失敗しました。作成途中のフォルダは調査用に残しています: $package"
  throw
}
