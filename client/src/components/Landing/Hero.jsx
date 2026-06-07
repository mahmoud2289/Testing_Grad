import Button from "../common/Button";
import styles from "./Hero.module.css";
import { Link } from "react-router-dom";

// Animated Logo for Hero Section
const HeroLogo = () => (
    <svg className={styles.heroLogo} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="heroLogoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.9)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.5)" />
            </linearGradient>
            <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>
        </defs>
        <rect x="10" y="10" width="100" height="100" rx="25" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
        <path d="M35 40L60 65L85 40" stroke="url(#heroLogoGradient)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)" />
        <path d="M35 55L60 80L85 55" stroke="url(#heroLogoGradient)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" filter="url(#glow)" />
    </svg>
);

export default function Hero()
{
    return (
        <section className={styles.hero}>
            <div className={styles.container}>
                <div className={styles.content}>
                    <div className={styles.textSection}>
                        <h1 className={styles.heading}>
                            Find Your <span>Dream Job.</span> Hire Your <span>Perfect Team.</span>
                        </h1>
                        <p className={styles.subtext}>
                            The simplest way to connect with top talent and find the perfect role for you. AI-powered matching for smarter hiring.
                        </p>
                        <div className={styles.buttons}>
                            <Button className="primary"> <Link to="/signup">I'm a Candidate</Link></Button>
                            <Button className="secondary"><Link to="/signup">I'm an Employer</Link></Button>
                        </div>
                    </div>
                    <div className={styles.visualSection}>
                        <div className={styles.gradientBox}>
                            <HeroLogo />
                            <div className={styles.particle}></div>
                            <div className={styles.particle}></div>
                            <div className={styles.particle}></div>
                            <div className={styles.ringOuter}></div>
                            <div className={styles.ringInner}></div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}