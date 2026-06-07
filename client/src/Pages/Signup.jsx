import {useState } from "react";
import styles from "./Signup.module.css";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { FaLinkedin } from "react-icons/fa";
import { handleSignupSubmit } from "../services/AuthService";
import Header from "../components/Layout/Header";
import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import ErrorMessage from "../components/common/ErrorMessage";
import {handleOTPSubmit} from "../services/AuthService";
export default function Signup()
{
    const [userType, setUserType] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState('');
    const [matchedPassword, setMatchedPassword] = useState(true);
    const [error, setError] = useState("");
    const handleConfirmPasswordChange = (e) => {
        setConfirmPassword(e.target.value);
        setMatchedPassword(e.target.value === formData.password);
    }
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
    });
    const navigate =useNavigate();
    useEffect(() => {
    setFormData((prev) => ({ ...prev, role: userType }));
}, [userType]);
    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            role: userType,
            [e.target.name]: e.target.value , 
        });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(""); // Clear previous errors
        
        // Validate user type is selected
        if (!userType) {
            setError("Please select whether you are a Candidate or Employer.");
            return;
        }
        
        // Validate passwords match
        if (!matchedPassword) {
            setError("Passwords do not match.");
            return;
        }
        
        try {
            const result = await handleSignupSubmit(formData);
            if (result.error) {
                setError(result.error);
                return;
            }
            sessionStorage.setItem("signupEmail", formData.email);
            localStorage.setItem("userName", formData.fullName);
            handleOTPSubmit(formData.email);
            navigate('/otp');
        } catch (err) {
            console.error("Signup failed:", err);
            setError(err.message || "Signup failed. Please try again.");
        }
    };
    return (
        <>
        <Header />
        <div className={styles.signupContainer}>
            <div className={styles.signupCard}>
                <div className={styles.header}>
                    <div className={styles.logoSection}>
                        <span className={styles.logoIcon}>🚀</span>
                        <h1 className={styles.title}>Join RecruitMe Today</h1>
                    </div>
                    <p className={styles.subtitle}>
                        Connect with thousands of opportunities or discover top talent. 
                        <span className={styles.highlight}>Get started in less than 2 minutes!</span>
                    </p>
                    <div className={styles.benefits}>
                        <div className={styles.benefit}>✓ Smart job matching</div>
                        <div className={styles.benefit}>✓ AI-powered interviews</div>
                        <div className={styles.benefit}>✓ Instant notifications</div>
                    </div>
                </div>

                <div className={styles.userTypeToggle}>
                    <button 
                        type="button"
                        className={`${styles.toggleButton} ${userType === 'candidate' ? styles.active : ''}`}
                        onClick={() => setUserType('candidate')}
                    >
                        Candidate
                    </button>
                    <button 
                        type="button"
                        className={`${styles.toggleButton} ${userType === 'employer' ? styles.active : ''}`}
                        onClick={() => setUserType('employer')}
                    >
                        Employer
                    </button>
                </div>

                <form className={styles.form} onSubmit={handleSignupSubmit}>
                    <ErrorMessage 
                        message={error} 
                        type="error" 
                        onDismiss={() => setError("")}
                        autoHideDuration={5000}
                    />
                    
                    <div className={styles.inputGroup}>
                        <label htmlFor="fullName" className={styles.label}>Full Name</label>
                        <input 
                            type="text" 
                            name="fullName" 
                            id="fullName"
                            className={styles.input}
                            placeholder="Enter your full name"
                            value={formData.fullName}
                            onChange={handleInputChange}
                            autoComplete="name"
                            required 
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label htmlFor="email" className={styles.label}>Work Email</label>
                        <input 
                            type="email" 
                            name="email" 
                            id="email"
                            className={styles.input}
                            placeholder="Enter your email address"
                            value={formData.email}
                            onChange={handleInputChange}
                            required 
                            autoComplete="email"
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
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleInputChange}
                                autoComplete="new-password"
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

                    <div className={styles.inputGroup}>
                        <label htmlFor="confirmPassword" className={styles.label}>Confirm Password</label>
                        <div className={styles.passwordInput}>
                            <input 
                                type={showConfirmPassword ? "text" : "password"} 
                                name="confirmPassword" 
                                id="confirmPassword"
                                className={styles.input}
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChange={handleConfirmPasswordChange}
                                autoComplete="new-password"
                                required 
                            />
                            <button 
                                type="button" 
                                className={styles.passwordToggle}
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className={styles.submitButton} onClick={handleSubmit}>
                        Create Account
                    </button>
                </form>

                <div className={styles.divider}>
                    <span>Or sign up with</span>
                </div>

                <div className={styles.terms}>
                    <p>By signing up, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.</p>
                </div>
            </div>
        </div>
        </> 
    )
}