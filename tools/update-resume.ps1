# Puts your latest resume PDF at the site root as resume.pdf,
# so it is served at <your-domain>/resume.pdf.
#
#   Use the newest PDF in 04_Career\my_resume :   .\tools\update-resume.ps1
#   Use a specific file:                   .\tools\update-resume.ps1 -Path "C:\path\to\My Resume.pdf"
#
# "Newest" means the date the PDF itself was made (written inside the file by
# LaTeX / Word / etc.), because copying or downloading a file changes its
# Windows date. If a PDF has no such date, its Windows date is used.
# After running it, commit and push for the change to go live.

param(
  [string]$Path,
  [string]$Folder = (Join-Path $PSScriptRoot "..\..\..\04_Career\my_resume")
)

$ErrorActionPreference = "Stop"
$siteRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$target = Join-Path $siteRoot "resume.pdf"

function Get-PdfMadeDate([string]$file) {
  # The date sits near the start or end of the file as /CreationDate (D:YYYYMMDDHHmmSS...)
  $bytes = [System.IO.File]::ReadAllBytes($file)
  $text = [System.Text.Encoding]::ASCII.GetString($bytes)
  $m = [regex]::Matches($text, "/(?:CreationDate|ModDate)\s*\(D:(\d{14})")
  if ($m.Count -gt 0) {
    $latest = ($m | ForEach-Object { $_.Groups[1].Value } | Sort-Object | Select-Object -Last 1)
    return [datetime]::ParseExact($latest, "yyyyMMddHHmmss", $null)
  }
  return (Get-Item $file).LastWriteTime
}

if ($Path) {
  if (-not (Test-Path $Path)) { throw "File not found: $Path" }
  $source = Get-Item $Path
} else {
  if (-not (Test-Path $Folder)) { throw "Folder not found: $Folder  (pass -Path instead)" }
  $source = Get-ChildItem $Folder -Filter *.pdf |
    Sort-Object { Get-PdfMadeDate $_.FullName } |
    Select-Object -Last 1
  if (-not $source) { throw "No PDF files in $Folder" }
}

$made = Get-PdfMadeDate $source.FullName
Copy-Item $source.FullName $target -Force
Write-Host ("resume.pdf  <-  {0}  (made {1:d MMM yyyy})" -f $source.Name, $made)
Write-Host "Now commit and push for <your-domain>/resume.pdf to show it."
