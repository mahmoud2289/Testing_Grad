import { FiEye, FiSave, FiSend, FiLoader } from 'react-icons/fi';
import styles from '../InitiateContractMain.module.css';

export default function ActionBar({
  onPreview,
  onSaveDraft,
  onSendForSignature,
  isLoading = false,
  isSaving = false,
  isSending = false,
  canSend = true
}) {
  return (
    <div className={styles.actionBar}>
      <div className={styles.actionBarContent}>
        <div className={styles.actionBarInfo}>
          <p className={styles.actionBarText}>
            Review all details before sending to the candidate
          </p>
        </div>

        <div className={styles.actionButtons}>

          <button
            type="button"
            className={styles.saveDraftButton}
            onClick={onSaveDraft}
            disabled={isLoading || isSaving}
          >
            {isSaving ? (
              <>
                <FiLoader className={styles.spinner} />
                Saving...
              </>
            ) : (
              <>
                <FiSave />
                Save as Draft
              </>
            )}
          </button>

          <button
            type="button"
            className={styles.sendButton}
            onClick={onSendForSignature}
            disabled={isLoading || isSending || !canSend}
          >
            {isSending ? (
              <>
                <FiLoader className={styles.spinner} />
                Sending...
              </>
            ) : (
              <>
                <FiSend />
                Send for Signature
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
