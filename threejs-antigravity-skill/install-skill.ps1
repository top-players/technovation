$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'threejs-expert'
$targetRoot = Join-Path (Get-Location) '.agents\skills'
$target = Join-Path $targetRoot 'threejs-expert'

if (-not (Test-Path (Join-Path $source 'SKILL.md'))) {
    throw "Cannot find SKILL.md at $source. Extract the complete ZIP before running this script."
}

New-Item -ItemType Directory -Force -Path $targetRoot | Out-Null
if (Test-Path $target) {
    Write-Host "Updating existing skill at $target"
    Remove-Item -Recurse -Force $target
}
Copy-Item -Recurse -Force $source $target
Write-Host "Three.js Expert skill installed at: $target"
Write-Host "Restart Antigravity or reload customizations to discover it."
