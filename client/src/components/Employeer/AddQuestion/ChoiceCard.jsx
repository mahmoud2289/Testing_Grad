import { Link } from "react-router-dom";
import styles from "./ChoiceCard.module.css";

export default function ChoiceCard({
    icon,
    decorIcon,
    title,
    description,
    features = [],
    actionLabel,
    to,
    state,
    onAction,
    variant = "mcq",
    highlighted = false,
    label
}) {
    const isEssay = variant === "essay";

    return (
        <article className={`${styles.choiceCard} ${highlighted ? styles.highlighted : ""}`}>
            {decorIcon && <div className={styles.decorIcon}>{decorIcon}</div>}
            <div className={styles.iconWrap}>{icon}</div>

            <h3 className={styles.title}>{title}</h3>
            <p className={styles.description}>{description}</p>

            {features.length > 0 && (
                <ul className={styles.featuresList}>
                    {features.map((feature, index) => (
                        <li key={`${feature}-${index}`} className={styles.featureItem}>
                            {feature}
                        </li>
                    ))}
                </ul>
            )}

            {to ? (
                <Link
                    to={to}
                    state={state}
                    className={`${styles.actionLink} ${isEssay ? styles.essayAction : ""}`}
                    onClick={onAction}
                >
                    {actionLabel} <span aria-hidden="true">→</span>
                </Link>
            ) : (
                <button
                    type="button"
                    className={`${styles.actionLink} ${isEssay ? styles.essayAction : ""}`}
                    onClick={onAction}
                >
                    {actionLabel} <span aria-hidden="true">→</span>
                </button>
            )}
        </article>
    );
}