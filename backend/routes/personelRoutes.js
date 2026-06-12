const express = require("express");
const router = express.Router();
const Personel = require("../models/Personel");

//?Tüm personeli listele
router.get("/", async (req, res) => {
  try {
    const personel = await Personel.find({}).sort({ sicil: 1 });
    res.status(200).json(personel);
  } catch (err) {
    res.status(500).json({
      message:
        "Personel listesi veritabanından çekilirlen bir hata meydana geldi!",
      error: err.message,
    });
  }
});

//? Yeni bir personel ekleme
router.post("/", async (req, res) => {
  try {
    const newPersonel = new Personel(req.body);
    const savedPersonel = await newPersonel.save();
    res.status(201).json(savedPersonel);
  } catch (err) {
    //! Eğer mükerrer sicil veya TC Kimlik numarası varsa MONGO E11000 hatası fırlatacak

    if (err.code === 11000)
      return res.status(400).json({
        message: "Bu Sicil ve TC Kimlik numarası ile zaten bir kayıt var!",
      });

    res.status(400).json({
      message: "Personel kaydedilirken bir hata meydana geldi.",
      error: err.message,
    });
  }
});

module.exports = router;
