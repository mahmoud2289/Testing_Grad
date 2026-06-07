import styles from "./EditorActions.module.css";

export default function EditorActions({ onDiscard, onSave, isSaving = false }) {
  return (
    <div className={styles.actions}>
      <button type="button" className={styles.secondary} onClick={onDiscard} disabled={isSaving}>
        Discard Changes
      </button>
      <button type="button" className={styles.primary} onClick={onSave} disabled={isSaving}>
        {isSaving ? "Saving..." : "Save Questions"}
      </button>
    </div>
  );
}
