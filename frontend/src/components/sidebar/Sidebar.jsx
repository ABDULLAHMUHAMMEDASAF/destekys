import styles from "./Sidebar.module.css";
import { useState } from "react";
import { NavLink } from "react-router";
import {
  HiUsers,
  HiChevronRight,
  HiDocumentText,
  HiUserAdd,
  HiChartBar,
} from "react-icons/hi";

function Sidebar() {
  const [isPersonelOpen, setIsPersonelOpen] = useState(false);

  const togglePersonelMenu = () => {
    setIsPersonelOpen(!isPersonelOpen);
  };

  return (
    <div className={styles.sidebarContainer}>
      <div className={styles.logoArea}>🛡️ DESTEK YS</div>
      {/* Alttaki Menü Alanı */}
      <div className={styles.menuArea}>
        {/* ANA MODÜL SATIRI */}
        <div className={styles.menuBaslik} onClick={togglePersonelMenu}>
          <div className={styles.baslikMetni}>
            <HiChevronRight
              className={`${styles.okSimgesi} ${isPersonelOpen ? styles.okDondu : ""}`}
            />
            <HiUsers className={styles.modulIkonu} /> {/* Personel İkonu */}
            <span>Personel Yönetimi</span>
          </div>

          {/* Ok Simgesi: Eğer menü açıksa (isPersonelOpen true ise) yanına ek olarak .okDondu sınıfını alır */}
        </div>

        {/* AŞAĞI DOĞRU AÇILAN ALT MENÜ DALLARI (AĞAÇ YAPISI) */}
        {/* JavaScript'teki kural: Sol taraf true ise sağdaki div'i ekrana basar */}
        {isPersonelOpen && (
          <div className={styles.altMenuKutusu}>
            <NavLink to="/personel" className={styles.altLink}>
              <HiDocumentText />
              <span>Personel Listesi</span>
            </NavLink>

            <NavLink to="/personel/ekle" className={styles.altLink}>
              <HiUserAdd />
              <span>Yeni Personel Ekle</span>
            </NavLink>

            <NavLink to="/personel/raporlar" className={styles.altLink}>
              <HiChartBar />
              <span>Raporlar & İstatistikler</span>
            </NavLink>
          </div>
        )}
      </div>
    </div>
  );
}

export default Sidebar;
