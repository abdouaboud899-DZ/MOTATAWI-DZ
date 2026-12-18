```javascript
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

async function request(params) {
  const url = new URL(API);

  Object.entries({
    ...params,
    format: "json",
    origin: "*"
  }).forEach(([key, value]) =>
    url.searchParams.set(key, value)
  );

  const response = await fetch(url, {
    headers: {
      "User-Agent": "MOTATAWI-DZ/1.0"
    }
  });

  if (!response.ok) {
    throw new Error(`Wikimedia error: ${response.status}`);
  }

  return response.json();
}

function normalize(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

async function getImages(searchName) {
  const queries = [
    `Photos ${searchName} Algeria`,
    `${searchName} Algeria landscape`,
    `${searchName} Algeria tourism`
  ];

  const images = [];

  for (const query of queries) {
    const data = await request({
      action: "query",
      generator: "search",
      gsrsearch: query,
      gsrnamespace: "6",
      gsrlimit: "15",
      prop: "imageinfo",
      iiprop: "url|extmetadata",
      iiurlwidth: "1200"
    });

    const pages = Object.values(data.query?.pages || {});

    for (const page of pages) {
      const info = page.imageinfo?.[0];

      if (!info?.thumburl || !info?.url) continue;

      const metadata = info.extmetadata || {};

      const image = {
        src: info.thumburl,
        original: info.url,
        title: page.title.replace("File:", ""),
        photographer: metadata.Artist?.value || "",
        license: metadata.LicenseShortName?.value || "",
        licenseUrl: metadata.LicenseUrl?.value || "",
        source: "Wikimedia Commons",
        sourcePage:
          "https://commons.wikimedia.org/wiki/" +
          encodeURIComponent(page.title.replaceAll(" ", "_"))
      };

      if (
        !images.some(item =>
          item.original === image.original
        )
      ) {
        images.push(image);
      }
    }

    if (images.length >= 5) break;
  }

  return images.slice(0, 8);
}

async function main() {
  console.log("بدء جلب صور الولايات الجزائرية...");

  let oldData = {};

  try {
    oldData = JSON.parse(
      await fs.readFile(OUTPUT, "utf8")
    );
  } catch {
    console.log("سيتم إنشاء ملف جديد.");
  }

  const result = { ...oldData };

  for (const [number, arabicName, englishName] of wilayas) {
    console.log(`جلب صور ${arabicName}...`);

    try {
      const images = await getImages(englishName);

      if (images.length > 0) {
        const old = oldData[arabicName] || {};

        result[arabicName] = {
          ...old,
          code: number,
          src: images[0].src,
          gallery: images,
          source: "Wikimedia Commons"
        };

        console.log(`تم العثور على ${images.length} صورة.`);
      } else {
        console.log("لم يتم العثور على صور مؤكدة.");
      }
    } catch (error) {
      console.log(`تعذر جلب ${arabicName}: ${error.message}`);
    }

    await new Promise(resolve =>
      setTimeout(resolve, 350)
    );
  }

  await fs.writeFile(
    OUTPUT,
    JSON.stringify(result, null, 2),
    "utf8"
  );

  console.log("--------------------------------");
  console.log("اكتمل تحديث wilayaImages.json");
  console.log("تم الاحتفاظ بالبيانات القديمة.");
}

main().catch(console.error);
```