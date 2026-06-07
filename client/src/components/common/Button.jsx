import styles from "./button.module.css";

export default function Button({
  children,
  onClick,
  type = "button",
  className = "",
}) {
  const buttonClass =
    className === "primary"
      ? styles.primary
      : className === "secondary"
      ? styles.secondary
      : styles.default;

  return (
    <button type={type} onClick={onClick} className={buttonClass}>
      {children}
    </button>
  );
}
