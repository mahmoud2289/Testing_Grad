import styles from "./SectionCard.module.css";

export default function SectionCard({
  title,
  actionLabel,
  onAction,
  actionSlot,
  children,
  additionalStyles = ""
}) {
  const showHeader = Boolean(title || actionSlot || (actionLabel && onAction));

  return (
    <section className={`${styles.card} ${additionalStyles}`}>
      {showHeader && (
        <header className={styles.cardHeader}>
          {title ? <h2 className={styles.cardTitle}>{title}</h2> : <span />}
          {actionSlot
            ? actionSlot
            : actionLabel && onAction
              ? (
                <button
                  type="button"
                  className={styles.actionButton}
                  onClick={onAction}
                >
                  {actionLabel}
                </button>
              )
              : null}
        </header>
      )}
      <div className={styles.cardBody}>{children}</div>
    </section>
  );
}