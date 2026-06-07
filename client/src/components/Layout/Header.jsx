import { useAuth } from "../../hooks/useAuth";
import Button from "../common/Button";
import styles from "./Header.module.css";
import { Link } from "react-router-dom";
import { CgProfile } from "react-icons/cg";
import { jwtDecode } from "jwt-decode";
import { useState } from "react";
import IconList from "./iconList";
import ThemeToggle from "../common/ThemeToggle";

// S.Hirey Logo Component
const Logo = ({ className }) => (
  <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#8b5cf6" />
        <stop offset="50%" stopColor="#a855f7" />
        <stop offset="100%" stopColor="#c084fc" />
      </linearGradient>
    </defs>
    <rect width="40" height="40" rx="10" fill="url(#logoGradient)" />
    <path d="M12 12L20 20L28 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 20L20 28L28 20" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
  </svg>
);

export default function Header({ role }) {
  const { auth } = useAuth({});
  const token = auth?.accessToken;
  let decryptedToken;
  if(token)
  {
     decryptedToken = jwtDecode(token);
  }else{
     decryptedToken = {};
  }
  const [shown , setIsShown] = useState(false);
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          <Logo className={styles.logoSvg} />
          <h1>Hirey</h1>
        </Link>
        {!token ? <nav className={styles.nav}>
          <ul className={styles.navList}>
            <li>
              <Link to="/" className={styles.navLink}>
                Home
              </Link>
            </li>
            <li>
              <Link to="/" className={styles.navLink}>
                About
              </Link>
            </li>
            <li>
              <Link to="/" className={styles.navLink}>
                Contact
              </Link>
            </li>
          </ul>
        </nav> : 
        <nav className={styles.nav}>
          {decryptedToken.role === "employer" ? <ul className={styles.navList}>
            <li>
              <Link to="/dashboard" className={styles.navLink}>
                Dashboard
              </Link>
            </li>
            <li>
              <Link to="/applicants" className={styles.navLink}>
                Applicants
              </Link>
            </li>
            <li>
              <Link to="/job-postings" className={styles.navLink}>
                Job Postings
              </Link>
            </li>
          </ul> : <ul className={styles.navList}>
            <li>
              <Link to="/" className={styles.navLink}>
                Dashboard
              </Link>
            </li>
            <li>
              <Link to="/find-jobs" className={styles.navLink}>
                Find Jobs
              </Link>
            </li>
            <li>
              <Link to="/myApplications" className={styles.navLink}>
                My Applications 
              </Link>
            </li>
          </ul> }
          </nav>}
        {!auth?.accessToken ? (
          <div className={styles.authButtons}>
            <ThemeToggle />
            <Button className="primary">
              <Link to="/signup">Sign Up</Link>
            </Button>
            <Button className="secondary">
              <Link to="/login">Log In</Link>
            </Button>
          </div>
        ) : (
          <div className={styles.profileSection}>
              <ThemeToggle />
              {decryptedToken.role === "employer" && <div className="post-button">
                <Link to = "/postJob">
                <Button className="primary" >
                     post Job
                  </Button>
                </Link>
              </div>}
              <div className={styles.profileIcon}>
                <Link >
                    <CgProfile size={35} className={styles.profileIcon} onClick={() => setIsShown(!shown)}/>
                </Link>
                {shown && <IconList />}
              </div>
          </div>
        )}
      </div>
    </header>
  );
}
