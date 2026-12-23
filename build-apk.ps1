# Build & sign Android APK for Sophia Loren x Anita
# Usage: .\build-apk.ps1

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$androidDir = Join-Path $projectRoot "android"
$buildDir = Join-Path $androidDir "build"
$assetsDir = Join-Path $androidDir "assets"

$sdkRoot = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA\Android\Sdk" }
$buildTools = Join-Path $sdkRoot "build-tools\34.0.0"
$androidJar = Join-Path $sdkRoot "platforms\android-34\android.jar"

$aapt2 = Join-Path $buildTools "aapt2.exe"
$d8 = Join-Path $buildTools "d8.bat"
$zipalign = Join-Path $buildTools "zipalign.exe"
$apksigner = Join-Path $buildTools "apksigner.bat"

if (-not (Test-Path $androidJar)) { throw "android.jar not found at $androidJar" }
if (-not (Test-Path $aapt2)) { throw "aapt2.exe not found at $aapt2" }

Write-Host "1/6 Copying latest web game files into Android assets..."
if (Test-Path $assetsDir) { Remove-Item -Recurse -Force $assetsDir }
New-Item -ItemType Directory -Force -Path $assetsDir | Out-Null
foreach ($file in @("index.html", "styles.css", "audio.js", "cats.js", "game.js")) {
    Copy-Item (Join-Path $projectRoot $file) (Join-Path $assetsDir $file) -Force
}

Write-Host "2/6 Preparing build folders..."
if (Test-Path $buildDir) { Remove-Item -Recurse -Force $buildDir }
New-Item -ItemType Directory -Force -Path "$buildDir\compiled_res", "$buildDir\gen", "$buildDir\classes", "$buildDir\dex" | Out-Null

Write-Host "3/6 Compiling Android resources (aapt2)..."
& $aapt2 compile --dir "$androidDir\res" -o "$buildDir\compiled_res\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

& $aapt2 link `
    -I $androidJar `
    --manifest "$androidDir\AndroidManifest.xml" `
    --java "$buildDir\gen" `
    -A "$androidDir\assets" `
    -o "$buildDir\unsigned.apk" `
    "$buildDir\compiled_res\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

Write-Host "4/6 Compiling Java -> DEX (javac + d8)..."
$javaFiles = @(Get-ChildItem -Path "$androidDir\src", "$buildDir\gen" -Filter "*.java" -Recurse | Select-Object -ExpandProperty FullName)
& javac --release 11 -classpath $androidJar -d "$buildDir\classes" $javaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

$classFiles = @(Get-ChildItem -Path "$buildDir\classes" -Filter "*.class" -Recurse | Select-Object -ExpandProperty FullName)
& $d8 --min-api 24 --lib $androidJar --output "$buildDir\dex" $classFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

Write-Host "5/6 Packaging classes.dex & aligning APK..."
# Add classes.dex to unsigned.apk using jar utility from JDK
Push-Location "$buildDir\dex"
& jar uf "$buildDir\unsigned.apk" classes.dex
Pop-Location
if ($LASTEXITCODE -ne 0) { throw "jar uf failed" }

& $zipalign -f -p 4 "$buildDir\unsigned.apk" "$buildDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

Write-Host "6/6 Signing APK..."
$keystore = Join-Path $androidDir "sophia-anita-debug.keystore"
if (-not (Test-Path $keystore)) {
    & keytool -genkeypair -v `
        -keystore $keystore `
        -storepass "sophiaanita" `
        -alias "sophiaanita" `
        -keypass "sophiaanita" `
        -keyalg RSA -keysize 2048 -validity 10000 `
        -dname "CN=Sophia x Anita, OU=Game, O=Home, L=BR, S=SP, C=BR"
    if ($LASTEXITCODE -ne 0) { throw "keytool failed" }
}

$outputApk = Join-Path $projectRoot "SophiaXAnita.apk"
& $apksigner sign `
    --ks $keystore `
    --ks-pass "pass:sophiaanita" `
    --ks-key-alias "sophiaanita" `
    --key-pass "pass:sophiaanita" `
    --out $outputApk `
    "$buildDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "apksigner failed" }

& $apksigner verify --verbose $outputApk
if ($LASTEXITCODE -ne 0) { throw "APK verification failed" }

$sizeMB = [Math]::Round((Get-Item $outputApk).Length / 1KB, 1)
Write-Host ""
Write-Host "SUCCESS! APK ready at: $outputApk ($sizeMB KB)"
