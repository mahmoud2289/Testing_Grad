import { useMemo, useState } from 'react';
import WebGLAvatar from './WebGLAvatar';
import TalkingAvatar from './TalkingAvatar';
import styles from '../InterviewMain.module.css';

export default function InterviewAvatarPanel({
  isActive,
  unityIframeRef,
  unityReady,
  unitySrc,
  showUnity,
  status,
  isTalking,
  mouthOpen,
}) {
  const [webglAvailable, setWebglAvailable] = useState(true);

  const fallbackContent = useMemo(() => {
    if (webglAvailable) {
      return (
        <WebGLAvatar
          className={styles.webglAvatar}
          mouthOpen={mouthOpen}
          isTalking={isTalking}
          onUnavailable={() => setWebglAvailable(false)}
        />
      );
    }

    return (
      <div className={styles.talkingAvatarWrap}>
        <TalkingAvatar isTalking={isTalking} mouthOpen={mouthOpen} />
      </div>
    );
  }, [isTalking, mouthOpen, webglAvailable]);

  if (!isActive) {
    return null;
  }

  const unityVisible = Boolean(showUnity && unityReady);

  return (
    <section className={styles.avatarPanel} aria-live="polite">
      <div className={styles.avatarStage}>
        <iframe
          ref={unityIframeRef}
          src={unitySrc}
          title="Interview Avatar"
          className={`${styles.unityIframe} ${unityVisible ? styles.unityVisible : styles.unityHidden}`}
          allow="autoplay"
        />
        {!unityVisible && <div className={styles.fallbackLayer}>{fallbackContent}</div>}
      </div>

      <div className={styles.avatarMeta}>
        <span className={styles.avatarTitle}>Eric Avatar</span>
        <span className={`${styles.avatarStatus} ${isTalking ? styles.avatarStatusActive : ''}`}>
          {status}
        </span>
      </div>
    </section>
  );
}
