```powershell
@'
import fs from "node:fs/promises";

const API = "https://commons.wikimedia.org/w/api.php";
const OUTPUT = "./src/wilayaImages.json";

const wilayas = [
[1,"أدرار","Adrar"],[2,"الشلف","Chlef"],
[3,"الأغواط","Laghouat"],[4,"أم البواقي","Oum El Bouaghi"],
[5,"باتنة","Batna"],[6,"بجاية","Bejaia"],
[7,"بسكرة","Biskra"],[8,"بشار","Bechar"],
[9,"البليدة","Blida"],[10,"البويرة","Bouira"],
[11,"تمنراست","Tamanrasset"],[12,"تبسة","Tebessa"],
[13,"تلمسان","Tlemcen"],[14,"تيارت","Tiaret"],
[15,"تيزي وزو","Tizi Ouzou"],[16,"الجزائر","Algiers"],
[17,"الجلفة","Djelfa"],[18,"جيجل","Jijel"],
[19,"سطيف","Setif"],[20,"سعيدة","Saida"],
[21,"سكيكدة","Skikda"],[22,"سيدي بلعباس","Sidi Bel Abbes"],
[23,"عنابة","Annaba"],[24,"قالمة","Guelma"],
[25,"قسنطينة","Constantine"],[26,"المدية","Medea"],
[27,"مستغانم","Mostaganem"],[28,"المسيلة","M'Sila"],
[29,"معسكر","Mascara"],[30,"ورقلة","Ouargla"],
[31,"وهران","Oran"],[32,"البيض","El Bayadh"],
[33,"إليزي","Illizi"],[34,"برج بوعريريج","Bordj Bou Arreridj"],
[35,"بومرداس","Boumerdes"],[36,"الطارف","El Tarf"],
[37,"تندوف","Tindouf"],[38,"تيسمسيلت","Tissemsilt"],
[39,"الوادي","El Oued"],[40,"خنشلة","Khenchela"],
[41,"سوق أهراس","Souk Ahras"],[42,"تيبازة","Tipaza"],
[43,"ميلة","Mila"],[44,"عين الدفلى","Ain Defla"],
[45,"النعامة","Naama"],[46,"عين تموشنت","Ain Temouchent"],
[47,"غرداية","Ghardaia"],[48,"غليزان","Relizane"],
[49,"تيميمون","Timimoun"],[50,"برج باجي مختار","Bordj Badji Mokhtar"],
[51,"أولاد جلال","Ouled Djellal"],[52,"بني عباس","Beni Abbes"],
[53,"عين صالح","In Salah"],[54,"عين قزام","In Guezzam"],
[55,"تقرت","Touggourt"],[56,"جانت","Djanet"],
[57,"المغير","El Meghaier"],[58,"المنيعة","El Meniaa"],
[59,"آفلو","Aflou"],[60,"بريكة","Barika"],
[61,"القنطرة","El Kantara"],[62,"بئر العاتر","Bir El Ater"],
[63,"العريشة","El Aricha"],[64,"قصر الشلالة","Ksar Chellala"],
[65,"عين وسارة","Ain Oussera"],[66,"مسعد","Messaad"],
[67,"قصر البخاري","Ksar El Boukhari"],[68,"بوسعادة","Bousaada"],
[69,"الأبيض سيدي الشيخ","El Abiodh Sidi Cheikh"]
];

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function api(params) {
  const url = new URL(API);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");
  url.searchParams.set("maxlag", "5");

  for (let attempt = 1; attempt <= 7; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "MOTATAWI-DZ/1.0 (Algeria volunteer project)"
        },
        signal: AbortSignal.timeout(30000)
      });

      if (response.status === 429 || response.status === 503) {
        const retry = response.headers.get("retry-after");
        const wait = retry
          ? Number(retry) * 1000
          : Math.min(attempt * 20000, 120000);

        console.log("Wikimedia busy. Waiting " + wait / 1000 + " seconds...");
        await sleep(wait);
        continue;
      }

      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }

      return await response.json();

    } catch (error) {
      if (attempt === 7) throw error;

      console.log("Retry " + attempt + ": " + error.message);
      await sleep(Math.min(attempt * 15000, 90000));
    }
  }

  throw new Error("Request failed");
}

async function searchImages(name) {
  const data = await api({
    action: "query",
    generator: "search",
    gsrsearch: name + " Algeria",
    gsrnamespace: "6",
    gsrlimit: "15",
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "1200"
  });

  const pages = Object.values(data.query?.pages || {});
  const images = [];

  for (const page of pages) {
    const info = page.imageinfo?.[0];

    if (!info || !info.url) continue;

    const meta = info.extmetadata || {};

    images.push({
      src: info.thumburl || info.url,
      original: info.url,
      title: page.title.replace("File:", ""),
      photographer: meta.Artist?.value || "",
      license: meta.LicenseShortName?.value || "",
      licenseUrl: meta.LicenseUrl?.value || "",
      source: "Wikimedia Commons",
      sourcePage:
        "https://commons.wikimedia.org/wiki/" +
        encodeURIComponent(page.title.replaceAll(" ", "_"))
    });
  }

  return images.slice(0, 8);
}

async function main() {
  await fs.mkdir("./src", { recursive: true });

  let oldData = {};

  try {
    oldData = JSON.parse(await fs.readFile(OUTPUT, "utf8"));
  } catch {
    console.log("Creating new database.");
  }

  const result = { ...oldData };
  let success = 0;
  let failed = 0;

  console.log("================================");
  console.log("MOTATAWI-DZ IMAGE COLLECTOR");
  console.log("================================");

  for (const [code, arabic, english] of wilayas) {
    console.log("");
    console.log("[" + code + "/69] " + arabic);

    try {
      const images = await searchImages(english);

      if (images.length > 0) {
        const previous = oldData[arabic] || {};

        result[arabic] = {
          ...previous,
          code,
          src: previous.src || images[0].src,
          gallery: images,
          source: "Wikimedia Commons"
        };

        success++;

        console.log("Found " + images.length + " images.");
      } else {
        failed++;
        console.log("No results. Previous data preserved.");
      }

    } catch (error) {
      failed++;
      console.log("Error: " + error.message);
    }

    // حفظ النتائج بعد كل ولاية
    await fs.writeFile(
      OUTPUT,
      JSON.stringify(result, null, 2),
      "utf8"
    );

    // انتظار لتقليل ضغط الطلبات
    await sleep(10000);
  }

  console.log("");
  console.log("================================");
  console.log("IMPORT FINISHED");
  console.log("Successful: " + success + "/69");
  console.log("Without new results: " + failed);
  console.log("Output: " + OUTPUT);
  console.log("================================");
}

main().catch(error => {
  console.error("FATAL ERROR:", error);
  process.exitCode = 1;
});
'@ | Set-Content -Path ".\generate-wilaya-images.mjs" -Encoding utf8

node .\generate-wilaya-images.mjs
```