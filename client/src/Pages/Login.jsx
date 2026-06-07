import { useState } from "react";
import styles from "./Login.module.css";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { FaLinkedin } from "react-icons/fa";
import { handleLoginSubmit } from "../services/AuthService";
import Header from "../components/Layout/Header";
import UseAppNavigation from "../hooks/useAppNavigation";
import AuthProvider from "../Context/AuthProvidor";
import { useAuth } from "../hooks/useAuth";
import ErrorMessage from "../components/common/ErrorMessage";

export default function Login()
{
    const [userType, setUserType] = useState('candidate');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const { setAuth } = useAuth();
    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
    const {navigateTo} = UseAppNavigation();
    const handleLSubmit = async (e) => {
        e.preventDefault();
        setError(""); // Clear previous errors
        try {
             localStorage.setItem("userName", formData.fullName);
            await handleLoginSubmit(formData, navigateTo, setAuth);
        } catch (error) {
            console.error("Login failed:", error);
            setError(error.message || "Login failed. Please try again.");
        }
    };
    return (
        <>
            <Header />
        <div className={styles.loginContainer}>
            <div className={styles.loginCard}>
                <div className={styles.header}>
                    <div className={styles.logoSection}>
                        <span className={styles.logoIcon}>👋</span>
                        <h1 className={styles.title}>Welcome Back!</h1>
                    </div>
                    <p className={styles.subtitle}>
                        Ready to continue your journey? 
                        <span className={styles.highlight}>Sign in to access your dashboard</span>
                    </p>
                    <div className={styles.loginStats}>
                        <div className={styles.stat}>
                            <span className={styles.statNumber}>10K+</span>
                            <span className={styles.statLabel}>Active Users</span>
                        </div>
                        <div className={styles.stat}>
                            <span className={styles.statNumber}>500+</span>
                            <span className={styles.statLabel}>Companies</span>
                        </div>
                    </div>
                </div>

                <form className={styles.form} onSubmit={handleLoginSubmit}>
                    <ErrorMessage 
                        message={error} 
                        type="error" 
                        onDismiss={() => setError("")}
                        autoHideDuration={5000}
                    />
                    
                    <div className={styles.inputGroup}>
                        <label htmlFor="email" className={styles.label}>Email Address</label>
                        <input 
                            type="email" 
                            name="email" 
                            id="email"
                            className={styles.input}
                            placeholder="Enter your email address"
                            value={formData.email}
                            onChange={handleInputChange}
                            autoComplete="email"
                            required 
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label htmlFor="password" className={styles.label}>Password</label>
                        <div className={styles.passwordInput}>
                            <input 
                                type={showPassword ? "text" : "password"} 
                                name="password" 
                                id="password"
                                className={styles.input}
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleInputChange}
                                autoComplete="current-password"
                                required 
                            />
                            <button 
                                type="button" 
                                className={styles.passwordToggle}
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                            </button>
                        </div>
                    </div>

                    <div className={styles.forgotPassword}>
                        <a href="#">Forgot your password?</a>
                    </div>

                    <button type="submit" className={styles.submitButton} onClick={handleLSubmit} >
                        Sign In
                    </button>
                </form>

                <div className={styles.divider}>
                    <span>Or sign in with</span>
                </div>

                <div className={styles.socialButtons}>
                    <button type="button" className={styles.socialButton}>
                        <FcGoogle className={styles.socialIcon} />
                        Sign in with Google
                    </button>
                    <button type="button" className={styles.socialButton}>
                        <FaLinkedin className={styles.socialIcon} />
                        Sign in with LinkedIn
                    </button>
                </div>

                <div className={styles.signup}>
                    <p>Don't have an account? <a href="/signup">Sign up here</a></p>
                </div>
            </div>
            </div>
        </>
    );
}