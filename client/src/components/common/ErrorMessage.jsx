import { useState, useEffect } from "react";
import styles from "./ErrorMessage.module.css";
import { FiAlertCircle, FiX, FiAlertTriangle, FiInfo } from "react-icons/fi";

/**
 * ErrorMessage - A reusable component to display error, warning, or info messages
 * 
 * @param {string} message - The message to display
 * @param {string} type - The type of message: "error" | "warning" | "info" | "success"
 * @param {boolean} dismissible - Whether the message can be dismissed
 * @param {function} onDismiss - Callback when message is dismissed
 * @param {number} autoHideDuration - Auto-hide after X milliseconds (0 = no auto-hide)
 * @param {string} className - Additional CSS classes
 */
export default function ErrorMessage({
  message,
  type = "error",
  dismissible = true,
  onDismiss,
  autoHideDuration = 0,
  className = "",
}) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
    }
  }, [message]);

  useEffect(() => {
    if (autoHideDuration > 0 && isVisible) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, autoHideDuration);
      return () => clearTimeout(timer);
    }
  }, [autoHideDuration, isVisible]);

  const handleDismiss = () => {
    setIsVisible(false);
    if (onDismiss) {
      onDismiss();
    }
  };

  if (!message || !isVisible) {
    return null;
  }

  const getIcon = () => {
    switch (type) {
      case "error":
        return <FiAlertCircle className={styles.icon} />;
      case "warning":
        return <FiAlertTriangle className={styles.icon} />;
      case "info":
        return <FiInfo className={styles.icon} />;
      case "success":
        return <FiInfo className={styles.icon} />;
      default:
        return <FiAlertCircle className={styles.icon} />;
    }
  };

  const containerClass = `${styles.container} ${styles[type]} ${className}`;

  return (
    <div className={containerClass} role="alert">
      <div className={styles.content}>
        {getIcon()}
        <span className={styles.message}>{message}</span>
      </div>
      {dismissible && (
        <button
          type="button"
          className={styles.dismissButton}
          onClick={handleDismiss}
          aria-label="Dismiss message"
        >
          <FiX />
        </button>
      )}
    </div>
  );
}
