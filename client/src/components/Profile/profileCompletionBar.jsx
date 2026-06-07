import styles from "./ProfileCompletionBar.module.css";

export default function ProfileCompletionBar({ completionPercentage = 0 }) {
    return (
        <div className={styles.track}>
            <div
                className={styles.fill}
                style={{ width: `${Math.min(Math.max(completionPercentage, 0), 100)}%` }}
            />
        </div>
    );
}