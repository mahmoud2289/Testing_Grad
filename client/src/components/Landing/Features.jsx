import Box from "../common/Box";
import styles from "./Features.module.css";
import { FiZap, FiFileText, FiVideo, FiShield } from "react-icons/fi";

export default function Features()
{
    return (
        <section className={styles.features}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2 className={styles.title}>Powerful Features for Modern Hiring</h2>
                    <p className={styles.subtitle}>
                        Everything you need to streamline your hiring process and find the perfect match.
                    </p>
                </div>
                
                <div className={styles.featuresGrid}>
                    <Box className="default">
                        <div className={styles.featureContent}>
                            <div className={styles.iconWrapper}>
                                <FiZap className={styles.icon} />
                            </div>
                            <h3 className={styles.featureTitle}>Smart Job Matching</h3>
                            <p className={styles.featureDescription}>
                                AI-powered algorithms connect the right candidates with the perfect opportunities based on skills, experience, and preferences.
                            </p>
                        </div>
                    </Box>
                    
                    <Box className="default">
                        <div className={styles.featureContent}>
                            <div className={styles.iconWrapper}>
                                <FiFileText className={styles.icon} />
                            </div>
                            <h3 className={styles.featureTitle}>Automated Technical Exams</h3>
                            <p className={styles.featureDescription}>
                                Comprehensive technical assessments that automatically evaluate candidate skills and provide detailed performance analytics.
                            </p>
                        </div>
                    </Box>
                    
                    <Box className="default">
                        <div className={styles.featureContent}>
                            <div className={styles.iconWrapper}>
                                <FiVideo className={styles.icon} />
                            </div>
                            <h3 className={styles.featureTitle}>AI-Assisted Interviews</h3>
                            <p className={styles.featureDescription}>
                                Advanced AI monitoring with cheat detection ensures fair and authentic interview experiences for all participants.
                            </p>
                        </div>
                    </Box>
                    
                    <Box className="default">
                        <div className={styles.featureContent}>
                            <div className={styles.iconWrapper}>
                                <FiShield className={styles.icon} />
                            </div>
                            <h3 className={styles.featureTitle}>Fast, Secure & Reliable</h3>
                            <p className={styles.featureDescription}>
                                Enterprise-grade security with lightning-fast performance and 99.9% uptime reliability you can trust.
                            </p>
                        </div>
                    </Box>
                </div>
            </div>
        </section>
    );
}