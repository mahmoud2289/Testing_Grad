import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styles from "./otp.module.css";
import Header from "../components/Layout/Header";
import { handleOTPSubmit, handleOTPReceive } from "../services/AuthService";
import { 
    FiMail, 
    FiShield, 
    FiCheck, 
    FiRefreshCw,
    FiArrowLeft,
    FiLock,
    FiStar
} from "react-icons/fi";

export default function Otp() {
    const location = useLocation();
    const navigate = useNavigate();
    const email = sessionStorage.getItem("signupEmail");
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [isLoading, setIsLoading] = useState(false);
    const [isVerified, setIsVerified] = useState(false);
    const [error, setError] = useState("");
    const [resendTimer, setResendTimer] = useState(60);
    const [canResend, setCanResend] = useState(false);
    const [focusedIndex, setFocusedIndex] = useState(0);
    
    const inputRefs = useRef([]);

    // Countdown timer for resend
    useEffect(() => {
        if (resendTimer > 0) {
            const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            setCanResend(true);
        }
    }, [resendTimer]);

    // Auto-focus first input on mount
    useEffect(() => {
        if (inputRefs.current[0]) {
            inputRefs.current[0].focus();
        }
    }, []);

    const handleChange = (index, value) => {
        // Only allow numbers
        if (!/^\d*$/.test(value)) return;
        
        const newOtp = [...otp];
        newOtp[index] = value.slice(-1); // Only take the last character
        setOtp(newOtp);
        setError("");

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
            setFocusedIndex(index + 1);
        }

        // Auto-submit when all fields are filled
        if (newOtp.every(digit => digit !== "") && index === 5) {
            handleVerify(newOtp.join(""));
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
            setFocusedIndex(index - 1);
        }
        if (e.key === "ArrowLeft" && index > 0) {
            inputRefs.current[index - 1]?.focus();
            setFocusedIndex(index - 1);
        }
        if (e.key === "ArrowRight" && index < 5) {
            inputRefs.current[index + 1]?.focus();
            setFocusedIndex(index + 1);
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").slice(0, 6);
        if (!/^\d+$/.test(pastedData)) return;
        
        const newOtp = [...otp];
        pastedData.split("").forEach((char, i) => {
            if (i < 6) newOtp[i] = char;
        });
        setOtp(newOtp);
        
        // Focus the last filled input or the next empty one
        const lastIndex = Math.min(pastedData.length - 1, 5);
        inputRefs.current[lastIndex]?.focus();
        setFocusedIndex(lastIndex);

        // Auto-submit if all filled
        if (newOtp.every(digit => digit !== "")) {
            handleVerify(newOtp.join(""));
        }
    };

    const handleVerify = async (otpCode) => {
        setIsLoading(true);
        setError("");
        try {
            await handleOTPReceive(otpCode, email);
            setIsVerified(true);
            
            // Redirect after success animation
            setTimeout(() => {
                navigate("/login");
            }, 2000);
        } catch {
            setError("Invalid OTP. Please try again.");
            setOtp(["", "", "", "", "", ""]);
            inputRefs.current[0]?.focus();
            setFocusedIndex(0);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        if (!canResend) return;
        
        setCanResend(false);
        setResendTimer(60);
        setError("");
        setOtp(["", "", "", "", "", ""]);
        
        try {
            await handleOTPSubmit(email);
        } catch {
            setError("Failed to resend OTP. Please try again.");
        }
    };

    const maskedEmail = email 
        ? `${email.slice(0, 3)}***${email.slice(email.indexOf("@"))}` 
        : "your email";

    return (
        <>
            <Header />
            <div className={styles.otpContainer}>
                {/* Floating particles */}
                <div className={styles.particles}>
                    {[...Array(20)].map((_, i) => (
                        <div 
                            key={i} 
                            className={styles.particle}
                            style={{
                                "--delay": `${i * 0.5}s`,
                                "--x": `${Math.random() * 100}%`,
                                "--duration": `${15 + Math.random() * 10}s`
                            }}
                        />
                    ))}
                </div>

                <div className={`${styles.otpCard} ${isVerified ? styles.verified : ""}`}>
                    {/* Success overlay */}
                    {isVerified && (
                        <div className={styles.successOverlay}>
                            <div className={styles.successIcon}>
                                <FiCheck />
                            </div>
                            <h2>Verified!</h2>
                            <p>Redirecting to login...</p>
                        </div>
                    )}

                    {/* Back button */}
                    <button 
                        className={styles.backButton}
                        onClick={() => navigate(-1)}
                    >
                        <FiArrowLeft />
                        Back
                    </button>

                    {/* Header Section */}
                    <div className={styles.header}>
                        <div className={styles.iconWrapper}>
                            <div className={styles.iconRing}>
                                <div className={styles.iconInner}>
                                    <FiShield className={styles.shieldIcon} />
                                </div>
                            </div>
                            <div className={styles.iconGlow} />
                        </div>
                        
                        <h1 className={styles.title}>Verify Your Email</h1>
                        <p className={styles.subtitle}>
                            We've sent a 6-digit verification code to
                            <span className={styles.email}>
                                <FiMail /> {maskedEmail}
                            </span>
                        </p>
                    </div>

                    {/* OTP Input Section */}
                    <div className={styles.otpSection}>
                        <div className={styles.otpInputs}>
                            {otp.map((digit, index) => (
                                <div 
                                    key={index} 
                                    className={`${styles.inputWrapper} ${focusedIndex === index ? styles.focused : ""} ${digit ? styles.filled : ""}`}
                                >
                                    <input
                                        ref={(el) => (inputRefs.current[index] = el)}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleChange(index, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(index, e)}
                                        onPaste={index === 0 ? handlePaste : undefined}
                                        onFocus={() => setFocusedIndex(index)}
                                        className={styles.otpInput}
                                        disabled={isLoading || isVerified}
                                    />
                                    <div className={styles.inputHighlight} />
                                </div>
                            ))}
                        </div>

                        {/* Error message */}
                        {error && (
                            <div className={styles.errorMessage}>
                                <FiLock />
                                {error}
                            </div>
                        )}

                        {/* Progress indicator */}
                        <div className={styles.progressBar}>
                            <div 
                                className={styles.progressFill}
                                style={{ width: `${(otp.filter(d => d).length / 6) * 100}%` }}
                            />
                        </div>
                    </div>

                    {/* Verify Button */}
                    <button 
                        className={`${styles.verifyButton} ${isLoading ? styles.loading : ""}`}
                        onClick={() => handleVerify(otp.join(""))}
                        disabled={otp.some(d => !d) || isLoading || isVerified}
                    >
                        {isLoading ? (
                            <>
                                <div className={styles.spinner} />
                                Verifying...
                            </>
                        ) : (
                            <>
                                <FiCheck />
                                Verify Code
                            </>
                        )}
                    </button>

                    {/* Resend Section */}
                    <div className={styles.resendSection}>
                        <p className={styles.resendText}>
                            Didn't receive the code?
                        </p>
                        {canResend ? (
                            <button 
                                className={styles.resendButton}
                                onClick={handleResend}
                            >
                                <FiRefreshCw />
                                Resend Code
                            </button>
                        ) : (
                            <div className={styles.timerWrapper}>
                                <div className={styles.timerCircle}>
                                    <svg viewBox="0 0 36 36">
                                        <path
                                            className={styles.timerBg}
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        />
                                        <path
                                            className={styles.timerProgress}
                                            strokeDasharray={`${(resendTimer / 60) * 100}, 100`}
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        />
                                    </svg>
                                    <span className={styles.timerText}>{resendTimer}s</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Security note */}
                    <div className={styles.securityNote}>
                        <FiStar className={styles.securityIcon} />
                        <span>Your security is our priority. This code expires in 10 minutes.</span>
                    </div>
                </div>
            </div>
        </>
    );
}