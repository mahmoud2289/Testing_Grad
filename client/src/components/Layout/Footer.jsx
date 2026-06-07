import styles from "./Footer.module.css";
import { FiMail, FiPhone, FiMapPin, FiTwitter, FiLinkedin, FiGithub } from "react-icons/fi";

export default function Footer() { 
    return ( 
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.footerContent}>
                    {/* Brand Section */}
                    <div className={styles.brandSection}>
                        <div className={styles.logo}>
                            <h3>S.Hirey</h3>
                        </div>
                        <p className={styles.brandDescription}>
                            The simplest way to connect with top talent and find the perfect role for you. 
                            Streamlining the hiring process for everyone.
                        </p>
                        <div className={styles.socialLinks}>
                            <a href="#" className={styles.socialLink} aria-label="Twitter">
                                <FiTwitter />
                            </a>
                            <a href="#" className={styles.socialLink} aria-label="LinkedIn">
                                <FiLinkedin />
                            </a>
                            <a href="#" className={styles.socialLink} aria-label="GitHub">
                                <FiGithub />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className={styles.linksSection}>
                        <h4 className={styles.sectionTitle}>Quick Links</h4>
                        <ul className={styles.linksList}>
                            <li><a href="#" className={styles.link}>Home</a></li>
                            <li><a href="#" className={styles.link}>About Us</a></li>
                            <li><a href="#" className={styles.link}>How It Works</a></li>
                            <li><a href="#" className={styles.link}>Features</a></li>
                            <li><a href="#" className={styles.link}>Contact</a></li>
                        </ul>
                    </div>

                    {/* For Candidates */}
                    <div className={styles.linksSection}>
                        <h4 className={styles.sectionTitle}>For Candidates</h4>
                        <ul className={styles.linksList}>
                            <li><a href="#" className={styles.link}>Find Jobs</a></li>
                            <li><a href="#" className={styles.link}>Upload Resume</a></li>
                            <li><a href="#" className={styles.link}>Career Tips</a></li>
                            <li><a href="#" className={styles.link}>Interview Prep</a></li>
                            <li><a href="#" className={styles.link}>Salary Guide</a></li>
                        </ul>
                    </div>

                    {/* For Employers */}
                    <div className={styles.linksSection}>
                        <h4 className={styles.sectionTitle}>For Employers</h4>
                        <ul className={styles.linksList}>
                            <li><a href="#" className={styles.link}>Post Jobs</a></li>
                            <li><a href="#" className={styles.link}>Find Talent</a></li>
                            <li><a href="#" className={styles.link}>Pricing</a></li>
                            <li><a href="#" className={styles.link}>Enterprise</a></li>
                            <li><a href="#" className={styles.link}>Support</a></li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div className={styles.contactSection}>
                        <h4 className={styles.sectionTitle}>Contact Us</h4>
                        <div className={styles.contactInfo}>
                            <div className={styles.contactItem}>
                                <FiMail className={styles.contactIcon} />
                                <span>hello@recruitme.com</span>
                            </div>
                            <div className={styles.contactItem}>
                                <FiPhone className={styles.contactIcon} />
                                <span>+1 (555) 123-4567</span>
                            </div>
                            <div className={styles.contactItem}>
                                <FiMapPin className={styles.contactIcon} />
                                <span>San Francisco, CA</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Bottom */}
                <div className={styles.footerBottom}>
                    <div className={styles.copyright}>
                        <p>&copy; 2025 RecruitMe. All rights reserved.</p>
                    </div>
                    <div className={styles.legalLinks}>
                        <a href="#" className={styles.legalLink}>Privacy Policy</a>
                        <a href="#" className={styles.legalLink}>Terms of Service</a>
                        <a href="#" className={styles.legalLink}>Cookie Policy</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}