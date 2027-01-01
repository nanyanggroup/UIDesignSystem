param(
  [string]$InputVideo,
  [string]$OutputDirectory,
  [string]$Ffmpeg = 'ffmpeg',
  [switch]$Help
)
$ErrorActionPreference = 'Stop'
if ($Help) { Write-Output 'make-evidence.ps1 -InputVideo <recording> -OutputDirectory <new-directory> [-Ffmpeg <exe>]'; exit 0 }
try {
  if (!$InputVideo -or !$OutputDirectory) { throw 'InputVideo and OutputDirectory are required.' }
  if (!(Test-Path -LiteralPath $InputVideo -PathType Leaf)) { throw "Video not found: $InputVideo" }
  if (Test-Path -LiteralPath $OutputDirectory) { throw 'Output directory already exists; choose a new one.' }
  $command = Get-Command $Ffmpeg -ErrorAction Stop
  $inputFile = (Resolve-Path -LiteralPath $InputVideo).Path
  $out = [IO.Path]::GetFullPath($OutputDirectory)
  New-Item -ItemType Directory -Path $out | Out-Null
  # First three seconds, 15 samples. Timestamp overlay is omitted for portable builds without drawtext.
  & $command.Source -nostdin -n -v error -i $inputFile -vf 'fps=5,scale=360:-1,tile=5x3' -frames:v 1 (Join-Path $out 'contact-sheet.png')
  if ($LASTEXITCODE -ne 0) { throw "Contact sheet failed: ffmpeg exit $LASTEXITCODE" }
  & $command.Source -nostdin -n -v error -i $inputFile -t 3 -filter_complex '[0:v]fps=12,scale=600:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse' -loop 0 (Join-Path $out 'motion.gif')
  if ($LASTEXITCODE -ne 0) { throw "GIF failed: ffmpeg exit $LASTEXITCODE" }
  Write-Output "Captured derivatives in $out. Open and inspect both; this script does not mark them reviewed."
} catch { Write-Error $_.Exception.Message -ErrorAction Continue; exit 1 }
