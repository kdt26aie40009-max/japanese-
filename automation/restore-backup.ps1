param(
  [Parameter(Mandatory=$true)][string]$Backup,
  [Parameter(Mandatory=$true)][string]$Destination
)
$ErrorActionPreference='Stop'
$backupPath=(Resolve-Path -LiteralPath $Backup).Path
$manifestPath=Join-Path $backupPath 'manifest.json'
$bundle=Join-Path $backupPath 'repository.bundle'
if(-not (Test-Path -LiteralPath $manifestPath -PathType Leaf) -or -not (Test-Path -LiteralPath $bundle -PathType Leaf)){throw 'バックアップ manifest.json または repository.bundle がありません。'}
$manifest=Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
if($manifest.formatVersion -ne 1){throw '未対応のバックアップ形式です。'}
$dest=[IO.Path]::GetFullPath($Destination)
if(Test-Path -LiteralPath $dest){throw "復元先は既に存在します。上書きしません: $dest"}
$qualifier=Split-Path -Qualifier $dest
$driveLetter=$qualifier.TrimEnd(':','\')
if($driveLetter){
  $volume=Get-Volume -DriveLetter $driveLetter -ErrorAction Stop
  if($volume.FileSystem -ne 'NTFS'){throw "復元先はNTFSドライブにしてください。$($volume.FileSystem)ではGitの所有権確認を保ったまま安全に復元できません。SSD上のバックアップをNTFSのPC内ディスクへ復元してください。"}
}
$git=Get-Command git -ErrorAction Stop
$backupParent=Split-Path $dest -Parent
if(-not (Test-Path -LiteralPath $backupParent -PathType Container)){New-Item -ItemType Directory -Path $backupParent -Force | Out-Null}
$repoRoot=$dest
$restoredPaths=New-Object System.Collections.Generic.List[string]
function Restore-Snapshot([string]$Snapshot,[string]$Target){
  if(-not (Test-Path -LiteralPath $Snapshot -PathType Container)){return}
  foreach($file in Get-ChildItem -LiteralPath $Snapshot -File -Recurse -Force){
    $relative=$file.FullName.Substring($Snapshot.Length).TrimStart('\','/')
    $targetFile=Join-Path $Target $relative
    $parent=Split-Path $targetFile -Parent
    if(-not (Test-Path -LiteralPath $parent)){New-Item -ItemType Directory -Path $parent -Force | Out-Null}
    Copy-Item -LiteralPath $file.FullName -Destination $targetFile -Force
  }
}
try {
  & $git.Source clone --no-checkout $bundle $repoRoot
  if($LASTEXITCODE -ne 0){throw 'bundle のcloneに失敗しました。'}
  & $git.Source -C $repoRoot bundle verify $bundle
  if($LASTEXITCODE -ne 0){throw 'bundle検証に失敗しました。'}
  if($manifest.textSettings){
    foreach($setting in $manifest.textSettings.PSObject.Properties){
      if($setting.Name -notin @('core.autocrlf','core.eol','core.safecrlf') -or [string]$setting.Value -notmatch '^(true|false|input|lf|crlf|native|warn)$'){throw 'バックアップに未対応のGitテキスト設定があります。'}
      & $git.Source -C $repoRoot config $setting.Name ([string]$setting.Value)
      if($LASTEXITCODE -ne 0){throw "Gitテキスト設定を復元できません: $($setting.Name)"}
    }
  }
  $mainSnapshot=@($manifest.worktrees | Where-Object {$_.snapshot -eq 'snapshots/worktree-01'}) | Select-Object -First 1
  $rootBranch=[string]$manifest.activeBranch
  if(-not $rootBranch){$rootBranch=[string]$mainSnapshot.branch}
  if(-not $rootBranch){throw '復元対象のブランチ情報がありません。'}
  & $git.Source -C $repoRoot checkout $rootBranch
  if($LASTEXITCODE -ne 0){throw "基準ブランチを復元できません: $rootBranch"}
  if($manifest.githubUrl -match '^https://github\.com/[^/@]+/[^/@]+\.git$'){
    & $git.Source -C $repoRoot remote set-url origin ([string]$manifest.githubUrl)
    if($LASTEXITCODE -ne 0){throw 'GitHubのremote URLを設定できません。'}
  } else {
    & $git.Source -C $repoRoot remote remove origin
    if($LASTEXITCODE -ne 0){throw 'バックアップbundleを指す一時remoteを除去できません。'}
  }
  foreach($savedBranch in $manifest.branches){
    $name=[string]$savedBranch.name
    $commit=[string]$savedBranch.commit
    if(-not $name -or -not $commit){throw 'バックアップbranch情報が不足しています。'}
    & $git.Source -C $repoRoot check-ref-format --branch $name | Out-Null
    if($LASTEXITCODE -ne 0){throw 'バックアップに安全でないbranch名があります。'}
    & $git.Source -C $repoRoot cat-file -e "$commit^{commit}"
    if($LASTEXITCODE -ne 0){throw "branch commitがbundleにありません: $name"}
    & $git.Source -C $repoRoot show-ref --verify --quiet "refs/heads/$name"
    $branchCheckCode=$LASTEXITCODE
    if($branchCheckCode -notin @(0,1)){throw "branchを確認できません: $name"}
    if($branchCheckCode -eq 1){& $git.Source -C $repoRoot branch $name $commit;if($LASTEXITCODE -ne 0){throw "ローカルbranchを復元できません: $name"}}
  }
  if($mainSnapshot){Restore-Snapshot (Join-Path $backupPath $mainSnapshot.snapshot) $repoRoot}
  $restoredPaths.Add($repoRoot)
  $counter=0
  foreach($wt in $manifest.worktrees){
    if($wt.id -eq 'worktree-01'){continue}
    $branch=[string]$wt.branch
    if(-not $branch -or $wt.detached){
      Write-Warning "ブランチの付かないworktree $($wt.id) は内容を独立フォルダに復元します。Git worktree参照は作りません。"
      $snapshotDir=Join-Path $dest ('snapshots\'+[string]$wt.id)
      New-Item -ItemType Directory -Path $snapshotDir -Force | Out-Null
      Restore-Snapshot (Join-Path $backupPath $wt.snapshot) $snapshotDir
      $restoredPaths.Add($snapshotDir)
      continue
    }
    $counter++
    $wtPath=Join-Path $dest ('worktrees\'+([string]$wt.id))
    $parent=Split-Path $wtPath -Parent
    if(-not (Test-Path -LiteralPath $parent)){New-Item -ItemType Directory -Path $parent -Force | Out-Null}
    $localBranch=& $git.Source -C $repoRoot branch --list $branch
    if($LASTEXITCODE -ne 0 -or -not $localBranch){throw "bundle内にブランチがありません: $branch"}
    & $git.Source -C $repoRoot worktree add $wtPath $branch
    if($LASTEXITCODE -ne 0){throw "worktreeを復元できません: $branch"}
    Restore-Snapshot (Join-Path $backupPath $wt.snapshot) $wtPath
    $restoredPaths.Add($wtPath)
  }
  $status=Join-Path $backupPath 'status-summary.json'
  if(Test-Path -LiteralPath $status){Copy-Item -LiteralPath $status -Destination (Join-Path $repoRoot 'automation\backup-status-summary.json')}
  Write-Output '復元完了。各worktreeのGit状態と変更内容を確認してから開発を再開してください。'
  Write-Output "基準リポジトリ: $repoRoot"
  Write-Output "復元した作業場所: $($restoredPaths.Count)"
  Write-Output '復元直後は自動開発を開始せず、git status と automation/backup-status-summary.json を確認してください。'
} catch {
  Write-Error "復元に失敗しました。復元先を自動削除していません。状態を調査してください: $dest"
  throw
}
