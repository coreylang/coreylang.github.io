# Rebuilds Christopher_Corey_Lang_Resume.pdf from print.html, the print friendly version.
# Run it after editing assets/content.js:
#   powershell -ExecutionPolicy Bypass -File tools\build-pdf.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$pdf = Join-Path $root 'Christopher_Corey_Lang_Resume.pdf'
$browser = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw 'Chrome or Edge is needed to build the PDF.' }

$work = Join-Path ([IO.Path]::GetTempPath()) ('resume-pdf-' + [guid]::NewGuid())
New-Item -ItemType Directory $work | Out-Null
try {
  $new = Join-Path $work 'resume.pdf'
  $page = ([Uri](Join-Path $root 'print.html')).AbsoluteUri
  Start-Process $browser -Wait -ArgumentList '--headless=new', '--disable-gpu', "--user-data-dir=`"$work\profile`"", '--virtual-time-budget=8000', "--print-to-pdf=`"$new`"", $page
  # A page that failed to load prints as an almost empty file, so keep the old PDF in that case.
  if (-not (Test-Path $new) -or (Get-Item $new).Length -lt 60KB) { throw 'The PDF came out empty. The existing file was not changed.' }
  Copy-Item $new $pdf -Force
  Write-Output "Saved $pdf"
} finally {
  Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
}
