param()
$ErrorActionPreference = 'Stop'
& (Join-Path $PSScriptRoot 'manager.ps1') -Action Start
exit $LASTEXITCODE
