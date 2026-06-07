import { FiFileText } from "react-icons/fi";
import styles from "./ReferenceUploadCard.module.css";

export default function ReferenceUploadCard() {
  return (
    <section className={styles.card}>
      <span className={styles.icon}><FiFileText /></span>
      <h4>Attach Reference Material</h4>
      <p>Upload PDFs, Images, or Research Datasets (Max 50MB)</p>
    </section>
  );
}
