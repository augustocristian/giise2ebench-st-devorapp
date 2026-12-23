<#
.SYNOPSIS
    Deploys the DevorApp SUT with Docker Compose. All GIISE2EBench demonstrators share this interface.

.DESCRIPTION
    Documentation: https://github.com/augustocristian/giise2ebench#deployment-of-the-suts

    up       fetch the SUT if needed, build, start and wait until it answers (default)
    down     stop the SUT and delete its data
    logs     print the logs of the SUT
    build    build the images of the SUT
    images   list the images built by "build"
    fetch    download the SUT again (only for SUTs that are not committed)

.EXAMPLE
    .\deploy.ps1
.EXAMPLE
    .\deploy.ps1 down
#>
param(
    [Parameter(Position = 0)]
    [ValidateSet("up", "down", "logs", "build", "images", "fetch")]
    [string]$Command = "up",
    [switch]$NoBuild
)

Set-Location $PSScriptRoot

# -- SUT configuration (the only block that differs between demonstrators) ----
$Project = "devorapp"
$Url = "http://localhost"
$ComposeArgs = @("-f", "sut/docker-compose.yml", "-f", "sut/docker-compose.dev.override.yml")
$Services = @()
$Images = @("devorapp/backend:local", "devorapp/frontend:local", "devorapp/keras-api:local", "devorapp/gplaces-mock:local", "devorapp/firebase-emulator:local")
function Test-Ready {
    (Test-Url "http://localhost:8000/health") -and (Test-Url $Url)
}
function Test-SutPresent { Test-Path "sut/docker-compose.yml" }
function Get-Sut([switch]$Force) {
    if (-not (Test-SutPresent)) { Write-Error "sut/docker-compose.yml not found."; exit 1 }
}
function Complete-Up { }

# -- Common to every demonstrator ---------------------------------------------
function Invoke-Compose {
    docker compose -p $Project @ComposeArgs @args
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

# curl.exe accepts the self-signed certificates of the SUTs on every PowerShell version.
function Test-Url([string]$Address) {
    curl.exe -ksf -o NUL --max-time 5 $Address
    return $LASTEXITCODE -eq 0
}

switch ($Command) {
    "images" { $Images }
    "fetch"  { Get-Sut -Force }
    "build"  { Get-Sut; Invoke-Compose build }
    "logs"   { if (Test-SutPresent) { Invoke-Compose logs --no-color } }
    "down"   { if (Test-SutPresent) { Invoke-Compose down -v --remove-orphans } }
    "up" {
        Get-Sut
        $buildFlag = if ($NoBuild) { "--no-build" } else { "--build" }
        Invoke-Compose up -d $buildFlag @Services
        Write-Host "==> Waiting for the SUT ($Url)"
        $watch = [System.Diagnostics.Stopwatch]::StartNew()
        while (-not (Test-Ready)) {
            if ($watch.Elapsed.TotalSeconds -ge 300) {
                Invoke-Compose ps -a
                Invoke-Compose logs --no-color --tail 100
                Write-Error "The SUT did not become ready within 5 minutes."
                exit 1
            }
            Start-Sleep -Seconds 5
        }
        Complete-Up
        Write-Host "==> SUT ready after $([int]$watch.Elapsed.TotalSeconds)s: $Url"
    }
}
