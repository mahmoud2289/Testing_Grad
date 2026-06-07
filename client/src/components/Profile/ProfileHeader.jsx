import { FiDownload, FiShare2 } from "react-icons/fi";
import styles from "./ProfileHeader.module.css";
import { useAuth } from "../../hooks/useAuth";
import { jwtDecode } from "jwt-decode";
export default function ProfileHeader({ userName , resumeUrl }) {
    const {auth} = useAuth();
    const decryptedToken = jwtDecode(auth?.accessToken);
    return (
        <div className={styles.headerCard}>
            <div className={styles.identityBlock}>
                <div className={styles.avatar}>{userName?.charAt(0)}{userName?.charAt(1)}</div>
                <div>
                    <h1 className={styles.name}>{userName}</h1>
                </div>
            </div>

            <div className={styles.actions}>
                <button className={`${styles.actionButton} ${styles.secondary}`} >
                    <FiDownload />
                    <a href={resumeUrl} target="_blank" rel="noopener noreferrer"> Download CV</a>
                </button>
            </div>
        </div>
    );
}