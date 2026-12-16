# Rebuilds resume/Datri_Saranya_Saladi_Resume.pdf from resume/index.html
# using Microsoft Edge (or Chrome) in headless mode.
#
# Usage (from the datri-portfolio-v2 folder):
#   powershell -ExecutionPolicy Bypass -File tools\build-resume-pdf.ps1
#
# It starts a temporary local web server with Python, prints the page to PDF, then stops the server.

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root "resume\Datri_Saranya_Saladi_Resume.pdf"
$port = 5199

$browser = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $browser) { throw "Microsoft Edge or Google Chrome was not found." }

$server = Start-Process -FilePath "python" -ArgumentList @("-m", "http.server", $port, "--bind", "127.0.0.1") `
  -WorkingDirectory $root -WindowStyle Hidden -PassThru
try {
  Start-Sleep -Seconds 2
  $profileDir = Join-Path $env:TEMP "datri-resume-pdf-profile"
  $browserArgs = @(
    "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
    "--user-data-dir=`"$profileDir`"",
    "--print-to-pdf=`"$out`"",
    "http://127.0.0.1:$port/resume/"
  )
  $p = Start-Process -FilePath $browser -ArgumentList $browserArgs -Wait -PassThru
  if ($p.ExitCode -ne 0) { throw "Browser exited with code $($p.ExitCode)" }
  Write-Host "Saved $out"
}
finally {
  Stop-Process -Id $server.Id -ErrorAction SilentlyContinue
}
