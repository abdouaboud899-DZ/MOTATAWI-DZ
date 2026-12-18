$ErrorActionPreference = "Stop"

# Run this script from the project root (the folder containing package.json).
$Root = (Get-Location).Path
$Src = Join-Path $Root "src"
$DiscoverFile = Join-Path $Src "DiscoverAlgeria.jsx"
$ImageFolder = Join-Path $Root "public\wilayas"

if (!(Test-Path $DiscoverFile)) {
    Write-Host "ERROR: src\DiscoverAlgeria.jsx was not found. Open PowerShell in the project root." -ForegroundColor Red
    exit 1
}
New-Item -ItemType Directory -Force -Path $ImageFolder | Out-Null

# Read the existing Arabic wilaya names from the React component using UTF-8.
$jsx = [System.IO.File]::ReadAllText($DiscoverFile, [System.Text.Encoding]::UTF8)
$listMatch = [regex]::Match($jsx, '(?s)const\s+wilayas\s*=\s*\[(.*?)\]')
if (!$listMatch.Success) {
    Write-Host "ERROR: Could not find 'const wilayas = [...]' in DiscoverAlgeria.jsx." -ForegroundColor Red
    exit 1
}
$wilayaNames = [regex]::Matches($listMatch.Groups[1].Value, "'([^']+)'") |
    ForEach-Object { $_.Groups[1].Value }

if ($wilayaNames.Count -lt 58) {
    Write-Host "ERROR: Only $($wilayaNames.Count) wilaya names were read. No files were changed." -ForegroundColor Red
    exit 1
}

# English search terms in the same order as the official wilaya numbering.
$englishNames = @(
"Adrar","Chlef","Laghouat","Oum El Bouaghi","Batna","Bejaia","Biskra","Bechar","Blida","Bouira",
"Tamanrasset","Tebessa","Tlemcen","Tiaret","Tizi Ouzou","Algiers","Djelfa","Jijel","Setif","Saida",
"Skikda","Sidi Bel Abbes","Annaba","Guelma","Constantine","Medea","Mostaganem","M'Sila","Mascara","Ouargla",
"Oran","El Bayadh","Illizi","Bordj Bou Arreridj","Boumerdes","El Tarf","Tindouf","Tissemsilt","El Oued","Khenchela",
"Souk Ahras","Tipaza","Mila","Ain Defla","Naama","Ain Temouchent","Ghardaia","Relizane","Timimoun","Bordj Badji Mokhtar",
"Ouled Djellal","Beni Abbes","In Salah","In Guezzam","Touggourt","Djanet","El M'Ghair","El Menia",
"Aflou","Barika","El Kantara","Bir El Ater","El Aricha","Ksar Chellala","Ain Oussera","Messaad","Ksar El Boukhari",
"Bou Saada","El Abiodh Sidi Cheikh"
)

$api = "https://commons.wikimedia.org/w/api.php"
$headers = @{ "User-Agent" = "MOTATAWI-DZ/1.0 (educational cultural heritage project)" }

# Preserve existing valid entries; add/replace only images successfully downloaded.
$imageJsonPath = Join-Path $Src "wilayaImages.json"
$imageMap = @{}
if (Test-Path $imageJsonPath) {
    try {
        $existing = Get-Content -Raw -Encoding UTF8 $imageJsonPath | ConvertFrom-Json
        foreach ($property in $existing.PSObject.Properties) {
            $imageMap[$property.Name] = $property.Value
        }
    } catch {
        Write-Host "WARNING: Existing wilayaImages.json could not be read. A backup will be kept." -ForegroundColor Yellow
        Copy-Item $imageJsonPath ($imageJsonPath + ".backup") -Force
    }
}

$sourceMap = @{}
$sourcePath = Join-Path $Src "wilayaImageSources.json"
if (Test-Path $sourcePath) {
    try {
        $oldSources = Get-Content -Raw -Encoding UTF8 $sourcePath | ConvertFrom-Json
        foreach ($property in $oldSources.PSObject.Properties) {
            $sourceMap[$property.Name] = $property.Value
        }
    } catch {}
}

$missing = @()
$downloaded = 0
$total = [Math]::Min($wilayaNames.Count, $englishNames.Count)

for ($i = 0; $i -lt $total; $i++) {
    $number = "{0:D2}" -f ($i + 1)
    $arabic = $wilayaNames[$i]
    $english = $englishNames[$i]

    Write-Host ""
    Write-Host "[$number/$total] Searching: $arabic ($english)" -ForegroundColor Cyan

    try {
        # Search Commons for photographs whose file title identifies this wilaya.
        $searchTerms = @(
            "intitle:$english Algeria",
            "$english Algeria city",
            "$english Algeria landscape"
        )

        $chosen = $null
        foreach ($term in $searchTerms) {
            $params = @{
                action = "query"
                format = "json"
                generator = "search"
                gsrsearch = "filetype:bitmap $term"
                gsrnamespace = "6"
                gsrlimit = "30"
                prop = "imageinfo"
                iiprop = "url|extmetadata"
                iiurlwidth = "1400"
            }
            $query = ($params.GetEnumerator() | ForEach-Object {
                "$([uri]::EscapeDataString($_.Key))=$([uri]::EscapeDataString([string]$_.Value))"
            }) -join "&"

            $result = Invoke-RestMethod -Uri ($api + "?" + $query) -Headers $headers -TimeoutSec 45
            $files = @()
            if ($result.query -and $result.query.pages) {
                $files = @($result.query.pages.PSObject.Properties | ForEach-Object { $_.Value })
            }

            # Strict title match: do not silently use a photo of another wilaya.
            $escapedName = [regex]::Escape($english)
            $chosen = $files | Where-Object {
                $_.title -match $escapedName -and
                $_.imageinfo -and
                $_.imageinfo[0].url -match '\.(jpg|jpeg|png)(\?|$)'
            } | Select-Object -First 1

            if ($chosen) { break }
            Start-Sleep -Milliseconds 250
        }

        if (!$chosen) {
            $missing += "$number`t$arabic`t$english`tNo confidently matching file title found"
            Write-Host "No confidently matching photo found; left unchanged." -ForegroundColor Yellow
            continue
        }

        $info = $chosen.imageinfo[0]
        $downloadUrl = $info.thumburl
        if (!$downloadUrl) { $downloadUrl = $info.url }

        $extension = [IO.Path]::GetExtension(([uri]$downloadUrl).AbsolutePath).ToLowerInvariant()
        if ($extension -notin @(".jpg", ".jpeg", ".png")) {
            $missing += "$number`t$arabic`t$english`tUnsupported image format"
            continue
        }

        $fileName = "wilaya-$number$extension"
        $destination = Join-Path $ImageFolder $fileName
        Invoke-WebRequest -Uri $downloadUrl -OutFile $destination -Headers $headers -TimeoutSec 90

        if (!(Test-Path $destination) -or (Get-Item $destination).Length -lt 10000) {
            if (Test-Path $destination) { Remove-Item $destination -Force }
            throw "Downloaded file is missing or too small"
        }

        $imageMap[$arabic] = @{ src = "/wilayas/$fileName" }
        $meta = $info.extmetadata

        $author = "Not specified"
        $license = "Check source page"
        $licenseUrl = ""
        if ($meta.Artist) { $author = [string]$meta.Artist.value }
        if ($meta.LicenseShortName) { $license = [string]$meta.LicenseShortName.value }
        if ($meta.LicenseUrl) { $licenseUrl = [string]$meta.LicenseUrl.value }

        $sourceMap[$arabic] = @{
            number = $number
            file = $fileName
            source = $info.descriptionpage
            author = $author
            license = $license
            licenseUrl = $licenseUrl
        }

        $downloaded++
        Write-Host "Downloaded: $fileName" -ForegroundColor Green
        Start-Sleep -Milliseconds 500
    }
    catch {
        $missing += "$number`t$arabic`t$english`t$($_.Exception.Message)"
        Write-Host "Download/search error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Write UTF-8 JSON. Keep existing entries for any wilaya that was not found.
$imageJson = $imageMap | ConvertTo-Json -Depth 20
[System.IO.File]::WriteAllText($imageJsonPath, $imageJson, (New-Object System.Text.UTF8Encoding($false)))

$sourceJson = $sourceMap | ConvertTo-Json -Depth 20
[System.IO.File]::WriteAllText($sourcePath, $sourceJson, (New-Object System.Text.UTF8Encoding($false)))

$missingPath = Join-Path $Root "wilaya-images-review.txt"
$report = @("Number`tWilaya`tSearch term`tResult") + $missing
[System.IO.File]::WriteAllLines($missingPath, $report, (New-Object System.Text.UTF8Encoding($true)))

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "Finished. Newly downloaded images: $downloaded" -ForegroundColor Green
Write-Host "Review items / missing images: $($missing.Count)" -ForegroundColor Yellow
Write-Host "Images folder: public\wilayas"
Write-Host "Map file: src\wilayaImages.json"
Write-Host "Source/licence file: src\wilayaImageSources.json"
Write-Host "Review report: wilaya-images-review.txt"
Write-Host "============================================" -ForegroundColor Green
Write-Host "IMPORTANT: Open the review report and visually verify each photo before publishing."
