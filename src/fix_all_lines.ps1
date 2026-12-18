cd "C:\Users\SMZ\Desktop\Motatawi-DZ - Copy\client"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$scriptPath = Join-Path (Get-Location) "fix_all_lines.ps1"

$code = @'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$appPath = Join-Path (Get-Location) "src\App.jsx"
$raw = [System.IO.File]::ReadAllText($appPath, [System.Text.Encoding]::UTF8)
$eol = if ($raw.Contains("`r`n")) { "`r`n" } else { "`n" }
$lines = $raw -split "\r?\n"

Write-Host "=== ALL LINES OF src/App.jsx (Total: $($lines.Count)) ==="
for ($i = 0; $i -lt $lines.Count; $i++) {
  Write-Host ("{0,4}: {1}" -f ($i + 1), $lines[$i])
}

Write-Host "=== INCOMPATIBLE / BROKEN LINES SCAN ==="
for ($i = 0; $i -lt $lines.Count; $i++) {
  $t = $lines[$i].Trim()
  if ($t -eq "</section>" -or $t -eq "<>" -or $t -eq "</>" -or $t -match "^:\s*['\"].*\}\s*$" -or $t -match "^\{\s*ar\s*$" -or $t -eq "]") {
    Write-Host ("Check line {0}: {1}" -f ($i + 1), $lines[$i])
  }
}

$fixed = [regex]::Replace(
  $raw,
  '\{\s*ar\s*(?://[^\r\n]*\r?\n\s*)?:\s*([^\r\n}]+)\}',
  '{ar ? $1 : $1}'
)

$fLines = $fixed -split "\r?\n"
$startIdx = -1
for ($i = 0; $i -lt $fLines.Count; $i++) {
  if ($fLines[$i] -like "*function AlgeriaIdentityHero*") {
    $startIdx = $i
    break
  }
}
if ($startIdx -ge 0) {
  $endIdx = -1
  for ($i = $startIdx + 1; $i -lt $fLines.Count; $i++) {
    if ($fLines[$i].Trim() -eq "}") {
      $endIdx = $i
      break
    }
  }
  $retIdx = -1
  if ($endIdx -gt $startIdx) {
    for ($i = $startIdx; $i -le $endIdx; $i++) {
      if ($fLines[$i] -like "*return (*") {
        $retIdx = $i
        break
      }
    }
  }
  if ($retIdx -ge 0 -and $endIdx -gt $retIdx) {
    $body = New-Object System.Collections.Generic.List[string]
    for ($i = $retIdx + 1; $i -lt $endIdx; $i++) {
      $trim = $fLines[$i].Trim()
      if ($trim -ne "<>" -and $trim -ne "</>" -and $trim -ne "</section>") {
        $body.Add($fLines[$i])
      }
    }
    $rebuilt = New-Object System.Collections.Generic.List[string]
    $rebuilt.Add($fLines[$startIdx])
    $rebuilt.Add($fLines[$retIdx])
    $rebuilt.Add("    <>")
    foreach ($b in $body) { $rebuilt.Add($b) }
    $rebuilt.Add("    </>")
    $rebuilt.Add("  )")
    $rebuilt.Add("}")

    $before = if ($startIdx -gt 0) { ([string]::Join($eol, $fLines[0..($startIdx - 1)])) + $eol } else { "" }
    $after = if ($endIdx + 1 -lt $fLines.Count) { $eol + ([string]::Join($eol, $fLines[($endIdx + 1)..($fLines.Count - 1)])) } else { "" }
    $fixed = $before + ([string]::Join($eol, $rebuilt)) + $after
  }
}

[System.IO.File]::WriteAllText($appPath, $fixed, $utf8NoBom)
Write-Host "ALL_INCOMPATIBLE_LINES_PROCESSED"

$env:NODE_OPTIONS = "--max-old-space-size=4096"
npm run build > build_output.txt 2>&1
if ($LASTEXITCODE -eq 0) {
  Write-Host "BUILD SUCCEEDED!"
  Get-Content -Path ".\build_output.txt" -Tail 12
  npx wrangler deploy
  if ($LASTEXITCODE -eq 0) {
    $res = Invoke-WebRequest -Uri "https://wild-firefly-483f.abdouaboud899.workers.dev" -UseBasicParsing
    "HTTP Status : " + $res.StatusCode
    "CSP         : " + $res.Headers["Content-Security-Policy"]
    "X-Frame     : " + $res.Headers["X-Frame-Options"]
    "X-Content   : " + $res.Headers["X-Content-Type-Options"]
    "Referrer    : " + $res.Headers["Referrer-Policy"]
  }
} else {
  Write-Host "Remaining build error (first 25 lines):"
  Get-Content -Path ".\build_output.txt" -TotalCount 25
}
'@

[System.IO.File]::WriteAllText($scriptPath, $code, $utf8NoBom)
powershell -NoProfile -ExecutionPolicy Bypass -File $scriptPath