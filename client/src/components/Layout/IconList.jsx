import { Link } from "react-router-dom";
import {
    FiUser,
    FiLayout,
    FiBriefcase,
    FiUploadCloud,
    FiLogOut
} from "react-icons/fi";
import styles from "./iconList.module.css";
import useLogout from "../../hooks/useLogout";
import useAuth from "../../hooks/useAuth";
import { jwtDecode } from "jwt-decode";
const NAV_ITEMS_CANDIDATE = [
    { label: "Profile", to: "/profile/myProfile", icon: <FiUser /> },
    { label: "Dashboard", to: "/dashboard", icon: <FiLayout /> },
    { label: "My Applications", to: "/myApplications", icon: <FiBriefcase /> },
    { label: "Upload Resume", to: "/upload", icon: <FiUploadCloud /> }
];
const NAV_ITEMS_EMPLOYER = [
    { label: "Profile", to: "/profile/myProfile", icon: <FiUser /> },
    { label: "Dashboard", to: "/dashboard", icon: <FiLayout /> },
    { label: "Job Postings", to: "/job-postings", icon: <FiBriefcase /> },
    { label: "Post a Job", to: "/postJob", icon: <FiUploadCloud /> }
];

export default function IconList() {
    const logout = useLogout();
    const {auth } = useAuth({});
    const decryptedToken = jwtDecode(auth?.accessToken);
    return (
        <nav className={styles.dropdown}>
            <ul className={styles.menu}>
                {decryptedToken.role === "employer" ? NAV_ITEMS_EMPLOYER.map(({ label, to, icon }) => (
                    <li key={label}>
                        <Link to={to} className={styles.menuItem}>
                            <span className={styles.iconWrapper}>
                                {icon}
                            </span>
                            <span>{label}</span>
                        </Link> 
                    </li>
                )) :  NAV_ITEMS_CANDIDATE.map(({ label, to, icon }) => (
                    <li key={label}>
                        <Link to={to} className={styles.menuItem}>
                            <span className={styles.iconWrapper}>
                                {icon}
                            </span>
                            <span>{label}</span>
                        </Link> 
                    </li>
                )) }
                <li>
                    <button type="button" className={`${styles.menuItem} ${styles.logout}`} onClick={()=>{
                        logout();
                    }}>
                        <span className={styles.iconWrapper}>
                            <FiLogOut />
                        </span>
                        <span>Logout</span>
                    </button>
                </li>
            </ul>
        </nav>
    );
}