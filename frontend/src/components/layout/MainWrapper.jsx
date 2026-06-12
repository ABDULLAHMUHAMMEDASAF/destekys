import styles from "./MainWrapper.module.css";
import Sidebar from "../sidebar/Sidebar.jsx";
import Navbar from "../navbar/Navbar.jsx";

function MainWrapper({ children }) {
  return (
    <div className={styles.mainWrapper}>
      <aside className={styles.aside}>
        <Sidebar />
      </aside>
      <nav className={styles.nav}>
        <Navbar />
      </nav>
      <main className={styles.main}>{children}main</main>
    </div>
  );
}

export default MainWrapper;
