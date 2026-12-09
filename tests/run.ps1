# テストページをヘッドレス Chrome で実行して、結果（<title> と <pre id="out">）を表示する。
# 例：
#   pwsh tests/run.ps1 data-check.html "only=L1,L2"
#   pwsh tests/run.ps1 smoke.html
param(
  [string]$Page = 'smoke.html',
  [string]$Query = '',
  [int]$Budget = 600000
)
$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$url = 'file:///' + ((Join-Path $here $Page) -replace '\\', '/')
if ($Query) { $url += '?' + $Query }
$out = Join-Path ([System.IO.Path]::GetTempPath()) ("ijc-test-" + [guid]::NewGuid().ToString('N') + '.html')
$profile = Join-Path ([System.IO.Path]::GetTempPath()) ("ijc-chrome-" + [guid]::NewGuid().ToString('N'))
$args = @('--headless=new', '--disable-gpu', '--allow-file-access-from-files', "--user-data-dir=$profile",
  "--virtual-time-budget=$Budget", '--dump-dom', $url)
Start-Process -FilePath $chrome -ArgumentList $args -RedirectStandardOutput $out -Wait -NoNewWindow
$dom = Get-Content $out -Raw -Encoding UTF8
Remove-Item $out -ErrorAction SilentlyContinue
Remove-Item $profile -Recurse -Force -ErrorAction SilentlyContinue
$title = [regex]::Match($dom, '<title>(.*?)</title>').Groups[1].Value
$ms = [regex]::Matches($dom, '<pre id="out"[^>]*>([\s\S]*?)</pre>')
$pre = if ($ms.Count) { $ms[$ms.Count - 1].Groups[1].Value } else { '' }
$pre = $pre -replace '&quot;', '"' -replace '&lt;', '<' -replace '&gt;', '>' -replace '&amp;', '&'
Write-Output "TITLE: $title"
Write-Output $pre
