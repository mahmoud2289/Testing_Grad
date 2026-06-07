import { FiBold, FiItalic, FiLink2, FiImage } from "react-icons/fi";
import styles from "./QuestionPromptEditor.module.css";

export default function QuestionPromptEditor({ value, onChange }) {
  return (
    <section className={styles.editorCard}>
      <p className={styles.label}>Question Prompt & Instructions</p>
      <textarea
        className={styles.textArea}
        placeholder="Type your essay prompt here... Use Markdown for formatting."
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className={styles.toolbar}>
        <button type="button"><FiBold /></button>
        <button type="button"><FiItalic /></button>
        <button type="button"><FiLink2 /></button>
        <button type="button"><FiImage /></button>
      </div>
    </section>
  );
}
