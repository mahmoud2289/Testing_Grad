import { FiSun, FiMoon } from "react-icons/fi";
import { useTheme } from "../../Context/ThemeProvider";
import styles from "./ThemeToggle.module.css";

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            className={styles.toggle}
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
            <span className={`${styles.iconWrapper} ${theme === "dark" ? styles.active : ""}`}>
                <FiMoon />
            </span>
            <span className={`${styles.iconWrapper} ${theme === "light" ? styles.active : ""}`}>
                <FiSun />
            </span>
            <span className={`${styles.slider} ${theme === "light" ? styles.sliderLight : ""}`} />
        </button>
    );
}
