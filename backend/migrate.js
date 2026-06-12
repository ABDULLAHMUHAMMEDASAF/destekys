const mongoose = require("mongoose");

const MONGODB_URI = "mongodb://localhost:27017/DestekYS";

async function startMigration() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ MongoDB bağlandı.");

    const db = mongoose.connection.db;

    // Tüm lookup koleksiyonlarını çek
    const hamPersoneller = await db.collection("personel").find({}).toArray();
    const birimler = await db.collection("birim").find({}).toArray();
    const rutbeler = await db.collection("rutbe").find({}).toArray();
    const branslar = await db.collection("brans").find({}).toArray();
    const kanGruplari = await db.collection("kangrubu").find({}).toArray();
    const ogrenimler = await db.collection("ogrenim").find({}).toArray();
    const kurslar = await db.collection("kurs").find({}).toArray();
    const personelEhliyetler = await db
      .collection("personelehliyet")
      .find({})
      .toArray();
    const ehliyetler = await db.collection("ehliyet").find({}).toArray();
    const iller = await db.collection("il").find({}).toArray();
    const ilceler = await db.collection("ilce").find({}).toArray();

    // ----- MAP'LER -----

    // İl: normal yapı
    const ilMap = new Map(
      iller.map((i) => [Number(i.IlId ?? i.ilid), i.IlAdi ?? i.iladi]),
    );

    // İlçe: Access'ten bozuk geldi — field adları "1", "67", "19 Mayıs"
    // "1"       → IlceId
    // "67"      → Bağlı IlId
    // "19 Mayıs"→ IlceAdi
    const ilceMap = new Map(
      ilceler.map((i) => [
        Number(i["1"]),
        {
          ad: i["19 Mayıs"] ?? "Belirtilmedi",
          ilId: Number(i["67"] ?? 0),
        },
      ]),
    );

    const birimMap = new Map(
      birimler.map((b) => [
        Number(b.BirimId ?? b.birimid),
        b.BirimAdi ?? b.birimadi,
      ]),
    );
    const rutbeMap = new Map(
      rutbeler.map((r) => [
        Number(r.RutbeId ?? r.rutbeid),
        r.RutbeAdi ?? r.rutbeadi,
      ]),
    );
    const bransMap = new Map(
      branslar.map((b) => [
        Number(b.BransId ?? b.bransid),
        b.BransAdi ?? b.bransadi,
      ]),
    );
    const kanMap = new Map(
      kanGruplari.map((k) => [
        Number(k.KanGrubuId ?? k.kangrubuid),
        k.KanGrubuAdi ?? k.kangrubuadi,
      ]),
    );
    const ogrenimMap = new Map(
      ogrenimler.map((o) => [
        Number(o.OgrenimId ?? o.ogrenimid),
        o.OgrenimAdi ?? o.ogrenimadi ?? o.OgrenimDurumu ?? o.ogrenimdurumu,
      ]),
    );
    const kursMap = new Map(
      kurslar.map((k) => [
        Number(k.KursId ?? k.kursid),
        k.KursAdi ?? k.kursadi,
      ]),
    );

    // Ehliyet: personelId → [ehliyetAdi, ...] Map
    const ehliyetAdMap = new Map(
      ehliyetler.map((e) => [
        Number(e.EhliyetId ?? e.ehliyetid),
        e.EhliyetAdi ?? e.ehliyetadi,
      ]),
    );
    const personelEhliyetMap = new Map();
    for (const pe of personelEhliyetler) {
      const pId = Number(pe.PersonelId ?? pe.personelid);
      const eId = Number(pe.EhliyetId ?? pe.ehliyetid);
      if (!personelEhliyetMap.has(pId)) personelEhliyetMap.set(pId, []);
      const ad = ehliyetAdMap.get(eId);
      if (ad) personelEhliyetMap.get(pId).push(ad);
    }

    // ----- YARDIMCI FONKSİYONLAR -----

    // Case-insensitive field okuyucu (1 seviye nested de arar)
    function oku(obj, kelime) {
      const aranan = kelime.toLowerCase().trim();
      for (const k in obj) {
        if (k.toLowerCase().trim() === aranan) {
          const v = obj[k];
          if (v !== null && typeof v !== "object") return v;
        }
      }
      for (const k in obj) {
        if (obj[k] && typeof obj[k] === "object") {
          for (const alt in obj[k]) {
            if (alt.toLowerCase().trim() === aranan) {
              const v = obj[k][alt];
              if (v !== null && typeof v !== "object") return v;
            }
          }
        }
      }
      return "";
    }

    function parseDate(val) {
      if (!val) return null;
      if (val instanceof Date) return val;
      if (typeof val === "string") {
        const p = val.split(".");
        if (p.length === 3) return new Date(p[2], p[1] - 1, p[0]);
      }
      return null;
    }

    function bool(val) {
      if (val === true) return true;
      if (typeof val === "string") {
        const s = val.toLowerCase().trim();
        return s === "true" || s === "doğru" || s === "dogru" || s === "1";
      }
      return false;
    }

    // ----- ANA DÖNGÜ -----
    try {
      await db.collection("modern_personel").drop();
    } catch (e) {}

    let basarili = 0;
    for (const p of hamPersoneller) {
      const k = p.eskiVeriYedek ?? p;

      const pId = Number(oku(k, "personelid") || 0);
      const birimId = Number(oku(k, "birimid") || 0);
      const rutbeId = Number(oku(k, "rutbeid") || 0);
      const bransId = Number(oku(k, "bransid") || 0);
      const kanId = Number(oku(k, "kangrubuid") || 0);
      const ogrenimId = Number(oku(k, "ogrenimid") || 0);
      const kursId = Number(oku(k, "kursid") || 0);

      // İletişim il/ilçe
      const ilId = Number(oku(k, "ilid") || 0);
      const ilceId = Number(oku(k, "ilceid") || 0);
      const ilceBilgi = ilceMap.get(ilceId);

      // Memleket il/ilçe — Access'teki field adına göre güncelle
      const memIlId = Number(oku(k, "memleketilid") || oku(k, "milid") || 0);
      const memIlceId = Number(
        oku(k, "memleketilceid") || oku(k, "milceid") || 0,
      );
      const memIlceBilgi = ilceMap.get(memIlceId);

      const modernData = {
        sicil: String(oku(k, "sicil")).trim(),
        tcKimlikNumarasi: String(
          oku(k, "tckimliknumarasi") || oku(k, "tckimlik") || oku(k, "tc"),
        ).trim(),
        ad: String(oku(k, "ad")).trim(),
        soyad: String(oku(k, "soyad")).trim(),
        aktifMi: bool(oku(k, "aktifmi")),
        kadinMi: bool(oku(k, "kadinmi")),

        rutbe: {
          id: new mongoose.Types.ObjectId(),
          ad: rutbeMap.get(rutbeId) ?? "Belirtilmedi",
        },
        birim: {
          id: new mongoose.Types.ObjectId(),
          ad: birimMap.get(birimId) ?? "Belirtilmedi",
        },
        brans: {
          id: new mongoose.Types.ObjectId(),
          ad: bransMap.get(bransId) ?? "Belirtilmedi",
        },

        iletisim: {
          telefon: String(oku(k, "telefon")).trim(),
          adres: String(oku(k, "adres")).trim(),
          il: {
            id: ilId,
            ad: ilMap.get(ilId) ?? "Belirtilmedi",
          },
          ilce: {
            id: ilceId,
            ad: ilceBilgi?.ad ?? "Belirtilmedi",
            ilId: ilceBilgi?.ilId ?? 0,
          },
        },

        tarihler: {
          ildeGoreveBaslama: parseDate(oku(k, "ildegorevebaslamatarihi")),
          subedeGoreveBaslama: parseDate(oku(k, "subedegorevebaslamatarihi")),
          ilisikKesme: parseDate(oku(k, "ilisikkesmetarihi")),
          dogumTarihi: parseDate(oku(k, "dogumtarihi")),
        },

        egitim: {
          ogrenimDurumu: ogrenimMap.get(ogrenimId) ?? "Belirtilmedi",
          kurs: kursMap.get(kursId) ?? "Belirtilmedi",
        },

        kisisel: {
          kanGrubu: kanMap.get(kanId) ?? "Belirtilmedi",
          saglikDurumu: String(oku(k, "saglikdurumu")).trim(),
          bilgi: String(oku(k, "bilgi")).trim(),
          ehliyetler: personelEhliyetMap.get(pId) ?? [],
          memleketIl: {
            id: memIlId,
            ad: ilMap.get(memIlId) ?? "Belirtilmedi",
          },
          memleketIlce: {
            id: memIlceId,
            ad: memIlceBilgi?.ad ?? "Belirtilmedi",
            ilId: memIlceBilgi?.ilId ?? 0,
          },
        },
      };

      await db.collection("modern_personel").insertOne(modernData);
      basarili++;
    }

    console.log(
      `✅ ${basarili} personel başarıyla modern_personel koleksiyonuna taşındı.`,
    );
  } catch (err) {
    console.error("❌ Hata:", err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

startMigration();
