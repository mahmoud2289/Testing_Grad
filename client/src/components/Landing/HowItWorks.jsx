import Box from "../common/Box";
import styles from "./HowItWorks.module.css";
import { FiUpload, FiTarget, FiMessageCircle } from "react-icons/fi";

export default function HowItWorks()
{
    return (
        <section className={styles.howItWorks}>
            <div className={styles.container}>
                <h2 className={styles.title}>How It Works</h2>
                <div className={styles.steps}>
                    <Box className="default">
                        <div className={styles.stepContent}>
                            <div className={styles.iconWrapper}>
                                <FiUpload className={styles.icon} />
                            </div>
                            <h3 className={styles.stepTitle}>Upload Resume</h3>
                            <p className={styles.stepDescription}>
                                Upload your resume to get started and let employers find you.
                            </p>
                        </div>
                    </Box>
                    
                    <Box className="default">
                        <div className={styles.stepContent}>
                            <div className={styles.iconWrapper}>
                                <FiTarget className={styles.icon} />
                            </div>
                            <h3 className={styles.stepTitle}>Get Recommendations</h3>
                            <p className={styles.stepDescription}>
                                Receive personalized job recommendations based on your profile.
                            </p>
                        </div>
                    </Box>
                    
                    <Box className="default">
                        <div className={styles.stepContent}>
                            <div className={styles.iconWrapper}>
                                <FiMessageCircle className={styles.icon} />
                            </div>
                            <h3 className={styles.stepTitle}>Start Interviewing Process .</h3>
                            <p className={styles.stepDescription}>
                                Start Interviewing process with top companies and take the next step in your career. 
                            </p>
                        </div>
                    </Box>
                </div>
            </div>
        </section>
    );
}