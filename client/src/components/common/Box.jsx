import styles from "./Box.module.css";

export default function Box({ children, className = "" }) {
  const boxClass = className === "highlight" ? styles.highlight : styles.default;
  return (
    <div className={`${styles.box} ${boxClass}`}>
      {children}
    </div>
  );
}