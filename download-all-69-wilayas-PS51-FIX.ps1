#requires -Version 5.1
$ErrorActionPreference = 'Stop'

# MOTATAWI-DZ | Search all 69 wilayas in one run.
# Wikimedia Commons only. Existing image entries are preserved when no suitable candidate is found.

$root = (Get-Location).Path
$component = Join-Path $root 'src\DiscoverAlgeria.jsx'
$publicDir = Join-Path $root 'public\wilayas'
$imagesPath = Join-Path $root 'src\wilayaImages.json'
$rightsPath = Join-Path $root 'src\wilayaImageRights.json'
$reportPath = Join-Path $root 'wilaya-images-all-69-review.csv'
$ua = 'MOTATAWI-DZ/1.0 (Wikimedia Commons image catalog)'

if (!(Test-Path $component)) { throw 'افتح PowerShell داخل مجلد المشروع الرئيسي؛ لم أجد src\DiscoverAlgeria.jsx.' }
New-Item -ItemType Directory -Force -Path $publicDir | Out-Null

# Official order 01-69. English terms are used for Commons search; Arabic names are JSON keys.
$wilayas = @(
  'أدرار|Adrar', 'الشلف|Chlef', 'الأغواط|Laghouat', 'أم البواقي|Oum El Bouaghi', 'باتنة|Batna',
  'بجاية|Bejaia', 'بسكرة|Biskra', 'بشار|Bechar', 'البليدة|Blida', 'البويرة|Bouira',
  'تمنراست|Tamanrasset', 'تبسة|Tebessa', 'تلمسان|Tlemcen', 'تيارت|Tiaret', 'تيزي وزو|Tizi Ouzou',
  'الجزائر|Algiers', 'الجلفة|Djelfa', 'جيجل|Jijel', 'سطيف|Setif', 'سعيدة|Saida',
  'سكيكدة|Skikda', 'سيدي بلعباس|Sidi Bel Abbes', 'عنابة|Annaba', 'قالمة|Guelma', 'قسنطينة|Constantine',
  'المدية|Medea', 'مستغانم|Mostaganem', 'المسيلة|M Sila', 'معسكر|Mascara', 'ورقلة|Ouargla',
  'وهران|Oran', 'البيض|El Bayadh', 'إليزي|Illizi', 'برج بوعريريج|Bordj Bou Arreridj', 'بومرداس|Boumerdes',
  'الطارف|El Tarf', 'تندوف|Tindouf', 'تيسمسيلت|Tissemsilt', 'الوادي|El Oued', 'خنشلة|Khenchela',
  'سوق أهراس|Souk Ahras', 'تيبازة|Tipaza', 'ميلة|Mila', 'عين الدفلى|Ain Defla', 'النعامة|Naama',
  'عين تموشنت|Ain Temouchent', 'غرداية|Ghardaia', 'غليزان|Relizane', 'تيميمون|Timimoun', 'برج باجي مختار|Bordj Badji Mokhtar',
  'أولاد جلال|Ouled Djellal', 'بني عباس|Beni Abbes', 'عين صالح|In Salah', 'عين قزام|In Guezzam', 'تقرت|Touggourt',
  'جانت|Djanet', "المغير|El M'Ghair", 'المنيعة|El Menia', 'أفلو|Aflou', 'بريكة|Barika',
  'القنطرة|El Kantara', 'بئر العاتر|Bir El Ater', 'العريشة|El Aricha', 'قصر الشلالة|Ksar Chellala', 'عين وسارة|Ain Oussera',
  'مسعد|Messaad', 'قصر البخاري|Ksar El Boukhari', 'بوسعادة|Bou Saada', 'الأبيض سيدي الشيخ|El Abiodh Sidi Cheikh'
)

function ConvertTo-Hashtable($v) {
  if ($null -eq $v) { return $null }
  if ($v -is [System.Management.Automation.PSCustomObject]) {
    $h = @{}; foreach ($prop in $v.PSObject.Properties) { $h[$prop.Name] = ConvertTo-Hashtable $prop.Value }; return $h
  }
  if ($v -is [System.Array]) { return ,@($v | ForEach-Object { ConvertTo-Hashtable $_ }) }
  return $v
}
function Read-JsonMap($path) {
  if (!(Test-Path $path)) { return @{} }
  $raw = Get-Content -Raw -Encoding UTF8 $path
  if ([string]::IsNullOrWhiteSpace($raw)) { return @{} }
  return ConvertTo-Hashtable ($raw | ConvertFrom-Json)
}
function Commons-Get([string]$url) {
  Invoke-RestMethod -Uri $url -Headers @{ 'User-Agent' = $ua } -TimeoutSec 45
}
function Clean-Text([string]$value) {
  if (!$value) { return '' }
  return (([Net.WebUtility]::HtmlDecode($value) -replace '<[^>]+>',' ') -replace '\s+',' ').Trim()
}

$images = Read-JsonMap $imagesPath
$rights = Read-JsonMap $rightsPath
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
if (Test-Path $imagesPath) { Copy-Item $imagesPath "$imagesPath.$stamp.bak" }
if (Test-Path $rightsPath) { Copy-Item $rightsPath "$rightsPath.$stamp.bak" }

$rows = [System.Collections.Generic.List[object]]::new()
$downloaded = 0
$kept = 0
$index = 0
foreach ($entry in $wilayas) {
  $index++
  $parts = $entry -split '\|', 2; $name = $parts[0]; $term = $parts[1]; $num = '{0:D2}' -f $index
  Write-Host "[$num/69] البحث عن صورة: $name ($term)" -ForegroundColor Cyan

  # Broad searches: don't require the words "Algeria" and province name together.
  $queries = @("$term", "$term Algeria", "`"$term Province`"")
  $all = @{}
  foreach ($queryText in $queries) {
    try {
      $q = [Uri]::EscapeDataString($queryText)
      $api = "https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&generator=search&gsrsearch=$q&gsrnamespace=6&gsrlimit=35&prop=imageinfo&iiprop=url%7Cextmetadata"
      $data = Commons-Get $api
      foreach ($page in @($data.query.pages)) { if ($page.title -and !$all.ContainsKey($page.title)) { $all[$page.title] = $page } }
    } catch { Write-Warning "تعذر أحد استعلامات $name : $($_.Exception.Message)" }
    Start-Sleep -Milliseconds 900
  }

  $candidates = @()
  foreach ($page in $all.Values) {
    if (!$page.imageinfo -or !$page.imageinfo[0].url) { continue }
    $ii = $page.imageinfo[0]; $meta = $ii.extmetadata
    $title = [string]$page.title
    $desc = ''; $artist = ''; $license = ''; $licenseUrl = ''; $credit = ''
    if ($meta) {
      if ($meta.ImageDescription) { $desc = Clean-Text ([string]$meta.ImageDescription.value) }
      if ($meta.Artist) { $artist = Clean-Text ([string]$meta.Artist.value) }
      if ($meta.LicenseShortName) { $license = [string]$meta.LicenseShortName.value }
      if ($meta.LicenseUrl) { $licenseUrl = [string]$meta.LicenseUrl.value }
      if ($meta.Credit) { $credit = Clean-Text ([string]$meta.Credit.value) }
    }
    $hay = ("$title $desc").ToLowerInvariant()
    $termNorm = $term.ToLowerInvariant()
    $isRaster = $title -match '\.(jpg|jpeg|png|webp|tif|tiff)$'
    $blocked = $hay -match '(coat of arms|logo|flag|map|location map|emblem|blason|armoiries|administrative map|seal|نسر|شعار|خريطة|علم)'
    if (!$isRaster -or $blocked -or !$license) { continue }

    $score = 0
    if ($hay.Contains($termNorm)) { $score += 5 }
    if ($hay.Contains('algeria') -or $hay.Contains('algérie')) { $score += 2 }
    if ($hay -match '(photograph|photo|view|landscape|city|town|village|mountain|desert|oasis|mosque|bridge|ruins|monument|street|river|lake|nature|parc|paysage|ville|village|photo)') { $score += 1 }
    if ($title -match '\.(jpg|jpeg)$') { $score += 1 }
    if ($score -ge 5) {
      $pageUrl = 'https://commons.wikimedia.org/wiki/' + [Uri]::EscapeDataString($title.Replace(' ','_'))
      $candidates += [pscustomobject]@{Score=$score;Title=$title;Description=$desc;Artist=$artist;License=$license;LicenseUrl=$licenseUrl;Credit=$credit;ImageUrl=$ii.url;PageUrl=$pageUrl}
    }
  }

  $best = $candidates | Sort-Object Score -Descending | Select-Object -First 1
  if (!$best) {
    $existing = $images[$name]
    if ($existing -and $existing.src) { $kept++ }
    $rows.Add([pscustomobject]@{Number=$num;Wilaya=$name;Status=$(if($existing -and $existing.src){'Existing image preserved - no new verified candidate'}else{'No suitable Commons candidate found'});Title='';License='';Source=''})
    Write-Host 'لم نعثر على مرشح مناسب؛ تم الإبقاء على الصورة الموجودة إن وجدت.' -ForegroundColor Yellow
    continue
  }

  $ext = [IO.Path]::GetExtension(([Uri]$best.ImageUrl).AbsolutePath).ToLowerInvariant()
  if ($ext -notmatch '^\.(jpg|jpeg|png|webp)$') { $ext = '.jpg' }
  $file = "wilaya-$num$ext"; $dest = Join-Path $publicDir $file
  try {
    Invoke-WebRequest -Uri $best.ImageUrl -Headers @{ 'User-Agent'=$ua } -TimeoutSec 60 -OutFile $dest
    $size = (Get-Item $dest).Length
    if ($size -lt 12000) { throw 'Downloaded file is too small to be a valid photo.' }
    # Check common image signatures; compatible with Windows PowerShell 5.1.
    $stream = [System.IO.File]::OpenRead($dest)
    try {
      $bytes = New-Object byte[] 12
      $read = $stream.Read($bytes, 0, 12)
    } finally { $stream.Dispose() }
    $isJpeg = ($read -ge 3 -and $bytes[0] -eq 0xFF -and $bytes[1] -eq 0xD8 -and $bytes[2] -eq 0xFF)
    $isPng = ($read -ge 8 -and $bytes[0] -eq 0x89 -and $bytes[1] -eq 0x50 -and $bytes[2] -eq 0x4E -and $bytes[3] -eq 0x47)
    $isWebp = ($read -ge 12 -and [Text.Encoding]::ASCII.GetString($bytes,0,4) -eq 'RIFF' -and [Text.Encoding]::ASCII.GetString($bytes,8,4) -eq 'WEBP')
    $isTiff = ($read -ge 4 -and (($bytes[0] -eq 0x49 -and $bytes[1] -eq 0x49 -and $bytes[2] -eq 0x2A -and $bytes[3] -eq 0x00) -or ($bytes[0] -eq 0x4D -and $bytes[1] -eq 0x4D -and $bytes[2] -eq 0x00 -and $bytes[3] -eq 0x2A)))
    if (!($isJpeg -or $isPng -or $isWebp -or $isTiff)) { throw 'Downloaded response is not a recognized image file.' }
    $images[$name] = @{src="/wilayas/$file"}
    $rights[$name] = @{title=$best.Title;artist=$best.Artist;source=$best.PageUrl;license=$best.License;licenseUrl=$best.LicenseUrl;credit=$best.Credit;description=$best.Description;sourceName='Wikimedia Commons';reviewStatus='Needs visual confirmation'}
    $downloaded++
    $rows.Add([pscustomobject]@{Number=$num;Wilaya=$name;Status='Downloaded - visual confirmation required';Title=$best.Title;License=$best.License;Source=$best.PageUrl})
    Write-Host "تم التنزيل: $file | $($best.License) | score $($best.Score)" -ForegroundColor Green
  } catch {
    Remove-Item $dest -Force -ErrorAction SilentlyContinue
    $rows.Add([pscustomobject]@{Number=$num;Wilaya=$name;Status="Download failed: $($_.Exception.Message)";Title=$best.Title;License=$best.License;Source=$best.PageUrl})
    Write-Warning "فشل تنزيل صورة $name"
  }
  Start-Sleep -Seconds 2
}

$images | ConvertTo-Json -Depth 30 | Set-Content -Path $imagesPath -Encoding UTF8
$rights | ConvertTo-Json -Depth 30 | Set-Content -Path $rightsPath -Encoding UTF8
$rows | Export-Csv -Path $reportPath -NoTypeInformation -Encoding UTF8
Write-Host "`nاكتمل البحث في الولايات الـ69. الصور الجديدة: $downloaded | الصور الموجودة التي تم الحفاظ عليها: $kept" -ForegroundColor Green
Write-Host "تقرير المراجعة: $reportPath" -ForegroundColor Green
Write-Host 'تنبيه: لا تعتمد الصور للنشر قبل فتحها بصرياً والتحقق من أنها تخص الولاية فعلاً. الحقوق محفوظة في wilayaImageRights.json.' -ForegroundColor Yellow
