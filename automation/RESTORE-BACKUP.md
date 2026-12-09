# SSD バックアップ／別PC復元（日本語）

## この方式

- `repository.bundle` に、ローカルGitの全ブランチ・タグとコミット履歴を保存します。remote URLやGit認証情報はbundleに含みません。
- 有効なGit worktreeごとに `.git` を除いたファイルスナップショットを保存します。worktree参照そのものは持ち運ばず、別PCでbundleから作り直します。
- 未コミット変更・未追跡ファイルもスナップショットに含みます。ただし、`.env`、鍵・認証情報らしい名前、DB、ログ、キャッシュ、AIのローカル設定、メールアドレス・電話番号・代表的なAPIキー形式を検出したファイルは含めません。検出時は安全側でバックアップ全体を中止します。
- Git履歴の認証情報・メールアドレス・電話番号らしいパターンも確認します。見つかった場合はバックアップを中止します。自動検査は完全ではないため、SSDへ保存する前に自分でも確認してください。
- Gitの作者・コミッター情報とcommit messageも検査します。GitHub noreply以外は初期状態で停止し、人が共有公開アドレスと確認したものだけSHA-256 allowlistに登録します。個人用か不明なアドレスは保存しません。
- 学校教材の架空例だと人が確認したものは、backup script内にファイルパスとGit blob hashを固定して、その完全一致版の電話番号形式だけを除外できます。ファイル内容が変われば一致しなくなり、再確認されるまで停止します。メール・認証情報の検査は除外できません。
- `status-summary.json` にはタスクID、状態、ブランチ、コミット、テスト・レビュー状態など必要最小限の進捗だけを保存します。実行ログ、プロセスID、個人情報らしい未解決記述はバックアップしません。
- 不正なworktree登録や消えたフォルダを修復・削除しません。登録しか残っていないworktreeはmanifestの元の枝履歴だけがbundleに入り、作業ツリー内容は含まれません。

## SSDへ保存

1. 学校PCで外付けSSDの利用が許可されていることを確認します。許可されない場合は学校の承認済み保存先を使ってください。
2. SSDのエクスプローラー表示から既存の保存先フォルダを確認します。ドライブ文字は固定しません。
3. Windows PowerShellを開き、現在のリポジトリの `automation` に移動します。

```powershell
Set-Location (Join-Path ([Environment]::GetFolderPath('Desktop')) 'japanese')
$ssdFolder = Read-Host 'SSD上の既存フォルダのパスを入力'
.\automation\backup.ps1 -Destination $ssdFolder
```

検査が特定の教材ファイルで止まった場合、ファイル内容を確認するまで例外設定を追加しないでください。個人情報または不明な情報が含まれるファイルは、Git履歴も含めバックアップできません。

SSDに `Japanese-Development-YYYYMMDD-HHMMSS` が作成されます。バックアップ先は既存フォルダである必要があります。失敗したとき、元の作業フォルダやworktreeを動かしたり消したりしません。新しいバックアップ先へ再試行してください。

## 別PCで復元

1. 学校PCで許可されたGit・Windows PowerShellを用意します。CLIの利用はそのPCの利用規則と各サービスの規約に従ってください。キーやログイン情報はバックアップへ移さず、必要な場合は各CLIの公式ログイン手順を別に行います。
2. SSDのバックアップフォルダを確認します。復元先はPC内のNTFSドライブ上に作る、存在しない新規フォルダを指定します。exFATのSSD上ではGitの所有権保護が安全に働かないため、SSDへ直接cloneせず、PC内ディスクへ復元します。
3. バックアップ内に同梱された `restore-backup.ps1` を使います。

```powershell
$desktop = [Environment]::GetFolderPath('Desktop')
$backup = Read-Host 'SSD内のJapanese-Development-日時フォルダのパス'
$target = Join-Path (Join-Path $desktop 'Japanese-Development') 'workspace'
.\restore-backup.ps1 -Backup $backup -Destination $target
```

4. `git -C $target worktree list` と `git -C $target status --short --branch`、各 `worktrees\worktree-*` の状態、`automation\backup-status-summary.json` を確認します。AIを起動する前にタスク担当と未コミット変更を見直してください。
5. GitHubのremote URLは復元後に設定し、`git remote -v` で確認します。pushはしません。必要なら別途ユーザー承認を得てから通常pushします。

この復元スクリプトはGit履歴と作業ツリーを組み立てるものです。CLI、Node.js等のランタイム、学校アカウントや認証情報は復元しません。学校のPC初期化後にソフトをインストールできるかは学校の管理者ルールに従ってください。

NTFSの新規cloneでは、Gitのindex統計情報が元PCと異なるため、属性上の `eol=lf` と実ファイルのCRLFが混在するtracked fileが変更として新たに見えることがあります。復元は元のファイル内容を保持し、自動変換しません。`git diff --ignore-space-at-eol` で確認し、変更を捨てずに対応してください。exFAT上でGitの所有権警告が出た場合、`safe.directory` で回避せずNTFS上へ復元します。

## GitHubとの使い分け

SSD bundleはローカル全ブランチと未コミット作業の保全用です。GitHubにはcommit済みの変更だけが保存されます。両方を使う場合も、force push・履歴の書き換え・mainへの無断統合はしません。復元後に履歴を整理する前に、ブランチと差分を確認します。
