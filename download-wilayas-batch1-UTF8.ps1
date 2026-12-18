#requires -Version 5.1
$ErrorActionPreference = 'Stop'

# MOTATAWI-DZ | Batch 1: official wilayas 01-10
# Searches Wikimedia Commons, saves only strong photo matches, and records attribution.
# Existing files/manifests are backed up before any change.

$root = (Get-Location).Path
$component = Join-Path $root 'src\DiscoverAlgeria.jsx'
$publicDir = Join-Path $root 'public\wilayas'
$imagesPath = Join-Path $root 'src\wilayaImages.json'
$rightsPath = Join-Path $root 'src\wilayaImageRights.json'
$reportPath = Join-Path $root 'wilaya-images-batch1-review.csv'
$ua = 'MOTATAWI-DZ/1.0 (Wikimedia Commons image catalog; contact project administrator)'

if (!(Test-Path $component)) { throw 'افتح PowerShell داخل مجلد المشروع الرئيسي؛ لم أجد src\DiscoverAlgeria.jsx.' }
New-Item -ItemType Directory -Force -Path $publicDir | Out-Null

$names = @('أدرار','الشلف','الأغواط','أم البواقي','باتنة','بجاية','بسكرة','بشار','البليدة','البويرة')
$english = @('Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Bejaia','Biskra','Bechar','Blida','Bouira')

function ConvertTo-Hashtable($v) {
  if ($null -eq $v) { return $null }
  if ($v -is [System.Management.Automation.PSCustomObject]) {
    $h = @{}; foreach ($p in $v.PSObject.Properties) { $h[$p.Name] = ConvertTo-Hashtable $p.Value }; return $h
  }
  if ($v -is [System.Array]) { return ,@($v | ForEach-Object { ConvertTo-Hashtable $_ }) }
  return $v
}
function Read-JsonMap($path) {
  if (!(Test-Path $path)) { return @{} }
  $raw = Get-Content -Raw -Encoding UTF8 $path
  if (!$raw.Trim()) { return @{} }
  return ConvertTo-Hashtable ($raw | ConvertFrom-Json)
}
function Commons-Get([string]$url) {
  Invoke-RestMethod -Uri $url -Headers @{ 'User-Agent' = $ua } -TimeoutSec 45
}

$images = Read-JsonMap $imagesPath
$rights = Read-JsonMap $rightsPath
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
if (Test-Path $imagesPath) { Copy-Item $imagesPath "$imagesPath.$stamp.bak" }
if (Test-Path $rightsPath) { Copy-Item $rightsPath "$rightsPath.$stamp.bak" }

$rows = [System.Collections.Generic.List[object]]::new()
$downloaded = 0
for ($i=0; $i -lt 10; $i++) {
  $name = $names[$i]; $term = $english[$i]; $num = '{0:D2}' -f ($i+1)
  Write-Host "[$num/10] البحث عن صورة فوتوغرافية: $name ($term)" -ForegroundColor Cyan
  $q = [Uri]::EscapeDataString("$term Algeria photograph")
  $api = "https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&generator=search&gsrsearch=$q&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url%7Cextmetadata"
  try { $data = Commons-Get $api } catch { Write-Warning "تعذر البحث: $($_.Exception.Message)"; $rows.Add([pscustomobject]@{Number=$num;Wilaya=$name;Status='Search failed';Title='';License='';Source=''}); continue }

  $candidates = @()
  foreach ($p in @($data.query.pages)) {
    if (!$p.imageinfo -or !$p.imageinfo[0].url) { continue }
    $ii = $p.imageinfo[0]; $m = $ii.extmetadata
    $title = [string]$p.title
    $desc = ''; $artist = ''; $license = ''; $licenseUrl = ''; $credit = ''
    if ($m) {
      if ($m.ImageDescription) { $desc = [Net.WebUtility]::HtmlDecode([string]$m.ImageDescription.value) -replace '<[^>]+>',' ' }
      if ($m.Artist) { $artist = [Net.WebUtility]::HtmlDecode([string]$m.Artist.value) -replace '<[^>]+>',' ' }
      if ($m.LicenseShortName) { $license = [string]$m.LicenseShortName.value }
      if ($m.LicenseUrl) { $licenseUrl = [string]$m.LicenseUrl.value }
      if ($m.Credit) { $credit = [Net.WebUtility]::HtmlDecode([string]$m.Credit.value) -replace '<[^>]+>',' ' }
    }
    $hay = ("$title $desc").ToLowerInvariant()
    $termNorm = $term.ToLowerInvariant()
    $isSvg = $title -match '\.(svg|pdf)$'
    $isLogo = $hay -match '(coat of arms|logo|flag|map|location map|emblem|blason|armoiries|carte administrative)'
    $hasName = $hay.Contains($termNorm)
    $hasAlgeria = $hay.Contains('algeria') -or $hay.Contains('algérie')
    $isPhoto = !$isSvg -and !$isLogo -and ($title -match '\.(jpg|jpeg|png|webp|tif|tiff)$')
    $score = 0; if ($hasName) {$score += 3}; if ($hasAlgeria) {$score += 2}; if ($isPhoto) {$score += 2}
    if ($license) {
      $page = 'https://commons.wikimedia.org/wiki/' + [Uri]::EscapeDataString($title.Replace(' ','_'))
      $candidates += [pscustomobject]@{Score=$score;Title=$title;Description=($desc -replace '\s+',' ').Trim();Artist=($artist -replace '\s+',' ').Trim();License=$license;LicenseUrl=$licenseUrl;Credit=($credit -replace '\s+',' ').Trim();ImageUrl=$ii.url;PageUrl=$page;IsPhoto=$isPhoto;HasName=$hasName;HasAlgeria=$hasAlgeria}
    }
  }
  $best = $candidates | Where-Object { $_.IsPhoto -and $_.HasName -and $_.HasAlgeria -and $_.Score -ge 7 } | Sort-Object Score -Descending | Select-Object -First 1
  if (!$best) {
    $maybe = $candidates | Sort-Object Score -Descending | Select-Object -First 1
    $rows.Add([pscustomobject]@{Number=$num;Wilaya=$name;Status='Needs manual visual review - no strict match';Title=$(if($maybe){$maybe.Title}else{''});License=$(if($maybe){$maybe.License}else{''});Source=$(if($maybe){$maybe.PageUrl}else{''})})
    Write-Host 'لم نعثر على صورة تطابق الشروط الصارمة؛ لم يتم تنزيل صورة تخمينية.' -ForegroundColor Yellow
  } else {
    $ext = [IO.Path]::GetExtension(([Uri]$best.ImageUrl).AbsolutePath)
    if ($ext -notmatch '^\.(jpg|jpeg|png|webp)$') { $ext = '.jpg' }
    $file = "wilaya-$num$ext"; $dest = Join-Path $publicDir $file
    try {
      $resp = Invoke-WebRequest -Uri $best.ImageUrl -Headers @{ 'User-Agent'=$ua } -TimeoutSec 60 -OutFile $dest -PassThru
      $type = [string]$resp.Headers['Content-Type']; $size = (Get-Item $dest).Length
      if ($resp.StatusCode -eq 200 -and $type.StartsWith('image/') -and $size -gt 12000) {
        $images[$name] = @{src="/wilayas/$file"}
        $rights[$name] = @{title=$best.Title;artist=$best.Artist;source=$best.PageUrl;license=$best.License;licenseUrl=$best.LicenseUrl;credit=$best.Credit;description=$best.Description;sourceName='Wikimedia Commons';reviewStatus='Needs visual confirmation'}
        $downloaded++
        $rows.Add([pscustomobject]@{Number=$num;Wilaya=$name;Status='Downloaded - visually verify before publication';Title=$best.Title;License=$best.License;Source=$best.PageUrl})
        Write-Host "تم التنزيل: $file | $($best.License)" -ForegroundColor Green
      } else {
        Remove-Item $dest -Force -ErrorAction SilentlyContinue
        $rows.Add([pscustomobject]@{Number=$num;Wilaya=$name;Status='Rejected invalid image response';Title=$best.Title;License=$best.License;Source=$best.PageUrl})
      }
    } catch { $rows.Add([pscustomobject]@{Number=$num;Wilaya=$name;Status="Download failed: $($_.Exception.Message)";Title=$best.Title;License=$best.License;Source=$best.PageUrl}) }
  }
  Start-Sleep -Seconds 8
}

$images | ConvertTo-Json -Depth 20 | Set-Content -Path $imagesPath -Encoding UTF8
$rights | ConvertTo-Json -Depth 20 | Set-Content -Path $rightsPath -Encoding UTF8
$rows | Export-Csv -Path $reportPath -NoTypeInformation -Encoding UTF8
Write-Host "`nاكتملت الدفعة الأولى. الصور الجديدة: $downloaded من 10." -ForegroundColor Green
Write-Host "راجع التقرير: $reportPath"
Write-Host 'ملاحظة: راجع كل صورة بصرياً قبل اعتمادها؛ لا تنشر صورة لمجرد أن اسم الولاية ظهر في وصفها.' -ForegroundColor Yellow
