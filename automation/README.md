# AI 開発管理

## 起動と操作

Windows PowerShell から実行します。

```powershell
.\automation\start.ps1
.\automation\stop.ps1
.\automation\resume.ps1
.\automation\manager.ps1 -Action Status
```

`start.ps1` は承認済みで依存が満たされたタスクを開始します。`maxConcurrentTasks=1` なら1件を順に実行し、2〜4なら独立 worktree で指定数まで並行実行します。各タスク後に差分・テスト・Codex の読み取り専用レビューを行い、統合待ちレポートを作ります。自動で merge、push、公開はしません。

統合待ちタスクを入れるには `.\automation\integrate.ps1 -TaskId UI-001` を実行します。隔離 preview でマージ競合とテストを確認し、対象ブランチ・差分・レビュー結果を表示した後、`INTEGRATE <TaskId> INTO <branch>` と正確に入力した場合だけローカル merge します。公開や push は行いません。

初回利用前に、この `automation/` の設定・プロンプト・タスク台帳を作業ブランチへ commit してください。承認の変更やタスク追加も commit してから実行します。manager は作業開始時に基準ブランチの未コミット変更を検出すると安全のため停止します。`status.json`、ログ、レポート、停止要求はローカルだけに保存し、Git から除外します。

停止要求はファイルに記録され、manager が最大0.5秒以内に検出します。停止した CLI プロセスを終了し、worktree と作業中の変更を保持します。`resume.ps1` はその作業ブランチで続きを再実行します。manager が異常終了した場合は子プロセス ID を照合し、既存の AI プロセスが残っている間は二重起動を拒否します。

## タスクの追加

`tasks.json` に次の形の項目を追加してください。作成時は `approved` を `false` にし、ユーザーが内容と送信先を確認した後で `true` にします。承認済みタスクの指示とソースコードは割り当てた CLI へ渡されます。

既存計画から作成した担当別タスク案は [task-plan.json](task-plan.json) にあります。必要な案を `tasks.json` にコピーし、依存・ファイル・完了条件を確認してください。全タスク案は未承認で、manager は `tasks.json` だけを実行対象にします。

```json
[
  {
    "id": "UI-001",
    "approved": false,
    "title": "タスクの短い名前",
    "assignedTo": "claude1",
    "priority": 1,
    "dependencies": [],
    "editableFiles": ["js/screens/home.js"],
    "description": "作業の内容と制約",
    "completionCriteria": ["完了条件を具体的に書く"],
    "testProfile": "smoke",
    "unresolvedQuestions": []
  }
]
```

`assignedTo` は `claude1`、`claude2`、`claude3`、`codex` のいずれかです。`editableFiles` はリポジトリ相対の完全なファイル名で、ワイルドカードや親フォルダ参照は使えません。テストは `none`、`smoke`、`data-check`、`i18n-check` から選びます。優先度は小さい数字を先に処理します。依存タスクは実際の統合後に status.json の状態を `integrated` に更新すると実行可能になります。並列 batch では、同じ編集可能ファイルが含まれるタスクを同時に実行しません。

## GitHub からの復元

```powershell
.\automation\restore.ps1 -Branch main
 $desktop = [Environment]::GetFolderPath('Desktop')
 $target = Join-Path (Join-Path $desktop 'Japanese-Development') 'github-restore'
 .\automation\restore.ps1 -Branch claude/jlpt -Destination $target
```

復元先は新規ディレクトリに限定し、既存フォルダを上書きしません。GitHub に存在する remote branch だけを checkout し、clone・branch・clean 状態を確認します。未コミット変更や GitHub 未保存の branch は復元されません。外部接続はこのコマンドを実行したときだけ発生します。実行前に現在のフォルダと保存先を確認してください。

## SSD バックアップと別PC復元

外付けSSDの利用が学校の規則で許可されていることを確認し、SSD上に既存の保存先フォルダを用意してから実行します。ドライブ文字やユーザーフォルダの場所は固定しません。

```powershell
$ssdFolder = Read-Host 'SSD上の既存フォルダのパス'
.\automation\backup.ps1 -Destination $ssdFolder
```

バックアップにはGitの全ブランチ・タグ・履歴bundle、存在するworktreeごとの未コミット作業スナップショット、最小限のタスク状態を保存します。`.git` をコピーせず、新PCではbundleからGit worktreeを再作成します。消失したworktree登録は修理・削除せず、作業内容が残っている実在worktreeだけをスナップショット化します。

秘密情報・個人情報らしいファイルや内容を検出した場合、秘密の値を表示せずバックアップを中止します。AI CLIのログ・キャッシュ、APIキー、認証情報はバックアップしません。バックアップ処理で元の作業場所を移動・削除することはありません。詳細は [RESTORE-BACKUP.md](RESTORE-BACKUP.md) を参照してください。

別PCではバックアップに同梱された `restore-backup.ps1` を使い、新規の復元先を指定します。復元後は `git status` と `git worktree list`、`automation/backup-status-summary.json` を確認してから開発を再開します。CLIやランタイムの導入、各サービスへのログインは各PCの利用規則・規約に従って別途行ってください。

## 保護と制限

- 承認が `true` のタスク以外では AI CLI を起動しません。
- 起動前に基準ブランチと Git の未コミット変更を確認します。作業ツリーが汚れている場合は停止します。
- タスクごとのブランチと worktree を `%TEMP%\japanese-automation` 以下に作成します。完了後も差分確認用に保持します。
- 同時実行は `config.json` で1〜4件に設定できます。編集可能ファイルの重複するタスクは同じ batch に入れません。各タスク20分、1回45分、最大2試行に制限します。
- Claude は通常の permission mode、Codex は workspace-write sandbox で起動します。安全確認を無効化するオプションは使いません。承認待ちで応答しない場合はタイムアウトします。
- 承認済み作業では実装、指定テスト、上限内の修正を自律実行します。CLI権限は Claude が `--permission-mode default`、Codex実装が `workspace-write` と `--ask-for-approval on-request`、Codexレビューが `read-only` と `on-request` です。権限設定、ログイン状態、sandboxは変更しません。承認待ちが無人実行で解消できない場合はタイムアウトし、worktreeを保持して停止します。`never`、`--dangerously-*`、bypass系設定は使わず、ユーザーが設定した承認だけを使います。
- 設定したテストに失敗したタスク、許可ファイル外を編集したタスク、Codex レビューが通らないタスクは統合待ちにしません。
- CLI の契約プランをまたいで利用量・金額を正確に取得する方法がないため、費用上限は保証できません。時間と試行回数の上限を費用抑制の代わりとして使います。利用前に各 CLI のプラン・使用量を確認してください。
- 停止、実行ログ、テスト出力、レビュー結果は `status.json`、`logs/`、`reports/` に保存します。ログの代表的な認証値は伏せますが、秘密情報をタスクやソースコードに含めないでください。
- 過去の prunable worktree 登録は自動で消しません。
- 並列 worker ごとにローカル状態ファイルを分け、親 manager が完了結果を集約します。異常終了時は worker PID を確認し、実行中の worker や AI プロセスが残る場合、同じ worktree へ二重起動しません。
- 復元時、Git属性の改行設定と保存ファイルの改行が異なるtracked fileは、内容を保ったまま変更として表示されることがあります。自動破棄・正規化はしません。`git diff --ignore-space-at-eol` で確認し、意図を確認してから対応してください。manager は未コミット変更を検出すると開始しません。
- Gitのindex統計情報だけが古く、`git status` に出るが `git diff` は空という場合、manager は内容比較で見分けて続行できます。実際の差分、stage済み差分、未追跡ファイルが一つでもあれば従来どおり停止します。

並列度は `config.json` の `maxConcurrentTasks` に `1`〜`4` を設定します。変更後は `.\automation\manager.ps1 -Action SelfTest` を実行します。1・2・3・4 件の模擬 worker を順に走らせ、実測の最大同時数と完了検知を調べます。模擬 worker はアプリのファイルを変更せず、Claude／Codex CLI も呼びません。

## 次回の再開手順

1. 同じ PC なら `git status --short --branch` で branch と未コミット変更を確認します。未コミット変更を残したまま自動タスクを開始しないでください。
2. 初回は設定・共通ルール・担当プロンプト・task plan を確認し、ローカルの feature branch に commit します。GitHub へ保存する場合は、別途ユーザー承認を得てから最新 refs を確認し、新規 remote branch への通常 push を使います。
3. `task-plan.json` から実施するタスクを `tasks.json` にコピーし、担当・依存・ファイル・テスト条件を確認します。`approved:false` のまま内容をレビューし、ユーザーが承認したタスクだけ `true` にして commit します。
4. `manager.ps1 -Action SelfTest` を実行して1〜4並列の mock 検証を行い、`maxConcurrentTasks` を設定します。
5. `start.ps1` を実行し、`manager.ps1 -Action Status` と `reports/` を確認します。停止は `stop.ps1`、再開は `resume.ps1` です。
6. 統合を承認したタスクは `integrate.ps1 -TaskId <ID>` で preview とテストを確認し、表示された確認文を明示入力します。preview や内容を承認しない場合は入力せず終了します。

GitHub から別環境へ復元する場合は `restore.ps1 -Branch <GitHub上のbranch> -Destination <新規フォルダ>` を使います。未コミット変更や未 push の task branch は clone に含まれません。

## Git 履歴と GitHub 保存

現時点のローカル refs では、`main`（`4716e37`）と `origin/main`（`0f57488`）が親なしの別々の root commit で、共通祖先がありません。GitHub 側の `origin/claude/jlpt` には、`0f57488` とローカル側の `7e95927` を親に持つ `22a4e83` があります。これが2つの履歴を接続しています。

現在の feature branch `f3ea13c` と `origin/claude/jlpt` は `38ebfe4` を共有祖先とし、feature 側に1件、remote 側に6件の独自 commit があります。両側とも同じアプリ機能を広い範囲で変更しているため、単純な fast-forward ではありません。これはローカルの一括保存と GitHub 側の段階的な整理・教材更新が別々に積まれた状態に見えますが、操作した人や当時の意図までは Git だけでは特定できません。feature branch に upstream は設定されていません。remote refs は未 fetch のため、現在の GitHub 状態は未確認です。

履歴を揃える必要がある場合、まずユーザー承認後に `git fetch origin` し、`origin/claude/jlpt`、`origin/main`、feature のファイル差分を確認します。現状保存だけが目的なら、内容を commit した後、存在確認済みの新しい保存 branch へ通常の push を行うのが安全です。`--force`、reset、rebase、main への merge は行いません。既存 main 以外の履歴を接続する merge が必要なら、別の使い捨て worktree で衝突とテストを確認し、ユーザー承認後に行います。

現状、GitHub への push は行っていません。未コミットの `README.md`・`docs/PLAN.md` と未追跡の `automation/` はローカルだけにあります。保存承認後はこの差分をレビュー・commit し、その後で最新 refs を fetch して保存先の新規 branch を選びます。

## 状態

各タスクの状態は `status.json` に記録します。完了後の `awaiting-integration` はレビュー・テスト済みで、人による統合判断待ちです。統合後にだけ `integrated` と記録してください。未完了、失敗、停止の worktree は自動削除しません。
