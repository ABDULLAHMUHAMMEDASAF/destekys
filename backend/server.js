require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

//! Rotalar (require)
const personelRoutes = require("./routes/personelRoutes");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

//? Arayüz (React) ile güvenli konuşma ayarı
app.use(cors());

//? Gelen json verilerini anlamlandırma
app.use(express.json());

//? MONGODB bağlantı ayarı
mongoose
  .connect(MONGODB_URI)
  .then(
    () =>
      '✅ MongoDB "DestekYS" veri tabanına profesyonel mimariyle başarıyla bağlandık!',
  )
  .catch((err) => console.error("❌ Veri tabanı bağlantı hatası:", err));

//! ===== ROTALAR =====
//? Bütün personel istekleri bu api üzerinden akacak.
app.use("/api/personel", personelRoutes);

//? Sunucuyu başlat
app.listen(PORT, () => {
  console.log(`🚀 Sunucu http://localhost:${PORT} adresinde yayında!`);
});
