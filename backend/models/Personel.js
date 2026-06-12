const mongoose = require("mongoose");

//? Personel veri şeması tanımlanıyor
const PersonelSchema = new mongoose.Schema(
  {
    sicil: { type: String, required: true, unique: true, trim: true },

    tcKimlikNumarasi: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    ad: { type: String, required: true, trim: true },

    soyad: { type: String, required: true, trim: true },

    aktifMi: { type: Boolean, default: true },

    kadinMi: { type: Boolean, default: false },

    //! İlişkili tablolar(Lookup) iç içe obje(Embedding) tutuluyor
    rutbe: {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        default: function () {
          return new mongoose.Types.ObjectId();
        },
      },
      ad: { type: String, trim: true },
    },

    birim: {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        default: function () {
          return new mongoose.Types.ObjectId();
        },
      },
      ad: { type: String, trim: true },
    },

    brans: {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        default: function () {
          return new mongoose.Types.ObjectId();
        },
      },
      ad: { type: String, trim: true },
    },

    iletisim: {
      telefon: { type: String, trim: true },
      adres: { type: String, trim: true },
      il: { id: Number, ad: String },
      ilce: { id: Number, ad: String },
    },

    tarihler: {
      ildeGoreveBaslama: { type: Date },
      subedeGoreveBaslama: { type: Date },
      ilisikKesme: { type: Date },
      dogumTarihi: { type: Date },
    },

    egitim: {
      ogrenimDurumu: { type: String, trim: true }, // Lisans, Önlisans vb.
      kurs: { type: String, trim: true }, // Aldığı kurs bilgileri
    },

    kisisel: {
      memleketIl: { id: Number, ad: String },
      memleketIlce: { id: Number, ad: String },
      kanGrubu: { type: String, trim: true },
      saglikDurumu: { type: String, trim: true },
      bilgi: { type: String }, // Eski uzun metin (memo) alanı
    },
  },
  { timestamps: true, collection: "personel" },
);

PersonelSchema.index({ ad: 1, soyad: 1 });

module.exports = mongoose.model("Personel", PersonelSchema);
