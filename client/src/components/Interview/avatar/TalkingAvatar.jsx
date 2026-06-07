import styles from './TalkingAvatar.module.css';

export default function TalkingAvatar({
  isTalking,
  mouthOpen = 0,
  title = 'Eric',
  status = 'Idle',
}) {
  const clampedMouth = Math.max(0, Math.min(1, mouthOpen));
  const jawOffset = `${Math.round(clampedMouth * 14)}px`;
  const mouthScale = (0.22 + clampedMouth * 0.95).toFixed(2);

  return (
    <div className={styles.avatarCard}>
      <div className={styles.avatarStage}>
        <div className={styles.shadow} />
        <div className={`${styles.head} ${isTalking ? styles.talking : ''}`}>
          <div className={styles.hair} />
          <div className={styles.eyes}>
            <span className={styles.eye} />
            <span className={styles.eye} />
          </div>

          <div className={styles.nose} />

          <div className={styles.jaw} style={{ transform: `translateY(${jawOffset})` }}>
            <div className={styles.mouth} style={{ transform: `scaleY(${mouthScale})` }} />
          </div>
        </div>
      </div>

      <div className={styles.meta}>
        <h3>{title}</h3>
        <span className={`${styles.badge} ${isTalking ? styles.badgeTalking : ''}`}>
          {status}
        </span>
      </div>
    </div>
  );
}
