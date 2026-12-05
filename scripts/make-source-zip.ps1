$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$ProjectName = Split-Path -Leaf $ProjectRoot
$OutputDirectory = Split-Path -Parent $ProjectRoot
$Timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$ArchivePath = Join-Path $OutputDirectory "$ProjectName-source-$Timestamp.zip"
$StageRoot = Join-Path $env:TEMP "$ProjectName-source-$Timestamp"
$StageProject = Join-Path $StageRoot $ProjectName
$ExcludedDirectories = @('node_modules', 'dist', '.git', 'coverage', 'playwright-report', 'test-results')

New-Item -ItemType Directory -Path $StageProject -Force | Out-Null

$Directories = Get-ChildItem -LiteralPath $ProjectRoot -Recurse -Directory | Where-Object {
    $RelativePath = $_.FullName.Substring($ProjectRoot.Length).TrimStart('\', '/')
    $Parts = $RelativePath -split '[\\/]'
    -not ($Parts | Where-Object { $ExcludedDirectories -contains $_ })
}
foreach ($Directory in $Directories) {
    $RelativePath = $Directory.FullName.Substring($ProjectRoot.Length).TrimStart('\', '/')
    New-Item -ItemType Directory -Path (Join-Path $StageProject $RelativePath) -Force | Out-Null
}

$Files = Get-ChildItem -LiteralPath $ProjectRoot -Recurse -File | Where-Object {
    $RelativePath = $_.FullName.Substring($ProjectRoot.Length).TrimStart('\', '/')
    $Parts = $RelativePath -split '[\\/]'
    $Excluded = [bool]($Parts | Where-Object { $ExcludedDirectories -contains $_ })
    -not $Excluded -and $_.Name -ne '.env' -and $_.Name -notmatch '^\.env\.(?!example$)' -and $_.Extension -ne '.zip'
}

foreach ($File in $Files) {
    $RelativePath = $File.FullName.Substring($ProjectRoot.Length).TrimStart('\', '/')
    $Destination = Join-Path $StageProject $RelativePath
    $DestinationDirectory = Split-Path -Parent $Destination
    New-Item -ItemType Directory -Path $DestinationDirectory -Force | Out-Null
    Copy-Item -LiteralPath $File.FullName -Destination $Destination -Force
}

if (Test-Path -LiteralPath $ArchivePath) { Remove-Item -LiteralPath $ArchivePath -Force }
Compress-Archive -Path (Join-Path $StageRoot '*') -DestinationPath $ArchivePath -CompressionLevel Optimal
Remove-Item -LiteralPath $StageRoot -Recurse -Force
Write-Host "Source archive created: $ArchivePath" -ForegroundColor Green
