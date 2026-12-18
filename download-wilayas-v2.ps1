#requires -Version 5.1
$ErrorActionPreference = "Stop"

# MOTATAWI-DZ - Safe Wikimedia Commons image collector
# Reads the 69 wilaya names from src\DiscoverAlgeria.jsx.
# Existing images are preserved. Only strong name matches are downloaded.
# Requests are sequential, throttled, and stop on repeated rate limiting.

$ProjectRoot = (Get-Location).Path
$ComponentPath = Join-Path $ProjectRoot "src\DiscoverAlgeria.jsx"
$PublicDir = Join-Path $ProjectRoot "public\wilayas"
$ImagesJsonPath = Join-Path $ProjectRoot "src\wilayaImages.json"
$SourcesJsonPath = Join-Path $ProjectRoot "src\wilayaImageSources.json"
$ReviewPath = Join-Path $ProjectRoot "wilaya-images-review-v2.csv"
$ContactEmail = "abdouaboud899@GMAIL.COM"
$UserAgent = "MOTATAWI-DZ-WilayaImages/2.0 (contact: $ContactEmail)"

if (!(Test-Path $ComponentPath)) {
    throw "لم أجد src\DiscoverAlgeria.jsx. افتح PowerShell داخل مجلد المشروع الرئيسي."
}
New-Item -ItemType Directory -Force -Path $PublicDir | Out-Null

$component = Get-Content -Raw -Encoding UTF8 $ComponentPath
$match = [regex]::Match($component, '(?s)const\s+wilayas\s*=\s*\[(.*?)\]')
if (!$match.Success) { throw "تعذر قراءة قائمة الولايات من DiscoverAlgeria.jsx." }
$wilayas = [regex]::Matches($match.Groups[1].Value, "'([^']+)'") | ForEach-Object { $_.Groups[1].Value }
if ($wilayas.Count -ne 69) { throw "وجدت $($wilayas.Count) ولاية وليس 69. أوقفت السكريبت لحماية البيانات." }

# English search labels in the same order as the 69 names in DiscoverAlgeria.jsx
$english = @(
"Adrar","Chlef","Laghouat","Oum El Bouaghi","Batna","Bejaia","Biskra","Bechar","Blida","Bouira",
"Tamanrasset"," Tebessa","Tlemcen","Tiaret","Tizi Ouzou","Algiers","Djelfa","Jijel","Setif","Saida",
"Skikda","Sidi Bel Abbes","Annaba","Guelma","Constantine","Medea","Mostaganem","M'Sila","Mascara","Ouargla",
"Oran","El Bayadh","Illizi","Bordj Bou Arreridj","Boumerdes","El Tarf","Tindouf","Tissemsilt","El Oued","Khenchela",
"Souk Ahras","Tipaza","Mila","Ain Defla","Naama","Ain Temouchent","Ghardaia","Relizane","Timimoun","Bordj Badji Mokhtar",
"Ouled Djellal","Beni Abbes","Ain Salah","Ain Guezzam","Touggourt","Djanet","El Meghaier","El Meniaa","Aflou","Barika",
"El Kantara","Bir El Ater","El Aricha","Ksar Chellala","Ain Oussera","Messaad","Ksar El Boukhari","Bou Saada","El Abiodh Sidi Cheikh"
)
if ($english.Count -ne 69) { throw "خطأ داخلي في قائمة أسماء البحث الإنجليزية." }

function Convert-ObjectToHashtable($value) {
    if ($null -eq $value) { return $null }
    if ($value -is [System.Management.Automation.PSCustomObject]) {
        $table = @{}
        foreach ($property in $value.PSObject.Properties) {
            $table[$property.Name] = Convert-ObjectToHashtable $property.Value
        }
        return $table
    }
    if ($value -is [System.Array]) {
        return ,@($value | ForEach-Object { Convert-ObjectToHashtable $_ })
    }
    return $value
}
function Read-JsonOrEmpty($path) {
    if (Test-Path $path) {
        $raw = Get-Content -Raw -Encoding UTF8 $path
        if ($raw.Trim()) { return (Convert-ObjectToHashtable ($raw | ConvertFrom-Json)) }
    }
    return @{}
}
$images = Read-JsonOrEmpty $ImagesJsonPath
$sources = Read-JsonOrEmpty $SourcesJsonPath

# Backups before changing either JSON file
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
if (Test-Path $ImagesJsonPath) { Copy-Item $ImagesJsonPath "$ImagesJsonPath.$stamp.bak" }
if (Test-Path $SourcesJsonPath) { Copy-Item $SourcesJsonPath "$SourcesJsonPath.$stamp.bak" }

$review = [System.Collections.Generic.List[object]]::new()
$downloaded = 0
$checked = 0

function Invoke-CommonsRequest([string]$uri) {
    $attempt = 0
    while ($attempt -lt 3) {
        $attempt++
        try {
            return Invoke-RestMethod -Uri $uri -Headers @{ "User-Agent" = $UserAgent } -TimeoutSec 45
        } catch {
            $status = 0
            $retryAfter = 0
            try { $status = [int]$_.Exception.Response.StatusCode } catch {}
            try { $retryAfter = [int]$_.Exception.Response.Headers["Retry-After"] } catch {}
            if ($status -eq 429 -or $status -eq 503) {
                if ($retryAfter -lt 1) { $retryAfter = [Math]::Min(180, 30 * [Math]::Pow(2, $attempt - 1)) }
                Write-Host "Rate limit ($status). انتظر $retryAfter ثانية..." -ForegroundColor Yellow
                Start-Sleep -Seconds $retryAfter
                if ($attempt -ge 3) { throw "استمر تقييد الطلبات بعد 3 محاولات؛ أوقفنا العمل احتراماً للخدمة." }
            } else {
                if ($attempt -ge 2) { throw }
                Start-Sleep -Seconds 8
            }
        }
    }
}

for ($i = 0; $i -lt 69; $i++) {
    $name = $wilayas[$i]
    $number = "{0:D2}" -f ($i + 1)
    $fileName = "wilaya-$number.jpg"

    # Keep a valid existing entry untouched.
    if ($images.ContainsKey($name) -and $images[$name].src) {
        Write-Host "[$number/69] $name : موجودة مسبقاً، تم الاحتفاظ بها." -ForegroundColor DarkGray
        continue
    }

    $checked++
    $term = $english[$i].Trim()
    $query = [Uri]::EscapeDataString("$term Algeria")
    $api = "https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&generator=search&gsrsearch=$query&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url%7Cextmetadata"
    Write-Host "[$number/69] Searching: $name ($term)" -ForegroundColor Cyan

    try {
        $response = Invoke-CommonsRequest $api
    } catch {
        Write-Host "توقف آمن: $($_.Exception.Message)" -ForegroundColor Red
        break
    }

    $pages = @()
    if ($response.query -and $response.query.pages) { $pages = @($response.query.pages) }
    $candidates = @()

    foreach ($page in $pages) {
        if (!$page.imageinfo -or !$page.imageinfo[0].url) { continue }
        $ii = $page.imageinfo[0]
        $meta = $ii.extmetadata
        $description = ""
        $artist = ""
        $license = ""
        $terms = ""
        if ($meta) {
            if ($meta.ImageDescription) { $description = [System.Net.WebUtility]::HtmlDecode([string]$meta.ImageDescription.value) }
            if ($meta.Artist) { $artist = [System.Net.WebUtility]::HtmlDecode([string]$meta.Artist.value) -replace '<[^>]+>','' }
            if ($meta.LicenseShortName) { $license = [string]$meta.LicenseShortName.value }
            if ($meta.UsageTerms) { $terms = [string]$meta.UsageTerms.value }
        }
        $haystack = ("$($page.title) $description").ToLowerInvariant()
        $englishMatch = $haystack.Contains($term.ToLowerInvariant())
        $arabicMatch = $haystack.Contains($name.ToLowerInvariant())
        $score = 0
        if ($englishMatch) { $score += 2 }
        if ($arabicMatch) { $score += 3 }
        if ($haystack.Contains("algeria")) { $score += 1 }

        $candidates += [pscustomobject]@{
            Score = $score
            Title = $page.title
            ImageUrl = $ii.url
            PageUrl = ("https://commons.wikimedia.org/wiki/" + [Uri]::EscapeDataString($page.title.Replace(" ", "_")))
            Artist = $artist
            License = $license
            UsageTerms = $terms
            Description = ($description -replace '\s+',' ').Trim()
        }
    }

    $best = $candidates | Sort-Object Score -Descending | Select-Object -First 1
    if ($best -and $best.Score -ge 3 -and $best.License) {
        try {
            $target = Join-Path $PublicDir $fileName
            # Verify response content is an image before saving.
            $web = Invoke-WebRequest -Uri $best.ImageUrl -Headers @{ "User-Agent" = $UserAgent } -TimeoutSec 60 -OutFile $target -PassThru
            $contentType = [string]$web.Headers["Content-Type"]
            $savedLength = (Get-Item $target).Length
            if ($web.StatusCode -eq 200 -and $contentType.StartsWith("image/") -and $savedLength -gt 15000) {
                $images[$name] = @{ src = "/wilayas/$fileName" }
                $sources[$name] = @{
                    file = "/wilayas/$fileName"
                    title = $best.Title
                    pageUrl = $best.PageUrl
                    imageUrl = $best.ImageUrl
                    photographer = $best.Artist
                    license = $best.License
                    usageTerms = $best.UsageTerms
                    description = $best.Description
                    source = "Wikimedia Commons"
                }
                $downloaded++
                Write-Host "Downloaded: $fileName | $($best.License)" -ForegroundColor Green
                $review.Add([pscustomobject]@{ Number=$number; Wilaya=$name; Status="Downloaded - verify visually"; Title=$best.Title; Photographer=$best.Artist; License=$best.License; Source=$best.PageUrl })
            } else {
                if (Test-Path $target) { Remove-Item $target -Force }
                $review.Add([pscustomobject]@{ Number=$number; Wilaya=$name; Status="Candidate rejected: not a valid image response"; Title=$best.Title; Photographer=$best.Artist; License=$best.License; Source=$best.PageUrl })
                Write-Host "لم يتم الحفظ: استجابة الصورة غير صالحة." -ForegroundColor Yellow
            }
        } catch {
            $review.Add([pscustomobject]@{ Number=$number; Wilaya=$name; Status="Download error"; Title=$best.Title; Photographer=$best.Artist; License=$best.License; Source=$best.PageUrl })
            Write-Host "Download error: $($_.Exception.Message)" -ForegroundColor Yellow
        }
    } else {
        $review.Add([pscustomobject]@{ Number=$number; Wilaya=$name; Status="Needs manual review - no confident match"; Title=$(if($best){$best.Title}else{""}); Photographer=$(if($best){$best.Artist}else{""}); License=$(if($best){$best.License}else{""}); Source=$(if($best){$best.PageUrl}else{""}) })
        Write-Host "لا توجد مطابقة موثوقة؛ أضيفت للمراجعة." -ForegroundColor Yellow
    }

    # Slow, sequential requests; do not parallelize.
    Start-Sleep -Seconds 12
}

$images | ConvertTo-Json -Depth 20 | Set-Content -Path $ImagesJsonPath -Encoding UTF8
$sources | ConvertTo-Json -Depth 20 | Set-Content -Path $SourcesJsonPath -Encoding UTF8
$review | Export-Csv -Path $ReviewPath -NoTypeInformation -Encoding UTF8

Write-Host ""
Write-Host "انتهى الفحص." -ForegroundColor Green
Write-Host "صور جديدة: $downloaded"
Write-Host "ولايات تم البحث عنها: $checked"
Write-Host "ملف مراجعة النتائج: $ReviewPath"
Write-Host "ملف مصادر الصور: $SourcesJsonPath"
Write-Host "احتفظنا بالصور الموجودة وأنشأنا نسخاً احتياطية من ملفات JSON."
Write-Host "مهم: راجع الصور بصرياً قبل اعتمادها؛ السكريبت لا يضمن أن كل نتيجة تمثل الولاية فعلاً."
